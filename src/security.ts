/**
 * What changes when archivist is published behind a reverse proxy (a Cloudflare Tunnel, say):
 *
 * - A request carrying CF-Connecting-IP, X-Forwarded-For or Forwarded came through a proxy (or
 *   pretends to): it is never on a trusted network, whatever ARCHIVIST_TRUSTED says and wherever
 *   the socket is. A proxy on this machine connects from 127.0.0.1; one in Docker, from a
 *   private address that `lan` would trust — the header is what gives both away.
 * - Its client is the address in that header only when the socket is a known proxy
 *   (ARCHIVIST_PROXIES, loopback by default); otherwise anyone could pick their own address.
 * - When that proxy says the visitor came over plain HTTP, pages answer with a redirect to HTTPS
 *   and everything else is refused, before any credential is read. A proxy that does not say
 *   (no X-Forwarded-Proto or CF-Visitor) is served as it is.
 * - Failed logins and wrong tokens are counted per client (IPv6 per /64, since one host usually
 *   holds a whole one): past MAX_FAILURES in WINDOW_MS the client gets 429 until the window ends,
 *   and every failure is logged in one line that a log watcher (CrowdSec) can turn into a ban at
 *   the edge.
 * - A trusted network only counts when the request names this server the way a person at home
 *   would (an address, "localhost", "valensrv", a Tailscale or .local name, or ARCHIVIST_HOSTS).
 *   Otherwise a web page on any site could point its own domain at a LAN address (DNS
 *   rebinding) and read the library through the visitor's browser.
 * - Every response carries the usual hardening headers; HSTS only when the request came over HTTPS.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { BlockList, isIP } from "node:net";
import { isTrusted } from "./config.ts";

export const MAX_FAILURES = 10;
export const WINDOW_MS = 15 * 60_000;

export interface Client {
  ip: string;
  proxied: boolean;
  https: boolean;
  /** A known proxy said the visitor's connection is plain HTTP. */
  plainHttp: boolean;
}

function firstForwarded(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  const ip = s?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : undefined;
}

const LOOPBACK = new BlockList();
LOOPBACK.addSubnet("127.0.0.0", 8, "ipv4");
LOOPBACK.addAddress("::1", "ipv6");

export function clientOf(req: IncomingMessage, proxies: BlockList = LOOPBACK): Client {
  const socket = req.socket.remoteAddress ?? "";
  const h = req.headers;
  const proxied = h["cf-connecting-ip"] !== undefined || h["x-forwarded-for"] !== undefined || h.forwarded !== undefined;
  const viaProxy = proxied && isTrusted(proxies, socket);
  const forwarded = viaProxy ? firstForwarded(h["cf-connecting-ip"]) ?? firstForwarded(h["x-forwarded-for"]) : undefined;
  // Through a chain of proxies the first value is the visitor's own connection.
  const proto = String(h["x-forwarded-proto"] ?? "").split(",")[0]!.trim().toLowerCase();
  const visitor = String(h["cf-visitor"] ?? "");
  const https = viaProxy && (proto === "https" || visitor.includes('"https"'));
  return {
    ip: forwarded ?? socket,
    proxied,
    https,
    plainHttp: viaProxy && !https && (proto === "http" || visitor.includes('"http"')),
  };
}

const LOCAL_SUFFIXES = [".ts.net", ".local", ".lan", ".home.arpa", ".internal", ".localhost"];

/** Whether a Host header is one a person on the home network or the tailnet would type. */
export function localHost(header: string | undefined, extra: string[] = []): boolean {
  if (!header) return false;
  const h = header.toLowerCase();
  const bracketed = /^\[(.+)\](?::\d+)?$/.exec(h);
  const host = bracketed ? bracketed[1]! : h.replace(/:\d+$/, "");
  if (isIP(host) || host === "localhost" || extra.includes(host)) return true;
  if (!host.includes(".")) return /^[a-z0-9-]+$/.test(host);
  return LOCAL_SUFFIXES.some((s) => host.endsWith(s));
}

/** What failures count against: the address, or the /64 it is in for IPv6. */
export function limitKey(address: string): string {
  const bare = address.split("%")[0]!.toLowerCase();
  if (isIP(bare) !== 6) return bare;
  if (bare.startsWith("::ffff:") && isIP(bare.slice(7)) === 4) return bare.slice(7);
  const [head = "", tail] = bare.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = tail === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

export class FailureLimiter {
  private readonly hits = new Map<string, { count: number; until: number }>();
  private readonly max: number;
  private readonly windowMs: number;
  private nextSweep = 0;

  constructor(max = MAX_FAILURES, windowMs = WINDOW_MS) {
    this.max = max;
    this.windowMs = windowMs;
  }

  /** How many clients are being counted. */
  get size(): number {
    return this.hits.size;
  }

  blocked(ip: string, now = Date.now()): boolean {
    const h = this.hits.get(limitKey(ip));
    return !!h && now <= h.until && h.count >= this.max;
  }

  fail(ip: string, now = Date.now()): number {
    this.sweep(now);
    const key = limitKey(ip);
    const h = this.hits.get(key);
    if (!h || now > h.until) {
      this.hits.set(key, { count: 1, until: now + this.windowMs });
      return 1;
    }
    h.count += 1;
    return h.count;
  }

  clear(ip: string): void {
    this.hits.delete(limitKey(ip));
  }

  /** Forgets clients whose window ended, at most once a minute. */
  private sweep(now: number): void {
    if (now < this.nextSweep) return;
    this.nextSweep = now + 60_000;
    for (const [key, h] of this.hits) if (now > h.until) this.hits.delete(key);
  }
}

export function hardenHeaders(res: ServerResponse, https: boolean): void {
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("referrer-policy", "same-origin");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=()");
  // 'wasm-unsafe-eval' lets the PDF viewer compile its own decoders (colour profiles, JPEG 2000,
  // JBIG2), which are WebAssembly served from here. It allows nothing else: scripts are still only
  // this server's files, and eval() and inline scripts stay refused.
  res.setHeader("content-security-policy", [
    "default-src 'self'", "img-src 'self' data: blob:", "media-src 'self' blob:", "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:", "script-src 'self' 'wasm-unsafe-eval'", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'none'",
    "form-action 'self'", "object-src 'none'",
  ].join("; "));
  if (https) res.setHeader("strict-transport-security", "max-age=31536000");
}
