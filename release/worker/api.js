var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../live-api.js
import { WorkerEntrypoint } from "cloudflare:workers";

// ../../ai/models.js?v=kgrv-33-dev-e5aa9b8d02353ec5
var models = {
  claude: [
    ["claude-fable-5", "Claude Fable 5", 12],
    ["claude-haiku-4-5", "Claude Haiku 4.5", 0.9],
    ["claude-opus-4-6", "Claude Opus 4.6", 6],
    ["claude-opus-4-7", "Claude Opus 4.7", 6],
    ["claude-opus-4-8", "Claude Opus 4.8", 6],
    ["claude-opus-5", "Claude Opus 5", 6],
    ["claude-sonnet-4-6", "Claude Sonnet 4.6", 3],
    ["claude-sonnet-5", "Claude Sonnet 5", 3]
  ],
  chatgpt: [
    ["gpt-5.6-luna", "GPT-5.6 Luna", 0.6],
    ["gpt-6-astra", "GPT-6 Astra", 8],
    ["gpt-6-luna", "GPT-6 Luna", 0.3],
    ["gpt-6-sol", "GPT-6 Sol", 2],
    ["gpt-6.1-sol", "GPT-6.1 Sol", 2],
    ["gpt-6.1-terra", "GPT-6.1 Terra", 1],
    ["gpt-6.2-astra", "GPT-6.2 Astra", 8],
    ["gpt-6.2-sol", "GPT-6.2 Sol", 3],
    ["gpt-6.3-astra", "GPT-6.3 Astra", 6]
  ]
};

// ../../policy.js
var groups = { analytics: "\u0410\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0430", tasks: "\u0417\u0430\u0434\u0430\u0447\u0438", habits: "\u041F\u0440\u0438\u0432\u044B\u0447\u043A\u0438", recipes: "\u0420\u0435\u0446\u0435\u043F\u0442\u044B", saved: "\u0421\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0431\u043B\u044E\u0434\u0430", themes: "\u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u0442\u0435\u043C", sounds: "\u0417\u0432\u0443\u043A\u043E\u0432\u044B\u0435 \u043D\u0430\u0431\u043E\u0440\u044B", custom: "\u0421\u0432\u043E\u0438 \u0437\u0432\u0443\u043A\u0438", vision: "\u0410\u043D\u0430\u043B\u0438\u0437 \u0444\u043E\u0442\u043E", ai: "kgrv intelligence" };
var palette = ["Original", "AMOLED", "Arctic", "Crimson", "Ocean", "Emerald", "Violet", "Silver", "Gold", "Light"];
var catalog = Object.values(models).flat().map(([id, label]) => ({ id, label, enabled: true, auto: true, input: null, output: null }));
var standard = { price: 1200, days: 30, program: 1, photo: 10, themes: ["Original", "AMOLED", "Light"], flags: Object.fromEntries(Object.keys(groups).map((k) => [k, { mode: "premium", reason: "" }])), models: catalog, primary: catalog[0].id };
var flagOK = /* @__PURE__ */ __name((cfg, key, paid, test = false) => ({ all: true, premium: paid, test: test && (!["ai", "vision"].includes(key) || paid), off: false })[cfg.flags[key]?.mode] === true, "flagOK");
function validate(x) {
  const ok = /* @__PURE__ */ __name((b) => {
    if (!b) throw Error("\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438");
  }, "ok");
  const count = /* @__PURE__ */ __name((n, max) => Number.isInteger(n) && n >= 1 && n <= max, "count");
  const str = /* @__PURE__ */ __name((s, n) => typeof s === "string" && s.length <= n && !/[<>&"'`\u0000-\u001f]/.test(s), "str");
  ok(count(x.price, 1e8) && count(x.days, 3650) && count(x.program, 1e4) && count(x.photo, 1e5));
  ok(Array.isArray(x.themes) && x.themes.length && new Set(x.themes).size === x.themes.length && x.themes.every((i) => palette.includes(i)));
  const flags = {};
  for (const k of Object.keys(groups)) {
    const { mode, reason } = x.flags[k];
    ok(["premium", "test", "off", "all"].includes(mode) && str(reason, 180) && (mode !== "off" || reason.trim()));
    ok(!(["ai", "vision"].includes(k) && mode === "all"));
    flags[k] = { mode, reason };
  }
  ok(Array.isArray(x.models) && x.models.length === catalog.length && new Set(x.models.map((m) => m.id)).size === catalog.length);
  const list = x.models.map(({ id, label, enabled, auto, input, output }) => {
    ok(catalog.some((m) => m.id === id) && str(label, 50) && label.trim() && typeof enabled === "boolean" && typeof auto === "boolean");
    ok([input, output].every((v) => v === null || Number.isFinite(v) && v >= 0 && v <= 1e5));
    return { id, label, enabled, auto, input, output };
  });
  ok(list.some((m) => m.enabled && m.id === x.primary) && list.some((m) => m.enabled && m.auto) && new Set(list.map((m) => m.label)).size === list.length);
  return { price: x.price, days: x.days, program: x.program, photo: x.photo, themes: x.themes, flags, models: list, primary: x.primary };
}
__name(validate, "validate");

// ../db.js
function check(value, message = "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B", status2 = 400) {
  if (!value) throw Object.assign(new Error(message), { status: status2 });
}
__name(check, "check");
var sql = /* @__PURE__ */ __name((e, q, ...args) => args.length ? e.DB.prepare(q).bind(...args) : e.DB.prepare(q), "sql");
var one = /* @__PURE__ */ __name((...args) => sql(...args).first(), "one");
var all = /* @__PURE__ */ __name(async (...args) => (await sql(...args).all()).results, "all");
var run = /* @__PURE__ */ __name((...args) => sql(...args).run(), "run");
var hex = /* @__PURE__ */ __name((b) => Array.from(new Uint8Array(b), (n) => n.toString(16).padStart(2, "0")).join(""), "hex");
var bytes = /* @__PURE__ */ __name((x) => new TextEncoder().encode(x), "bytes");
async function promoHash(e, code) {
  if (e.promoDigest) return e.promoDigest(code);
  check(e.PROMO_SECRET?.length >= 32, "\u0421\u0435\u043A\u0440\u0435\u0442 \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D", 503);
  const key = await crypto.subtle.importKey("raw", bytes(e.PROMO_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, bytes("promo:" + code)));
}
__name(promoHash, "promoHash");
async function config(e, version) {
  const r = await one(e, "SELECT * FROM cc_config " + (version ? "WHERE version=?" : "ORDER BY version DESC LIMIT 1"), ...version ? [version] : []);
  if (!r) {
    check(!version);
    return { version: 0, data: standard, at: null };
  }
  return { ...r, data: validate(JSON.parse(r.data)) };
}
__name(config, "config");
async function issue(e, area, code, version = "3.3", browser = "\u2014", device = "\u2014") {
  const t = Date.now(), key = [area, code, version, browser, device].join(":");
  return run(e, "INSERT INTO cc_issue VALUES(?,?,?,?,?,?,?,?,1,0) ON CONFLICT(id) DO UPDATE SET last=excluded.last,n=n+1,resolved=0", key, area, code, version, browser, device, t, t);
}
__name(issue, "issue");

// ../api.js
var API = "https://triklz27.ru/v1";
var SITE = "https://client-stage.invalid";
var DAY = 864e5;
var enc = new TextEncoder();
var dec = new TextDecoder();
var LIMITS = { inputBytes: 24e3, output: 2048 };
var DEFAULT_MODELS = [{ id: "claude-fable-5", label: "Claude Fable 5", efforts: [] }];
var EFFORTS = ["none", "minimal", "low", "medium", "high", "xhigh"];
var MODEL_LABELS = /* @__PURE__ */ new Set(["Claude Fable 5", "Claude Haiku 4.5", "Claude Opus 4.6", "Claude Opus 4.7", "Claude Opus 4.8", "Claude Opus 5", "Claude Sonnet 4.6", "Claude Sonnet 5", "GPT-5.6 Luna", "GPT-6 Astra", "GPT-6 Luna", "GPT-6 Sol", "GPT-6.1 Sol", "GPT-6.1 Terra", "GPT-6.2 Astra", "GPT-6.2 Sol", "GPT-6.3 Astra"]);
var ApiError = class extends Error {
  static {
    __name(this, "ApiError");
  }
  constructor(status2, code, message) {
    super(message);
    this.status = status2;
    this.code = code;
  }
};
var fail = /* @__PURE__ */ __name((status2, code, message) => {
  throw new ApiError(status2, code, message);
}, "fail");
var hex2 = /* @__PURE__ */ __name((b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(""), "hex");
var random = /* @__PURE__ */ __name((n = 32) => hex2(crypto.getRandomValues(new Uint8Array(n))), "random");
var sha = /* @__PURE__ */ __name(async (s) => hex2(await crypto.subtle.digest("SHA-256", enc.encode(s))), "sha");
async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex2(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}
__name(hmac, "hmac");
function bearer(req) {
  const v = req.headers.get("Authorization") || "";
  return /^Bearer [^\s]{1,512}$/.test(v) ? v.slice(7) : "";
}
__name(bearer, "bearer");
function models2(env) {
  let list = DEFAULT_MODELS;
  if (env.MODEL_CONFIG) {
    try {
      list = JSON.parse(env.MODEL_CONFIG);
    } catch {
      fail(503, "bad_config", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u0430\u044F \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F \u043C\u043E\u0434\u0435\u043B\u0435\u0439.");
    }
  }
  if (!Array.isArray(list) || list.length > 17 || list.some((m) => !m || typeof m.id !== "string" || !/^[a-zA-Z0-9._:/-]{1,120}$/.test(m.id) || !MODEL_LABELS.has(m.label) || !Array.isArray(m.efforts) || m.efforts.some((e) => !EFFORTS.includes(e))) || new Set(list.map((m) => m.id)).size !== list.length || new Set(list.map((m) => m.label)).size !== list.length) fail(503, "bad_config", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u0430\u044F \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F \u043C\u043E\u0434\u0435\u043B\u0435\u0439.");
  return list;
}
__name(models2, "models");
var p = /* @__PURE__ */ __name((env, sql2, ...args) => env.DB.prepare(sql2).bind(...args), "p");
var changes = /* @__PURE__ */ __name((r) => Number(r.meta?.changes || 0), "changes");
function configured(env) {
  if (!env.DB || env.STAGE !== "test" && !env.TRIKLZ_API_KEY || !env.PROMO_SECRET || env.PROMO_SECRET.length < 32) fail(503, "not_configured", "\u0421\u0435\u0440\u0432\u0435\u0440 \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D.");
}
__name(configured, "configured");
async function readJson(req, max = LIMITS.inputBytes + 4096) {
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("Content-Type") || "")) fail(415, "content_type", "\u041D\u0443\u0436\u0435\u043D application/json.");
  if (Number(req.headers.get("Content-Length")) > max) fail(413, "too_large", "\u0417\u0430\u043F\u0440\u043E\u0441 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u043E\u0439.");
  const reader = req.body?.getReader();
  if (!reader) fail(400, "invalid_json", "\u041F\u0443\u0441\u0442\u043E\u0439 \u0437\u0430\u043F\u0440\u043E\u0441.");
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        fail(413, "too_large", "\u0417\u0430\u043F\u0440\u043E\u0441 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u043E\u0439.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes2 = new Uint8Array(size);
  let off = 0;
  for (const chunk of chunks) {
    bytes2.set(chunk, off);
    off += chunk.byteLength;
  }
  let body;
  try {
    body = JSON.parse(dec.decode(bytes2));
  } catch {
    fail(400, "invalid_json", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 JSON.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) fail(400, "invalid_json", "\u041E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F JSON-\u043E\u0431\u044A\u0435\u043A\u0442.");
  return body;
}
__name(readJson, "readJson");
async function rate(env, req, type, limit, windowMs) {
  const now = Date.now(), bucket = Math.floor(now / windowMs);
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const key = await hmac(env.PROMO_SECRET, "rate:" + type + ":" + ip);
  const row = await p(env, `INSERT INTO rate_limits (key,bucket,hits,expires_at) VALUES (?,?,1,?)
    ON CONFLICT(key,bucket) DO UPDATE SET hits=hits+1 WHERE hits<?
    RETURNING hits`, key, bucket, (bucket + 2) * windowMs, limit).first();
  if (!row) fail(429, "rate_limited", "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435.");
  if (crypto.getRandomValues(new Uint8Array(1))[0] < 8) await p(env, "DELETE FROM rate_limits WHERE rowid IN (SELECT rowid FROM rate_limits WHERE expires_at<? LIMIT 200)", now).run();
}
__name(rate, "rate");
function normalizeCode(raw) {
  if (typeof raw !== "string") return "";
  const v = raw.trim().toUpperCase();
  return /^[A-Z0-9-]{16,80}$/.test(v) ? v : "";
}
__name(normalizeCode, "normalizeCode");
async function activate(req, env) {
  await rate(env, req, "activate", 5, 15 * 6e4);
  const b = await readJson(req, 2048), code = normalizeCode(b.code);
  if (!code) fail(400, "invalid_promo", "\u041F\u0440\u043E\u043C\u043E\u043A\u043E\u0434 \u043D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u0435\u043D \u0438\u043B\u0438 \u0443\u0436\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D.");
  const digest = await promoHash(env, code);
  const id = crypto.randomUUID(), token = random(), hash = await sha(token), now = Date.now();
  const claim = await p(env, "SELECT sub FROM cc_claim WHERE hash=? AND until>?", digest, now).first();
  if (claim) {
    const [bound] = await env.DB.batch([
      p(env, `INSERT INTO sessions(token_hash,subscription_id,created_at,expires_at)
       SELECT ?,s.id,?,MIN(COALESCE(s.expires_at,?),?) FROM cc_claim c JOIN subscriptions s ON s.id=c.sub
       JOIN promo_codes pc ON pc.id=s.promo_id WHERE c.hash=? AND c.until>? AND s.active=1 AND pc.active=1 AND (s.expires_at IS NULL OR s.expires_at>?)`, hash, now, now + 365 * DAY, now + 365 * DAY, digest, now, now),
      p(env, "DELETE FROM cc_claim WHERE hash=?", digest)
    ]);
    if (!changes(bound)) fail(400, "invalid_promo", "\u041A\u043E\u0434 \u043D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u0435\u043D");
    const sub2 = await p(env, "SELECT expires_at FROM subscriptions WHERE id=?", claim.sub).first();
    return { token, subscription_id: claim.sub, expires_at: sub2.expires_at };
  }
  const [created] = await env.DB.batch([
    p(env, `INSERT INTO subscriptions (id,promo_id,activated_at,expires_at,active)
      SELECT ?,id,?,CASE WHEN duration_days IS NULL THEN NULL ELSE ?+duration_days*86400000 END,1
      FROM promo_codes WHERE code_hash=? AND active=1 AND NOT EXISTS(SELECT 1 FROM cc_promo c WHERE c.id=promo_codes.id AND c.enabled=0) AND uses<max_uses AND (expires_at IS NULL OR expires_at>?)`, id, now, now, digest, now),
    p(env, `UPDATE promo_codes SET uses=uses+1 WHERE id=(SELECT promo_id FROM subscriptions WHERE id=?)`, id),
    p(env, `INSERT INTO sessions(token_hash,subscription_id,created_at,expires_at)
      SELECT ?,id,?,MIN(COALESCE(expires_at,?),?) FROM subscriptions WHERE id=?`, hash, now, now + 365 * DAY, now + 365 * DAY, id)
  ]);
  if (changes(created) !== 1) fail(400, "invalid_promo", "\u041F\u0440\u043E\u043C\u043E\u043A\u043E\u0434 \u043D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u0435\u043D \u0438\u043B\u0438 \u0443\u0436\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D.");
  const sub = await p(env, "SELECT expires_at FROM subscriptions WHERE id=?", id).first();
  return { token, subscription_id: id, expires_at: sub.expires_at };
}
__name(activate, "activate");
async function session(req, env) {
  const t = bearer(req);
  if (!/^[a-f0-9]{64}$/.test(t)) fail(401, "unauthorized", "\u0410\u043A\u0442\u0438\u0432\u0438\u0440\u0443\u0439\u0442\u0435 \u043F\u0440\u043E\u043C\u043E\u043A\u043E\u0434.");
  const hash = await sha(t), now = Date.now();
  const sub = await p(env, `SELECT s.id,s.expires_at,a.expires_at AS session_expires_at
    FROM sessions a JOIN subscriptions s ON s.id=a.subscription_id
    JOIN promo_codes c ON c.id=s.promo_id
    WHERE a.token_hash=? AND a.expires_at>? AND s.active=1 AND c.active=1
    AND (s.expires_at IS NULL OR s.expires_at>?)`, hash, now, now).first();
  if (!sub) fail(401, "subscription_inactive", "\u0414\u043E\u0441\u0442\u0443\u043F \u0438\u0441\u0442\u0451\u043A, \u043E\u0442\u043E\u0437\u0432\u0430\u043D \u0438\u043B\u0438 \u043D\u0435 \u0430\u043A\u0442\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D.");
  return { ...sub, hash };
}
__name(session, "session");
async function status(req, env) {
  const s = await session(req, env), now = Date.now();
  if (s.session_expires_at < now + 180 * DAY && s.expires_at === null)
    await p(env, "UPDATE sessions SET expires_at=? WHERE token_hash=? AND expires_at>?", now + 365 * DAY, s.hash, now).run();
  await p(env, "INSERT INTO cc_profile(id,last_seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET last_seen=excluded.last_seen WHERE cc_profile.last_seen IS NULL OR cc_profile.last_seen<?", s.id, now, now - 3e5).run();
  const counts = await p(env, "SELECT COUNT(*) AS n FROM usage_logs WHERE subscription_id=? AND created_at>=?", s.id, utcDay(now)).first();
  return { active: true, subscription_id: s.id, expires_at: s.expires_at, requests_today: counts.n, limits: LIMITS };
}
__name(status, "status");
var utcDay = /* @__PURE__ */ __name((now) => Math.floor(now / DAY) * DAY, "utcDay");
async function reserve(env, sub, model) {
  const n = Date.now();
  const row = await p(env, `INSERT INTO usage_logs(subscription_id,model,input_tokens,output_tokens,created_at)
    SELECT ?,?,NULL,NULL,?
    WHERE EXISTS (SELECT 1 FROM sessions a JOIN subscriptions s ON s.id=a.subscription_id JOIN promo_codes c ON c.id=s.promo_id
      WHERE NOT EXISTS(SELECT 1 FROM cc_profile u WHERE u.id=s.id AND u.paused=1) AND a.token_hash=? AND s.id=? AND a.expires_at>? AND s.active=1 AND c.active=1 AND (s.expires_at IS NULL OR s.expires_at>?))
    RETURNING id`, sub.id, model, n, sub.hash, sub.id, n, n).first();
  if (!row) fail(401, "subscription_inactive", "\u0414\u043E\u0441\u0442\u0443\u043F \u0438\u0441\u0442\u0451\u043A, \u043E\u0442\u043E\u0437\u0432\u0430\u043D \u0438\u043B\u0438 \u043D\u0435 \u0430\u043A\u0442\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D.");
  return row.id;
}
__name(reserve, "reserve");
async function upstream(env, path, body) {
  if (env.STAGE === "test") {
    if (body) fail(503, "stage_no_generation", "\u0412 \u0442\u0435\u0441\u0442\u043E\u0432\u043E\u0439 \u0441\u0440\u0435\u0434\u0435 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u044F \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u0430");
    return Response.json({ data: models2(env) });
  }
  let res;
  try {
    res = await fetch(API + path, {
      method: body ? "POST" : "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(18e4),
      headers: { Authorization: "Bearer " + env.TRIKLZ_API_KEY, "Content-Type": "application/json", "Accept": body?.stream ? "text/event-stream" : "application/json" },
      ...body ? { body: JSON.stringify(body) } : {}
    });
  } catch {
    fail(502, "upstream_unavailable", "\u0421\u0435\u0440\u0432\u0438\u0441 \u0418\u0418 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u0438\u043B\u0438 \u043F\u0440\u0435\u0432\u044B\u0448\u0435\u043D\u043E \u0432\u0440\u0435\u043C\u044F \u043E\u0436\u0438\u0434\u0430\u043D\u0438\u044F.");
  }
  if (!res.ok) {
    await res.body?.cancel().catch(() => {
    });
    if (res.status === 429) fail(429, "upstream_rate", "\u041F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u043B \u0437\u0430\u043F\u0440\u043E\u0441\u044B.");
    if (res.status === 402) fail(503, "upstream_balance", "\u0414\u043E\u0441\u0442\u0443\u043F \u043A \u0418\u0418 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.");
    if (res.status === 401 || res.status === 403) fail(503, "upstream_auth", "\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F \u043F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A\u0430 \u0418\u0418.");
    fail(502, "upstream_error", "\u041F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A \u0418\u0418 \u043E\u0442\u043A\u043B\u043E\u043D\u0438\u043B \u0437\u0430\u043F\u0440\u043E\u0441.");
  }
  return res;
}
__name(upstream, "upstream");
async function available(env) {
  const result = await (await upstream(env, "/models")).json();
  if (!Array.isArray(result.data)) fail(502, "upstream_format", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A \u043C\u043E\u0434\u0435\u043B\u0435\u0439 \u043F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A\u0430.");
  const ids = result.data.filter((m) => m && typeof m.id === "string").map((m) => m.id);
  return { object: "list", data: env.policy.models.filter((m) => m.enabled && ids.includes(m.id) && models2(env).some((x) => x.id === m.id)).map((m) => {
    const x = models2(env).find((x2) => x2.id === m.id);
    return { object: "model", id: m.id, label: m.label, efforts: x.efforts, vision: x.vision === true };
  }) };
}
__name(available, "available");
function validUsage(u) {
  const valid = /* @__PURE__ */ __name((n) => Number.isSafeInteger(n) && n >= 0, "valid");
  return u && valid(u.prompt_tokens) && valid(u.completion_tokens) ? [u.prompt_tokens, u.completion_tokens] : null;
}
__name(validUsage, "validUsage");
async function saveUsage(env, id, usage) {
  const v = validUsage(usage);
  if (v) await p(env, "UPDATE usage_logs SET input_tokens=?,output_tokens=? WHERE id=?", ...v, id).run();
}
__name(saveUsage, "saveUsage");
var IMAGE_PREFIX = "data:image/jpeg;base64,";
var IMAGE_BODY_LIMIT = 4 * 1024 * 1024 + LIMITS.inputBytes + 4096;
function imagePart(part) {
  const invalid = /* @__PURE__ */ __name(() => fail(400, "invalid_image", "\u041E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 JPEG \u0434\u043E 2048 \u043F\u0438\u043A\u0441\u0435\u043B\u0435\u0439."), "invalid");
  const url = part?.image_url?.url;
  if (part?.type !== "image_url" || typeof url !== "string" || !url.startsWith(IMAGE_PREFIX)) invalid();
  const base = url.slice(IMAGE_PREFIX.length);
  if (base.length > 1048576) fail(413, "image_too_large", "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u0431\u043E\u043B\u044C\u0448\u0435 768 \u041A\u0411.");
  if (base.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base)) invalid();
  let jpeg;
  try {
    jpeg = atob(base);
  } catch {
    invalid();
  }
  const u8 = /* @__PURE__ */ __name((i) => jpeg.charCodeAt(i), "u8"), u16 = /* @__PURE__ */ __name((i) => u8(i) * 256 + u8(i + 1), "u16");
  if (u16(0) !== 65496 || u16(jpeg.length - 2) !== 65497) invalid();
  let frame = false, scan = false;
  for (let i = 2; i < jpeg.length - 2; ) {
    if (u8(i) !== 255) invalid();
    const marker = u8(i + 1), len = u16(i + 2);
    if (!(len >= 2) || i + 2 + len > jpeg.length - 2) invalid();
    if (marker === 192 || marker === 194) {
      const h = u16(i + 5), w = u16(i + 7);
      if (frame || len < 11 || !w || !h || w > 2048 || h > 2048) invalid();
      frame = true;
    } else if (marker === 218) {
      if (!frame || len < 8 || i + 2 + len >= jpeg.length - 2) invalid();
      scan = true;
      break;
    } else if (![196, 219, 221].includes(marker) && !(marker >= 224 && marker <= 239)) invalid();
    i += 2 + len;
  }
  if (!scan) invalid();
  return { type: "image_url", image_url: { url } };
}
__name(imagePart, "imagePart");
function checkedMessages(b, model) {
  const invalid = /* @__PURE__ */ __name(() => fail(400, "invalid_messages", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F."), "invalid");
  if (!Array.isArray(b.messages) || !b.messages.length || b.messages.length > 100) invalid();
  let images = [];
  const messages = b.messages.map((m, i) => {
    if (!m || !["system", "user", "assistant"].includes(m.role)) invalid();
    if (typeof m.content === "string") return { role: m.role, content: m.content };
    if (model.vision !== true) fail(400, "vision_disabled", "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0434\u043B\u044F \u043C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u044B.");
    const parts = m.content;
    if (m.role !== "user" || i !== b.messages.length - 1 || !Array.isArray(parts) || parts.length < 2 || parts.length > 5 || parts[0]?.type !== "text" || typeof parts[0].text !== "string") invalid();
    images = parts.slice(1);
    return { role: "user", content: parts[0].text };
  });
  if (enc.encode(JSON.stringify(messages)).byteLength > LIMITS.inputBytes) fail(413, "too_large", "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u044B\u0439 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442.");
  if (images.length) {
    const last = messages[messages.length - 1];
    last.content = [{ type: "text", text: last.content }, ...images.map(imagePart)];
  }
  return messages;
}
__name(checkedMessages, "checkedMessages");
async function chat(req, env, headers) {
  const sub = await session(req, env);
  const b = await readJson(req, models2(env).some((m) => m.vision === true) ? IMAGE_BODY_LIMIT : LIMITS.inputBytes + 4096);
  const rule = env.policy.models.find((x) => x.enabled && x.id === b.model);
  if (!rule) fail(403, "model_disabled", "\u041C\u043E\u0434\u0435\u043B\u044C \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u0430");
  if (b.purpose === "food" && !flagOK(env.policy, "vision", true, env.STAGE === "test")) fail(403, "food_disabled", "\u0410\u043D\u0430\u043B\u0438\u0437 \u0444\u043E\u0442\u043E \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D");
  const model = models2(env).find((m) => m.id === b.model);
  if (!model) fail(400, "model_not_allowed", "\u041C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0430 \u0438\u043B\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430.");
  const messages = checkedMessages(b, model);
  if (b.stream !== void 0 && typeof b.stream !== "boolean") fail(400, "invalid_stream", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 stream.");
  const max = b.max_tokens ?? LIMITS.output;
  if (!Number.isSafeInteger(max) || max < 1 || max > LIMITS.output) fail(400, "invalid_max_tokens", "max_tokens \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043E\u0442 1 \u0434\u043E " + LIMITS.output + ".");
  const outgoing = { model: model.id, messages, stream: b.stream === true, max_tokens: max };
  if (b.reasoning_effort !== void 0) {
    if (!model.efforts.includes(b.reasoning_effort)) fail(400, "effort_not_supported", "\u0420\u0435\u0436\u0438\u043C \u0440\u0430\u0441\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u0439 \u043D\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D \u0434\u043B\u044F \u044D\u0442\u043E\u0439 \u043C\u043E\u0434\u0435\u043B\u0438.");
    outgoing.reasoning_effort = b.reasoning_effort;
  }
  const rid = await reserve(env, sub, model.id);
  const start = Date.now();
  const finish = /* @__PURE__ */ __name(async (ok, u) => {
    try {
      const used = validUsage(u);
      const cost = used && rule.input != null && rule.output != null ? (rule.input * used[0] + rule.output * used[1]) / 1e6 : null;
      await env.DB.batch([
        p(env, "INSERT INTO cc_result VALUES(?,?,?,?,?,?)", rid, start, model.id, +ok, Date.now() - start, cost),
        p(env, "INSERT INTO cc_daily VALUES(?,?,?,?) ON CONFLICT(day,model) DO UPDATE SET ok=ok+excluded.ok,errors=errors+excluded.errors", utcDay(start), model.id, +ok, +!ok)
      ]);
    } catch {
    }
  }, "finish");
  try {
    const res = await upstream(env, "/chat/completions", outgoing);
    if (outgoing.stream) {
      if (!res.headers.get("Content-Type")?.includes("text/event-stream")) {
        await res.body?.cancel().catch(() => {
        });
        fail(502, "upstream_format", "\u041F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A \u043D\u0435 \u0432\u0435\u0440\u043D\u0443\u043B \u043F\u043E\u0442\u043E\u043A SSE.");
      }
      let done = false, pending = "", usage = null, decoder = new TextDecoder(), tooLong = false;
      const transform = new TransformStream({
        transform(chunk, controller) {
          controller.enqueue(chunk);
          pending += decoder.decode(chunk, { stream: true });
          const lines = pending.split("\n");
          pending = lines.pop();
          for (const line of lines) {
            if (tooLong) {
              tooLong = false;
              continue;
            }
            if (!line.startsWith("data:")) continue;
            if (line.slice(5).trim() === "[DONE]") done = true;
            try {
              const item = JSON.parse(line.slice(5).trim());
              if (validUsage(item.usage)) usage = item.usage;
            } catch {
            }
          }
          if (pending.length > 262144) {
            pending = "";
            tooLong = true;
          }
        },
        async flush() {
          await finish(done, usage);
          if (usage) {
            try {
              await saveUsage(env, rid, usage);
            } catch {
            }
          }
        }
      });
      return new Response(res.body.pipeThrough(transform), { headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" } });
    }
    const data = await res.json();
    if (!data || typeof data !== "object" || !Array.isArray(data.choices)) fail(502, "upstream_format", "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u043E\u0442\u0432\u0435\u0442 \u043F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A\u0430.");
    await finish(true, data.usage);
    try {
      await saveUsage(env, rid, data.usage);
    } catch {
    }
    return new Response(JSON.stringify(data), { headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
  } catch (err) {
    await finish(false);
    throw err;
  }
}
__name(chat, "chat");
var api_default = {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("Origin");
    const headers = { "Cache-Control": "no-store", "Vary": "Origin", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
    const allowed = !origin || origin === (env.SITE || SITE) || origin === url.origin;
    if (origin && allowed) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "600" });
    const json = /* @__PURE__ */ __name((data, status2 = 200) => new Response(JSON.stringify(data), { status: status2, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } }), "json");
    try {
      if (!allowed) fail(403, "forbidden_origin", "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u0437\u0430\u043F\u0440\u043E\u0441\u0430 \u043D\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D.");
      if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
      if (url.pathname === "/" && req.method === "GET") return json({ service: "kgrv-ai", status: "online" });
      configured(env);
      if (req.method === "GET" && url.pathname === "/v1/config") {
        const { version, data: stored, at } = await config(env);
        const data = { ...stored };
        const now = Date.now();
        data.models = data.models.map((m) => ({ ...m, input: null, output: null }));
        const news = await all(env, "SELECT * FROM cc_news WHERE live=1 AND start<=? AND end>? ORDER BY start DESC LIMIT 20", now, now);
        return json({ version, at, data, news, test: env.STAGE === "test" });
      }
      if (req.method === "POST" && url.pathname === "/v1/diagnostic") {
        await rate(env, req, "diagnostic", 15, 36e5);
        const { area, browser, device } = await readJson(req, 512);
        if (!["ui", "pwa", "performance", "config"].includes(area) || !["Chromium", "Safari", "Firefox", "Other"].includes(browser) || !["mobile", "desktop"].includes(device)) fail(400, "bad_diagnostic", "\u041D\u0435\u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u0430\u044F \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F");
        await issue(env, area, "client", "3.3", browser, device);
        return json({ ok: true });
      }
      if (req.method === "POST" && url.pathname === "/v1/activate") return json(await activate(req, env), 201);
      if (req.method === "GET" && url.pathname === "/v1/status") return json(await status(req, env));
      if (req.method === "POST" && url.pathname === "/v1/logout") {
        const s = await session(req, env);
        await p(env, "DELETE FROM sessions WHERE token_hash=?", s.hash).run();
        return json({ ok: true });
      }
      if (["/v1/models", "/v1/chat/completions"].includes(url.pathname)) {
        const sub = await session(req, env), policy = (await config(env)).data;
        if (!flagOK(policy, "ai", true, env.STAGE === "test") || await p(env, "SELECT 1 FROM cc_profile WHERE id=? AND paused=1", sub.id).first()) fail(403, "service_paused", "\u0414\u043E\u0441\u0442\u0443\u043F \u043A \u0418\u0418 \u043F\u0440\u0438\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D");
        env = { ...env, DB: env.DB, policy };
      }
      if (req.method === "GET" && url.pathname === "/v1/models") {
        return json(await available(env));
      }
      if (req.method === "POST" && url.pathname === "/v1/chat/completions") return await chat(req, env, headers);
      fail(404, "not_found", "\u041C\u0430\u0440\u0448\u0440\u0443\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D.");
    } catch (e) {
      if (e.status !== 404 && e.status !== 429) try {
        await issue(env, e.status === 401 ? "auth" : e.code === "invalid_promo" ? "promo" : url.pathname === "/v1/status" ? "subscription" : e.code?.startsWith("upstream") ? "api" : "worker", e instanceof ApiError ? e.code : "internal");
      } catch {
      }
      if (e instanceof ApiError) return json({ error: e.code, message: e.message }, e.status);
      console.error("kgrv internal failure");
      return json({ error: "internal_error", message: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0430. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435." }, 500);
    }
  }
};

// ../live-db.js
async function instance(e) {
  if (!e.DB || e.STAGE === "test") throw Error("Missing production binding");
  const row = await e.DB.prepare("SELECT instance FROM cc_live_v33 WHERE id=1 AND verified=1 AND NOT EXISTS(SELECT 1 FROM sqlite_master WHERE name='cc_isolated_stage_v1')").first();
  if (!/^[a-f0-9]{32}$/.test(row?.instance)) throw Error("Missing production marker");
  return row.instance;
}
__name(instance, "instance");

// ../live-api.js
function bindings(e) {
  if (!e.TRIKLZ_API_KEY || !e.MODEL_CONFIG || !e.PROMO_SECRET || e.PROMO_SECRET.length < 32) throw Error("Missing bindings");
  const list = models2(e);
  if (list.length !== 17 || standard.models.some((m) => !list.some((x) => x.id === m.id))) throw Error("Check MODEL_CONFIG");
  return {
    DB: e.DB,
    STAGE: "production",
    SITE: "https://codvvex01.github.io",
    TRIKLZ_API_KEY: e.TRIKLZ_API_KEY,
    MODEL_CONFIG: e.MODEL_CONFIG,
    PROMO_SECRET: e.PROMO_SECRET
  };
}
__name(bindings, "bindings");
var PromoSigner = class extends WorkerEntrypoint {
  static {
    __name(this, "PromoSigner");
  }
  async digest(id, code) {
    if (id !== await instance(this.env) || typeof code !== "string" || !/^[A-Z0-9-]{16,80}$/.test(code)) throw Error("Check deployment");
    return promoHash(bindings(this.env), code);
  }
};
var live_api_default = {
  async fetch(req, e) {
    try {
      if (new URL(req.url).hostname !== "kgrv-ai.kagirovvv768.workers.dev") return new Response(null, { status: 404 });
      if (req.method !== "OPTIONS") await instance(e);
      return await api_default.fetch(req, bindings(e));
    } catch {
      return Response.json({ error: "not_configured" }, { status: 503, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "https://codvvex01.github.io" } });
    }
  }
};
export {
  PromoSigner,
  live_api_default as default
};
