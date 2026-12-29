var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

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
var catalog = Object.values(models).flat().map(([id2, label]) => ({ id: id2, label, enabled: true, auto: true, input: null, output: null }));
var standard = { price: 1200, days: 30, program: 1, photo: 10, themes: ["Original", "AMOLED", "Light"], flags: Object.fromEntries(Object.keys(groups).map((k) => [k, { mode: "premium", reason: "" }])), models: catalog, primary: catalog[0].id };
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
  const list = x.models.map(({ id: id2, label, enabled, auto, input, output }) => {
    ok(catalog.some((m) => m.id === id2) && str(label, 50) && label.trim() && typeof enabled === "boolean" && typeof auto === "boolean");
    ok([input, output].every((v) => v === null || Number.isFinite(v) && v >= 0 && v <= 1e5));
    return { id: id2, label, enabled, auto, input, output };
  });
  ok(list.some((m) => m.enabled && m.id === x.primary) && list.some((m) => m.enabled && m.auto) && new Set(list.map((m) => m.label)).size === list.length);
  return { price: x.price, days: x.days, program: x.program, photo: x.photo, themes: x.themes, flags, models: list, primary: x.primary };
}
__name(validate, "validate");

// ../db.js
var day = 864e5;
var id = /* @__PURE__ */ __name(() => crypto.randomUUID(), "id");
function check(value, message = "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B", status = 400) {
  if (!value) throw Object.assign(new Error(message), { status });
}
__name(check, "check");
var sql = /* @__PURE__ */ __name((e, q, ...args) => args.length ? e.DB.prepare(q).bind(...args) : e.DB.prepare(q), "sql");
var one = /* @__PURE__ */ __name((...args) => sql(...args).first(), "one");
var all = /* @__PURE__ */ __name(async (...args) => (await sql(...args).all()).results, "all");
var run = /* @__PURE__ */ __name((...args) => sql(...args).run(), "run");
var hex = /* @__PURE__ */ __name((b) => Array.from(new Uint8Array(b), (n) => n.toString(16).padStart(2, "0")).join(""), "hex");
var bytes = /* @__PURE__ */ __name((x) => new TextEncoder().encode(x), "bytes");
var hash = /* @__PURE__ */ __name(async (v) => hex(await crypto.subtle.digest("SHA-256", bytes(v))), "hash");
async function promoHash(e, code) {
  if (e.promoDigest) return e.promoDigest(code);
  check(e.PROMO_SECRET?.length >= 32, "\u0421\u0435\u043A\u0440\u0435\u0442 \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D", 503);
  const key2 = await crypto.subtle.importKey("raw", bytes(e.PROMO_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key2, bytes("promo:" + code)));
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
async function body(req) {
  check(req.headers.get("content-type")?.split(";")[0] === "application/json");
  const reader = req.body?.getReader();
  check(reader);
  const decoder = new TextDecoder();
  let s = "", n = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > 32768) {
      await reader.cancel();
      check(false, "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u043E\u0439 \u0437\u0430\u043F\u0440\u043E\u0441", 413);
    }
    s += decoder.decode(value, { stream: true });
  }
  try {
    const b = JSON.parse(s + decoder.decode());
    if (b && typeof b === "object" && !Array.isArray(b)) return b;
  } catch {
  }
  check(false, "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 JSON");
}
__name(body, "body");

// ../commands.js
var word = /* @__PURE__ */ __name((s, n = 180, min = 0) => {
  check(typeof s === "string" && s.trim().length >= min && s.length <= n && !/[\x00-\x09\x0b-\x1f]/.test(s));
  return s.trim();
}, "word");
var secret = /* @__PURE__ */ __name(() => hex(crypto.getRandomValues(new Uint8Array(16))).toUpperCase(), "secret");
var num = /* @__PURE__ */ __name((n, min, max) => {
  check(Number.isSafeInteger(n) && n >= min && n <= max);
  return n;
}, "num");
var date = /* @__PURE__ */ __name((t) => t == null ? "\u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430" : new Date(t).toISOString(), "date");
var stamp = /* @__PURE__ */ __name((t) => num(t, 1, 864e13), "stamp");
var audit = /* @__PURE__ */ __name((e, actor2, op, target, detail, reason = "", result = "ok", key2 = id()) => sql(e, "INSERT INTO cc_audit VALUES(?,?,?,?,?,?,?,?)", key2, Date.now(), actor2, op, target, detail, reason, result), "audit");
async function prepare(e, b, at) {
  check(b && typeof b === "object");
  const { op, target = "", value: v } = b, reason = word(b.reason, 160, 1);
  check(!/(?:bearer |sk-[a-z0-9]|[0-9a-f]{48}|[A-Z0-9]{16,}|(?:пароль|password|token|промокод)\s*[:=])/i.test(reason), "\u041D\u0435 \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0439\u0442\u0435 \u043A\u043E\u0434\u044B \u0438 \u0441\u0435\u043A\u0440\u0435\u0442\u044B \u0432 \u0436\u0443\u0440\u043D\u0430\u043B\u0435");
  check(typeof op === "string" && v && typeof v === "object");
  word(target, 200);
  const rows = [], codes = [];
  const add2 = /* @__PURE__ */ __name((...a) => rows.push(sql(e, ...a)), "add");
  const guard2 = /* @__PURE__ */ __name((q, ...args) => add2("INSERT INTO cc_guard VALUES(?,(" + q + "))", id(), ...args), "guard");
  let detail, object = target, view;
  if (["extend", "grant", "setEnd", "revoke", "pause", "resume", "note", "claim"].includes(op)) {
    const s = await one(e, "SELECT s.*,p.active valid FROM subscriptions s JOIN promo_codes p ON p.id=s.promo_id WHERE s.id=?", target);
    check(s, "\u041D\u0435\u0442 \u0437\u0430\u043F\u0438\u0441\u0438", 404);
    guard2("SELECT EXISTS(SELECT 1 FROM subscriptions WHERE id=? AND active=? AND expires_at IS ?)", target, s.active, s.expires_at);
    if (["extend", "grant", "setEnd"].includes(op)) {
      check(s.valid, "\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u043A\u043E\u0434 \u043E\u0442\u043E\u0437\u0432\u0430\u043D \u0441\u0442\u0430\u0440\u043E\u0439 \u0441\u0438\u0441\u0442\u0435\u043C\u043E\u0439. \u0412\u044B\u0434\u0430\u0439\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0434.");
      check(op === "setEnd" || s.expires_at !== null || !s.active, "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u0443\u0436\u0435 \u0431\u0435\u0441\u0441\u0440\u043E\u0447\u043D\u0430");
      const end = stamp(op === "setEnd" ? v.end : Math.max(s.expires_at || 0, at) + day * num(v.days, 1, 3650));
      check(end > Date.now(), "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0431\u0443\u0434\u0443\u0449\u0443\u044E \u0434\u0430\u0442\u0443");
      detail = date(s.expires_at) + " \u2192 " + date(end);
      add2("UPDATE subscriptions SET expires_at=?,active=1 WHERE id=?", end, target);
      add2("UPDATE sessions SET expires_at=? WHERE subscription_id=? AND expires_at>?", Math.min(end, at + 365 * day), target, Date.now());
      if (!await one(e, "SELECT 1 FROM sessions WHERE subscription_id=? AND expires_at>?", target, Date.now())) detail += " \xB7 \u043F\u043E\u043D\u0430\u0434\u043E\u0431\u0438\u0442\u0441\u044F \u043A\u043E\u0434 \u043F\u0440\u0438\u0432\u044F\u0437\u043A\u0438";
    } else if (op === "revoke") {
      add2("UPDATE subscriptions SET active=0 WHERE id=?", target);
      add2("DELETE FROM sessions WHERE subscription_id=?", target);
      add2("DELETE FROM cc_claim WHERE sub=?", target);
      detail = "\u041E\u0442\u043E\u0437\u0432\u0430\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443 \u0438 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u0438";
    } else if (op === "claim") {
      check(s.active && s.valid && (!s.expires_at || s.expires_at > Date.now()), "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443");
      const code = secret();
      add2("INSERT INTO cc_claim VALUES(?,?,?) ON CONFLICT(sub) DO UPDATE SET hash=excluded.hash,until=excluded.until", await promoHash(e, code), target, at + day);
      codes.push(code);
      detail = "\u041E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u044B\u0439 \u043A\u043E\u0434 \u043F\u0440\u0438\u0432\u044F\u0437\u043A\u0438 \u0434\u043E " + date(at + day) + " \xB7 \u0437\u0430\u043C\u0435\u043D\u0438\u0442 \u043F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u043A\u043E\u0434 \u043F\u0440\u0438\u0432\u044F\u0437\u043A\u0438";
    } else if (op === "note") {
      add2("INSERT INTO cc_profile(id,note) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET note=excluded.note", target, word(v.text, 500));
      detail = "\u0417\u0430\u043C\u0435\u0442\u043A\u0430 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0430";
      view = v.text;
    } else {
      add2("INSERT INTO cc_profile(id,paused) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET paused=excluded.paused", target, Number(op === "pause"));
      detail = op === "pause" ? "\u041F\u0440\u0438\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F \u043A \u0418\u0418" : "\u0412\u0435\u0440\u043D\u0443\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F \u043A \u0418\u0418";
    }
  } else if (op === "promo") {
    const count = num(v.count, 1, 25), days = num(v.days, 1, 3650), uses = num(v.uses, 1, 1e4);
    if (v.end !== null) check(stamp(v.end) > Date.now());
    if (v.code) check(count === 1 && typeof v.code === "string" && /^[A-Z0-9-]{16,80}$/.test(v.code), "\u041A\u043E\u0434 \u043E\u0442 16 \u0434\u043E 80 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432 A\u2013Z, 0\u20139 \u0438 \u0434\u0435\u0444\u0438\u0441");
    const ids = [];
    for (let i = 0; i < count; i++) {
      const code = v.code || secret(), k = id();
      add2("INSERT INTO promo_codes(id,code_hash,duration_days,max_uses,uses,active,created_at,expires_at,note) VALUES(?,?,?,?,0,1,?,?,?)", k, await promoHash(e, code), days, uses, at, v.end, "");
      codes.push(code);
      ids.push(k);
    }
    detail = count + " \xD7 " + days + " \u0434\u043D. \xB7 \u0430\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u0439 \u043D\u0430 \u043A\u043E\u0434 " + uses + " \xB7 " + date(v.end);
    object = ids.join(",");
  } else if (["enable", "disable", "retire"].includes(op)) {
    const c = await one(e, "SELECT p.*,a.retired FROM promo_codes p LEFT JOIN cc_promo a ON a.id=p.id WHERE p.id=?", target);
    check(c && c.active && !c.retired, "\u041A\u043E\u0434 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D");
    if (op === "retire") guard2("SELECT uses=0 FROM promo_codes WHERE id=?", target);
    add2("INSERT INTO cc_promo VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET enabled=excluded.enabled,retired=excluded.retired", target, +(op === "enable"), +(op === "retire"));
    detail = { enable: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043A\u043E\u0434", disable: "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u043D\u043E\u0432\u044B\u0435 \u0430\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u0438", retire: "\u041E\u0442\u043E\u0437\u0432\u0430\u0442\u044C \u043D\u0435\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043A\u043E\u0434" }[op];
  } else if (["draft", "publish", "rollback"].includes(op)) {
    const current = await config(e);
    check(v.base === current.version, "\u0412\u0435\u0440\u0441\u0438\u044F \u0443\u0436\u0435 \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0430\u0441\u044C", 409);
    const data = op === "rollback" ? (v.version === 0 ? { data: standard } : await config(e, num(v.version, 1, current.version - 1))).data : validate(v.data);
    const value = JSON.stringify(data);
    const draft = await one(e, "SELECT * FROM cc_draft WHERE id=1");
    check((draft?.at || 0) === v.draftAt, "\u0427\u0435\u0440\u043D\u043E\u0432\u0438\u043A \u0438\u0437\u043C\u0435\u043D\u0451\u043D, \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443", 409);
    if (op === "draft") {
      add2("INSERT OR REPLACE INTO cc_draft VALUES(1,?,?,?)", v.base, value, at);
      detail = "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A \u043D\u0430 \u043E\u0441\u043D\u043E\u0432\u0435 v" + v.base;
    } else {
      add2("INSERT INTO cc_config VALUES(?,?,?)", v.base + 1, at, value);
      add2("DELETE FROM cc_draft WHERE id=1");
      detail = (op === "rollback" ? "\u0412\u0435\u0440\u043D\u0443\u0442\u044C v" + v.version : "\u041E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u0442\u044C") + " \u2192 v" + (v.base + 1);
    }
    object = "v" + v.base;
    view = data;
  } else if (op === "money") {
    const { kind, cents, currency, sub, ref } = v;
    check(["payment", "pending", "gift", "refund", "adjust", "api", "hosting", "expense"].includes(kind));
    check(["USD", "EUR", "RUB", "KZT", "UAH", "GBP", "BYN"].includes(currency));
    num(cents, kind === "adjust" ? -1e10 : kind === "gift" ? 0 : 1, 1e10);
    check(kind === "gift" ? cents === 0 : cents !== 0);
    stamp(v.at);
    check(v.at <= Date.now());
    if (sub) check(await one(e, "SELECT id FROM subscriptions WHERE id=?", sub), "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430");
    if (["payment", "pending", "gift"].includes(kind)) check(sub, "\u041D\u0443\u0436\u0435\u043D ID \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438");
    if (kind === "refund" || kind === "adjust") {
      const tx = await one(e, "SELECT * FROM cc_ledger WHERE id=? AND kind='payment' AND currency=?", ref, currency);
      check(tx && tx.sub === sub && v.at >= tx.at, "\u041D\u0443\u0436\u0435\u043D \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u043F\u043B\u0430\u0442\u0451\u0436 \u0432 \u0442\u043E\u0439 \u0436\u0435 \u0432\u0430\u043B\u044E\u0442\u0435 \u0438 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0435");
      const a = await one(e, "SELECT coalesce(sum(cents),0) n FROM cc_ledger WHERE ref=?", ref);
      check(tx.cents + a.n + (kind === "refund" ? -cents : cents) >= 0, "\u0421\u0443\u043C\u043C\u0430 \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0435\u0442 \u043E\u0441\u0442\u0430\u0442\u043E\u043A");
    } else if (ref) {
      check(kind === "payment" && await one(e, "SELECT id FROM cc_ledger WHERE id=? AND kind='pending' AND sub=? AND currency=? AND NOT EXISTS(SELECT 1 FROM cc_ledger WHERE ref=?)", ref, sub, currency, ref), "\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 \u043F\u043B\u0430\u0442\u0451\u0436");
    }
    object = id();
    add2("INSERT INTO cc_ledger VALUES(?,?,?,?,?,?,?,?)", object, v.at, kind, kind === "refund" ? -cents : cents, currency, sub || null, ref || null, word(v.note, 300));
    detail = kind + " \xB7 " + cents / 100 + " " + currency + " \xB7 " + date(v.at);
    view = v;
  } else if (op === "news") {
    check(["all", "free", "premium"].includes(v.audience) && ["update", "info", "maintenance", "outage", "important"].includes(v.type) && stamp(v.start) < stamp(v.end) && v.end > Date.now());
    object = id();
    add2("INSERT INTO cc_news VALUES(?,?,?,?,?,?,?,1)", object, v.type, v.audience, word(v.title, 100, 1), word(v.body, 1200, 1), v.start, v.end);
    detail = "\u041F\u0443\u0431\u043B\u0438\u043A\u0430\u0446\u0438\u044F \xB7 " + v.audience + " \xB7 " + date(v.start) + " \u2014 " + date(v.end);
    view = v;
  } else if (op === "cancel" || op === "resolve") {
    const table = op === "cancel" ? "cc_news" : "cc_issue";
    guard2("SELECT EXISTS(SELECT 1 FROM " + table + " WHERE id=?)", target);
    add2("UPDATE " + table + " SET " + (op === "cancel" ? "live=0" : "resolved=1") + " WHERE id=?", target);
    detail = op === "cancel" ? "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0443\u0431\u043B\u0438\u043A\u0430\u0446\u0438\u044E" : "\u041E\u0442\u043C\u0435\u0442\u0438\u0442\u044C \u0440\u0435\u0448\u0451\u043D\u043D\u043E\u0439";
  } else check(false, "\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0430\u044F \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u044F");
  return { op, object, detail, view, reason, rows, codes };
}
__name(prepare, "prepare");
async function execute(e, owner, b) {
  const sid = owner.sid, now = Date.now(), ticket = b.ticket || id(), digest = await hash(JSON.stringify(b.command));
  const state = await one(e, "SELECT revision FROM cc_meta WHERE id=1");
  if (!b.ticket) {
    const { detail, view } = await prepare(e, b.command, now);
    await run(e, "INSERT INTO cc_preview VALUES(?,?,?,?,?)", ticket, sid, digest, state.revision, now);
    return { ticket, detail, view };
  }
  const prev = await one(e, "SELECT * FROM cc_preview WHERE id=? AND sid=?", ticket, sid);
  check(prev && prev.at + 12e4 > now && digest === prev.digest && prev.revision === state.revision, "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435 \u0443\u0441\u0442\u0430\u0440\u0435\u043B\u043E. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0437\u0430\u043D\u043E\u0432\u043E.", 409);
  const a = await prepare(e, b.command, prev.at);
  try {
    await e.DB.batch([
      sql(e, "INSERT INTO cc_guard VALUES(?,(SELECT revision=? AND EXISTS(SELECT 1 FROM cc_owner WHERE sid=? AND until>?) AND EXISTS(SELECT 1 FROM cc_preview WHERE id=?) FROM cc_meta WHERE id=1))", ticket, prev.revision, sid, now, ticket),
      ...a.rows,
      audit(e, owner.actor, a.op, a.object, a.detail, a.reason, "ok", ticket),
      sql(e, "UPDATE cc_meta SET revision=revision+1"),
      sql(e, "DELETE FROM cc_preview WHERE id=?", ticket),
      sql(e, "DELETE FROM cc_guard")
    ]);
  } catch {
    check(false, "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442 \u0434\u0430\u043D\u043D\u044B\u0445 \u0438\u043B\u0438 \u043E\u0448\u0438\u0431\u043A\u0430 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438. \u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u043D\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u044B.", 409);
  }
  return { saved: true, codes: a.codes };
}
__name(execute, "execute");

// ../reports.js
var range = /* @__PURE__ */ __name((q) => {
  const from = Number(q.get("from")), to = Number(q.get("to"));
  check(Number.isSafeInteger(from) && Number.isSafeInteger(to) && from >= 0 && to > from && to <= Date.now() + day);
  return [from, to];
}, "range");
var money = `sum(case when kind in ('payment','refund','adjust') then cents else 0 end) revenue,
sum(kind='payment') paid,count(distinct case when kind='payment' then sub end) payers,sum(kind='gift') gifts,
sum(case when kind='hosting' then cents else 0 end) hosting,sum(case when kind='api' then cents else 0 end) api,
sum(case when kind='expense' then cents else 0 end) expense`;
async function dashboard(e, q) {
  const [a, b] = range(q), now = Date.now(), prev = Math.max(0, 2 * a - b);
  const currency = q.get("currency") || "USD", max = b - a;
  const step = max <= day ? 36e5 : max <= 366 * day ? day : 30 * day;
  const bucket = /* @__PURE__ */ __name((t) => "(" + t + "-" + a + ")/" + step, "bucket");
  const d = await e.DB.batch([
    sql(e, "SELECT started FROM cc_meta"),
    sql(e, "SELECT count(*) n,sum(s.active=1 AND p.active=1 AND (s.expires_at IS NULL OR s.expires_at>?)) premium FROM subscriptions s JOIN promo_codes p ON p.id=s.promo_id", now),
    sql(e, "SELECT count(*) n,count(distinct promo_id) promos FROM subscriptions WHERE activated_at>=? AND activated_at<?", a, b),
    sql(e, "SELECT count(*) n FROM subscriptions WHERE expires_at>=? AND expires_at<? AND expires_at<=? AND active=1", a, b, now),
    sql(e, "SELECT count(*) n FROM cc_audit WHERE op='extend' AND result='ok' AND at>=? AND at<?", a, b),
    sql(e, "SELECT count(*) n,count(distinct subscription_id) clients FROM usage_logs WHERE created_at>=? AND created_at<?", a, b),
    sql(e, "SELECT count(*) measured,sum(1-ok) errors,sum(estimate) estimate,count(estimate) priced FROM cc_result WHERE at>=? AND at<?", a, b),
    sql(e, "SELECT " + money + " FROM cc_ledger WHERE at>=? AND at<? AND currency=?", a, b, currency),
    sql(e, "SELECT " + bucket("created_at") + " i,count(*) n FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY i", a, b),
    sql(e, "SELECT " + bucket("created_at").replace("-" + a, "-" + prev) + " i,count(*) n FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY i", prev, a),
    sql(e, "SELECT " + bucket("activated_at") + " i,count(*) n FROM subscriptions WHERE activated_at>=? AND activated_at<? GROUP BY i", a, b),
    sql(e, "SELECT " + bucket("at") + " i,sum(1-ok) n FROM cc_result WHERE at>=? AND at<? GROUP BY i", a, b),
    sql(e, "SELECT " + bucket("at") + " i," + money + " FROM cc_ledger WHERE at>=? AND at<? AND currency=? GROUP BY i", a, b, currency),
    sql(e, "SELECT min(created_at) at FROM usage_logs")
  ]);
  const [meta, total, fresh, expired, renew, usage, err, finance] = d.map((r) => r.results[0]);
  const series = d.slice(8, 13).map((r) => new Map(r.results.map((v) => [v.i, v])));
  const points = [];
  const first = a === 0 ? Math.min(...series.map((m) => Math.min(...m.keys())), Math.floor((now - a) / step)) : 0;
  for (let i = first; i < Math.ceil(max / step); i++) {
    const [u, p, n, r, f] = series.map((m) => m.get(i));
    const t = a + step * i;
    points.push({
      t,
      requests: t + step >= (d[13].results[0].at || meta.started) ? u?.n || 0 : null,
      previous: prev && prev + step * (i + 1) >= (d[13].results[0].at || meta.started) ? p?.n || 0 : null,
      new: n?.n || 0,
      errors: t + step >= meta.started ? r?.n || 0 : null,
      revenue: (f?.revenue || 0) / 100,
      cost: f ? (f.api + f.hosting + f.expense) / 100 : 0
    });
  }
  return { meta, total, fresh, expired, renew, usage, err, finance, step, points, now };
}
__name(dashboard, "dashboard");
async function models2(e, q) {
  const [a, b] = range(q);
  const logs = await all(e, "SELECT model,count(*) n,sum(input_tokens) input,sum(output_tokens) output,count(input_tokens) measured FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY model", a, b);
  const results = await all(e, `WITH metrics AS (SELECT *,row_number() OVER(PARTITION BY model ORDER BY ms) r,count(*) OVER(PARTITION BY model) n FROM cc_result WHERE at>=? AND at<?)
 SELECT model,sum(ok) ok,sum(1-ok) errors,round(avg(ms)) avg,sum(estimate) estimate,count(estimate) priced,
 min(case when r*100>=50*n then ms end) p50,min(case when r*100>=95*n then ms end) p95,min(case when r*100>=99*n then ms end) p99 FROM metrics GROUP BY model`, a, b);
  const trend = await all(e, `SELECT model,created_at/? i,count(*) n FROM usage_logs WHERE created_at>=? AND created_at<? GROUP BY model,i ORDER BY i`, b - a <= 90 * day ? day : 30 * day, a, b);
  return { logs, results, trend };
}
__name(models2, "models");
async function read(e, path, q) {
  if (path === "dashboard") return dashboard(e, q);
  if (path === "models") return models2(e, q);
  if (path === "config") {
    const draft = await one(e, "SELECT * FROM cc_draft WHERE id=1");
    return { groups, palette, initial: standard, current: await config(e), draft: draft && { ...draft, data: JSON.parse(draft.data) }, test: e.STAGE === "test" };
  }
  if (path === "version") return config(e, Number(q.get("v")));
  if (path === "health") {
    const start = Date.now(), current = await config(e), ms = Date.now() - start;
    const last = await one(e, "SELECT max(at) last,max(case when ok=1 then at end) success FROM cc_result");
    const services = {};
    for (const [name, url] of [["app", e.APP_URL], ["api", e.API_URL]]) {
      if (!url) continue;
      try {
        const t = Date.now(), res = await fetch(url, { signal: AbortSignal.timeout(3500), redirect: "error", cache: "no-store" });
        const content = await res.text();
        services[name] = { status: res.status, ms: Date.now() - t, at: Date.now(), version: content.match(/app\.js\?v=([\w-]+)/)?.[1] };
      } catch {
        services[name] = { status: "\u041E\u0448\u0438\u0431\u043A\u0430" };
      }
    }
    return { ms, version: current.version, at: current.at, ...last, services };
  }
  const n = Date.now(), mode = q.get("filter"), time = q.get("order") === "asc" ? " ASC" : " DESC";
  const args = [], filters = [];
  const filter = /* @__PURE__ */ __name((expr, ...v) => {
    filters.push(expr);
    args.push(...v);
  }, "filter");
  let from, cols, order, search, sort;
  if (path === "users" || path === "subscriptions") {
    const active = "s.active=1 AND p.active=1 AND (s.expires_at IS NULL OR s.expires_at>" + n + ")";
    const state = `CASE WHEN p.active=0 OR s.active=0 THEN 'revoked' WHEN ${active} THEN 'active' ELSE 'expired' END`;
    from = "subscriptions s JOIN promo_codes p ON s.promo_id=p.id LEFT JOIN cc_profile u ON s.id=u.id";
    cols = `s.id,s.activated_at,s.expires_at,s.promo_id,${state} status,coalesce(u.paused,0) paused,u.note,u.last_seen,(SELECT count(*) FROM usage_logs WHERE subscription_id=s.id) requests,(SELECT max(created_at) FROM usage_logs WHERE subscription_id=s.id) last_request`;
    search = "s.id||s.promo_id";
    sort = q.get("sort");
    order = sort === "end" ? "s.expires_at" : sort === "requests" ? "requests" : "s.activated_at";
    if (mode === "soon") filter(active + " AND s.expires_at<=?", n + 7 * day);
    else if (mode === "free") filter("NOT (" + active + ")");
    else if (mode === "paused") filter("u.paused=1");
    else if (mode) filter(state + "=?", mode);
  } else if (path === "promos") {
    from = "promo_codes p LEFT JOIN cc_promo c ON p.id=c.id";
    const state = `CASE WHEN p.active=0 OR c.retired THEN 'retired' WHEN c.enabled=0 THEN 'disabled' WHEN p.uses>=p.max_uses THEN 'used' WHEN p.expires_at<=${n} THEN 'expired' ELSE 'active' END`;
    cols = "p.id,p.uses,p.max_uses,p.created_at,p.expires_at,p.duration_days," + state + " status";
    order = "p.created_at";
    search = "p.id";
    if (mode) filter(state + "=?", mode);
  } else {
    const tables = /* @__PURE__ */ new Map([["history", ["cc_config", "version id,at", "version", "version"]], ["news", ["cc_news", "*", "start", "title"]], ["audit", ["cc_audit", "*", "at", "target||op"]], ["issues", ["cc_issue", "*", "last", "area||code"]], ["money", ["cc_ledger", "*", "at", "coalesce(sub,0)||id"]]]);
    check(tables.has(path), "\u041D\u0435\u0442 \u0440\u0430\u0437\u0434\u0435\u043B\u0430", 404);
    [from, cols, order, search] = tables.get(path);
    if (path === "issues" && mode) filter(mode === "resolved" ? "resolved=1" : mode === "open" ? "resolved=0" : "area=?", ...["resolved", "open"].includes(mode) ? [] : [mode]);
    if (path === "money") {
      const [a, b] = range(q);
      filter("at>=? AND at<? AND currency=?", a, b, q.get("currency") || "USD");
    }
  }
  if (q.get("q")) filter("instr(lower(" + search + "),lower(?))>0", q.get("q").slice(0, 128));
  const clause = " FROM " + from + (filters.length ? " WHERE " + filters.join(" AND ") : "");
  const page = Number(q.get("page") || 0);
  check(Number.isSafeInteger(page) && page >= 0 && page < 1e6);
  const [count, rows] = await e.DB.batch([sql(e, "SELECT count(*) n" + clause, ...args), sql(e, "SELECT " + cols + clause + " ORDER BY " + order + time + ",1 LIMIT 20 OFFSET ?", ...args, page * 20)]);
  return { total: count.results[0].n, rows: rows.results, page };
}
__name(read, "read");

// ../node_modules/otpauth/dist/otpauth.esm.js
var uintDecode = /* @__PURE__ */ __name((num2) => {
  const buf = new ArrayBuffer(8);
  const arr = new Uint8Array(buf);
  let acc = num2;
  for (let i = 7; i >= 0; i--) {
    if (acc === 0) break;
    arr[i] = acc & 255;
    acc -= arr[i];
    acc /= 256;
  }
  return arr;
}, "uintDecode");
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
__name(isBytes, "isBytes");
var atitle = /* @__PURE__ */ __name((title) => title ? `"${title}" ` : "", "atitle");
function anumber(n, title = "") {
  if (typeof n !== "number") throw new TypeError(atitle(title) + "expected number, got " + typeof n);
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
  return n;
}
__name(anumber, "anumber");
function abool(value, title = "") {
  if (typeof value !== "boolean") throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value);
  return value;
}
__name(abool, "abool");
function abytes(value, length, title = "") {
  if (isBytes(value) && length === void 0) return value;
  const bytes3 = isBytes(value);
  const ofLen = "";
  const got = bytes3 ? `length=${value.length}` : `type=${typeof value}`;
  const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
  if (!bytes3) throw new TypeError(message);
  throw new RangeError(message);
}
__name(abytes, "abytes");
function ahash(h) {
  if (typeof h !== "function" || typeof h.create !== "function") throw new TypeError("expected hash wrapped by utils.createHasher");
  anumber(h.outputLen);
  anumber(h.blockLen);
  if (h.outputLen < 1 || h.blockLen < 1) throw new Error("hash blockLen / outputLen must be >= 1");
}
__name(ahash, "ahash");
var aobject = /* @__PURE__ */ __name((value, label) => {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new TypeError((label === "object" ? "" : `"${label}" `) + "expected object, got type=" + typeof value);
}, "aobject");
var aopts = /* @__PURE__ */ __name((value, label) => {
  aobject(value, label);
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) throw new TypeError(`"${label}" expected plain object`);
  if (Object.hasOwn(value, "__proto__")) throw new TypeError(`"${label}.__proto__" is not allowed`);
}, "aopts");
function aexists(instance2, checkFinished = true) {
  if (instance2.destroyed) throw new Error("hash was destroyed");
  if (checkFinished && instance2.finished) throw new Error("digest() was already called");
}
__name(aexists, "aexists");
function aoutput(out, instance2) {
  abytes(out, void 0, "output");
  const min = instance2.outputLen;
  if (!(out.length >= min)) {
    throw new RangeError('"output" expected length >= ' + min);
  }
}
__name(aoutput, "aoutput");
function u32(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
__name(u32, "u32");
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
__name(clean, "clean");
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
__name(createView, "createView");
function rotr(word2, shift) {
  return word2 << 32 - shift | word2 >>> shift;
}
__name(rotr, "rotr");
function rotl(word2, shift) {
  return word2 << shift | word2 >>> 32 - shift >>> 0;
}
__name(rotl, "rotl");
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([
  287454020
]).buffer)[0] === 68)();
function byteSwap(word2) {
  return word2 << 24 & 4278190080 | word2 << 8 & 16711680 | word2 >>> 8 & 65280 | word2 >>> 24 & 255;
}
__name(byteSwap, "byteSwap");
function byteSwap32(arr) {
  for (let i = 0; i < arr.length; i++) {
    arr[i] = byteSwap(arr[i]);
  }
  return arr;
}
__name(byteSwap32, "byteSwap32");
var swap32IfBE = isLE ? (u) => u : byteSwap32;
function checkOpts(defaults, opts, title = "opts") {
  aopts(defaults, "defaults");
  if (opts !== void 0) aopts(opts, title);
  const merged = Object.assign(/* @__PURE__ */ Object.create(null), defaults, opts);
  return merged;
}
__name(checkOpts, "checkOpts");
function createHasher(hashCons, info = {}) {
  if (typeof hashCons !== "function") throw new TypeError('"hashCons" expected function, got type=' + typeof hashCons);
  info = checkOpts({}, info, "info");
  const hashC = /* @__PURE__ */ __name((msg, opts) => hashCons(opts).update(msg).digest(), "hashC");
  const tmp = hashCons(void 0);
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.canXOF = tmp.canXOF;
  hashC.create = (opts) => hashCons(opts);
  Object.assign(hashC, info);
  return Object.freeze(hashC);
}
__name(createHasher, "createHasher");
var oidNist = /* @__PURE__ */ __name((suffix) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([
    6,
    9,
    96,
    134,
    72,
    1,
    101,
    3,
    4,
    2,
    suffix
  ])
}), "oidNist");
var _HMAC = class {
  static {
    __name(this, "_HMAC");
  }
  update(buf) {
    aexists(this);
    this.iHash.update(buf);
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const buf = out.subarray(0, this.outputLen);
    this.iHash.digestInto(buf);
    this.oHash.update(buf);
    this.oHash.digestInto(buf);
    this.destroy();
  }
  digest() {
    const out = new Uint8Array(this.oHash.outputLen);
    this.digestInto(out);
    return out;
  }
  _cloneInto(to) {
    to || (to = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash, iHash, finished, destroyed, blockLen, outputLen, canXOF } = this;
    to = to;
    to.finished = finished;
    to.destroyed = destroyed;
    to.blockLen = blockLen;
    to.outputLen = outputLen;
    to.canXOF = canXOF;
    to.oHash = oHash._cloneInto(to.oHash);
    to.iHash = iHash._cloneInto(to.iHash);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = true;
    this.oHash.destroy();
    this.iHash.destroy();
  }
  constructor(hash2, key2) {
    this.canXOF = false;
    this.finished = false;
    this.destroyed = false;
    ahash(hash2);
    abytes(key2, void 0, "key");
    this.iHash = hash2.create();
    if (typeof this.iHash.update !== "function") throw new Error("expected Hash instance");
    this.blockLen = this.iHash.blockLen;
    this.outputLen = this.iHash.outputLen;
    const blockLen = this.blockLen;
    const pad = new Uint8Array(blockLen);
    pad.set(key2.length > blockLen ? hash2.create().update(key2).digest() : key2);
    for (let i = 0; i < pad.length; i++) pad[i] ^= 54;
    this.iHash.update(pad);
    this.oHash = hash2.create();
    for (let i = 0; i < pad.length; i++) pad[i] ^= 54 ^ 92;
    this.oHash.update(pad);
    clean(pad);
  }
};
var hmac = /* @__PURE__ */ (() => {
  const hmac_ = /* @__PURE__ */ __name((hash2, key2, message) => new _HMAC(hash2, key2).update(message).digest(), "hmac_");
  hmac_.create = (hash2, key2) => new _HMAC(hash2, key2);
  return hmac_;
})();
var U32_MASK64 = /* @__PURE__ */ (() => BigInt(2 ** 32 - 1))();
var _32n = /* @__PURE__ */ BigInt(32);
function fromBig(n, le = false) {
  if (le) return {
    h: Number(n & U32_MASK64),
    l: Number(n >> _32n & U32_MASK64)
  };
  return {
    h: Number(n >> _32n & U32_MASK64) | 0,
    l: Number(n & U32_MASK64) | 0
  };
}
__name(fromBig, "fromBig");
function split(lst, le = false) {
  const len = lst.length;
  let Ah = new Uint32Array(len);
  let Al = new Uint32Array(len);
  for (let i = 0; i < len; i++) {
    const { h, l } = fromBig(lst[i], le);
    [Ah[i], Al[i]] = [
      h,
      l
    ];
  }
  return [
    Ah,
    Al
  ];
}
__name(split, "split");
var fromNumH = /* @__PURE__ */ __name((n) => n / 2 ** 32 | 0, "fromNumH");
var fromNumL = /* @__PURE__ */ __name((n) => n >>> 0, "fromNumL");
function setU64FromNum(view, byteOffset, n, isLE2) {
  const h = fromNumH(n);
  const l = fromNumL(n);
  view.setUint32(byteOffset, isLE2 ? l : h, isLE2);
  view.setUint32(byteOffset + 4, isLE2 ? h : l, isLE2);
}
__name(setU64FromNum, "setU64FromNum");
var shrSH = /* @__PURE__ */ __name((h, _l, s) => h >>> s, "shrSH");
var shrSL = /* @__PURE__ */ __name((h, l, s) => h << 32 - s | l >>> s, "shrSL");
var rotrSH = /* @__PURE__ */ __name((h, l, s) => h >>> s | l << 32 - s, "rotrSH");
var rotrSL = /* @__PURE__ */ __name((h, l, s) => h << 32 - s | l >>> s, "rotrSL");
var rotrBH = /* @__PURE__ */ __name((h, l, s) => h << 64 - s | l >>> s - 32, "rotrBH");
var rotrBL = /* @__PURE__ */ __name((h, l, s) => h >>> s - 32 | l << 64 - s, "rotrBL");
function add(Ah, Al, Bh, Bl) {
  const l = (Al >>> 0) + (Bl >>> 0);
  return {
    h: Ah + Bh + (l / 2 ** 32 | 0) | 0,
    l: l | 0
  };
}
__name(add, "add");
var add3L = /* @__PURE__ */ __name((Al, Bl, Cl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0), "add3L");
var add3H = /* @__PURE__ */ __name((low, Ah, Bh, Ch) => Ah + Bh + Ch + (low / 2 ** 32 | 0) | 0, "add3H");
var add4L = /* @__PURE__ */ __name((Al, Bl, Cl, Dl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0), "add4L");
var add4H = /* @__PURE__ */ __name((low, Ah, Bh, Ch, Dh) => Ah + Bh + Ch + Dh + (low / 2 ** 32 | 0) | 0, "add4H");
var add5L = /* @__PURE__ */ __name((Al, Bl, Cl, Dl, El) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0) + (El >>> 0), "add5L");
var add5H = /* @__PURE__ */ __name((low, Ah, Bh, Ch, Dh, Eh) => Ah + Bh + Ch + Dh + Eh + (low / 2 ** 32 | 0) | 0, "add5H");
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
__name(Chi, "Chi");
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
__name(Maj, "Maj");
var HashMD = class {
  static {
    __name(this, "HashMD");
  }
  update(data) {
    aexists(this);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    let processed = false;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen) this.process(dataView, pos);
        processed = true;
        continue;
      }
      buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
        processed = true;
      }
    }
    this.length += data.length;
    if (processed) this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE2 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    buffer.fill(0, pos);
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      buffer.fill(0);
    }
    setU64FromNum(view, blockLen - 8, this.length * 8, isLE2);
    this.process(view, 0);
    this.roundClean();
    const oview = out === buffer ? view : createView(out);
    const len = this.outputLen;
    const outLen = len / 4;
    const state = this.get();
    if (len % 4 || outLen > state.length) throw new Error("invalid outputLen");
    for (let i = 0; i < outLen; i++) oview.setUint32(4 * i, state[i], isLE2);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneIntoMeta(to) {
    const { buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (pos) to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
  constructor(blockLen, outputLen, padOffset, isLE2) {
    this.canXOF = false;
    this.finished = false;
    this.length = 0;
    this.pos = 0;
    this.destroyed = false;
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE2;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
};
var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);
var SHA224_IV = /* @__PURE__ */ Uint32Array.from([
  3238371032,
  914150663,
  812702999,
  4144912697,
  4290775857,
  1750603025,
  1694076839,
  3204075428
]);
var SHA384_IV = /* @__PURE__ */ Uint32Array.from([
  3418070365,
  3238371032,
  1654270250,
  914150663,
  2438529370,
  812702999,
  355462360,
  4144912697,
  1731405415,
  4290775857,
  2394180231,
  1750603025,
  3675008525,
  1694076839,
  1203062813,
  3204075428
]);
var SHA512_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  4089235720,
  3144134277,
  2227873595,
  1013904242,
  4271175723,
  2773480762,
  1595750129,
  1359893119,
  2917565137,
  2600822924,
  725511199,
  528734635,
  4215389547,
  1541459225,
  327033209
]);
var SHA1_IV = /* @__PURE__ */ Uint32Array.from([
  1732584193,
  4023233417,
  2562383102,
  271733878,
  3285377520
]);
var SHA1_W = /* @__PURE__ */ new Uint32Array(80);
var _SHA1 = class extends HashMD {
  static {
    __name(this, "_SHA1");
  }
  get() {
    const { A, B: B2, C, D, E } = this;
    return [
      A,
      B2,
      C,
      D,
      E
    ];
  }
  set(A, B2, C, D, E) {
    this.A = A | 0;
    this.B = B2 | 0;
    this.C = C | 0;
    this.D = D | 0;
    this.E = E | 0;
  }
  _cloneInto(to) {
    (to || (to = new this.constructor())).set(...this.get());
    return this._cloneIntoMeta(to);
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4) SHA1_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 80; i++) SHA1_W[i] = rotl(SHA1_W[i - 3] ^ SHA1_W[i - 8] ^ SHA1_W[i - 14] ^ SHA1_W[i - 16], 1);
    let { A, B: B2, C, D, E } = this;
    for (let i = 0; i < 80; i++) {
      let F, K;
      if (i < 20) {
        F = Chi(B2, C, D);
        K = 1518500249;
      } else if (i < 40) {
        F = B2 ^ C ^ D;
        K = 1859775393;
      } else if (i < 60) {
        F = Maj(B2, C, D);
        K = 2400959708;
      } else {
        F = B2 ^ C ^ D;
        K = 3395469782;
      }
      const T = rotl(A, 5) + F + E + K + SHA1_W[i] | 0;
      E = D;
      D = C;
      C = rotl(B2, 30);
      B2 = A;
      A = T;
    }
    A = A + this.A | 0;
    B2 = B2 + this.B | 0;
    C = C + this.C | 0;
    D = D + this.D | 0;
    E = E + this.E | 0;
    this.set(A, B2, C, D, E);
  }
  roundClean() {
    clean(SHA1_W);
  }
  destroy() {
    this.destroyed = true;
    this.set(0, 0, 0, 0, 0);
    clean(this.buffer);
  }
  constructor() {
    super(64, 20, 8, false), this.A = SHA1_IV[0] | 0, this.B = SHA1_IV[1] | 0, this.C = SHA1_IV[2] | 0, this.D = SHA1_IV[3] | 0, this.E = SHA1_IV[4] | 0;
  }
};
var sha1 = /* @__PURE__ */ createHasher(() => new _SHA1());
var SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA2_32B = class extends HashMD {
  static {
    __name(this, "SHA2_32B");
  }
  get() {
    const { A, B: B2, C, D, E, F, G, H } = this;
    return [
      A,
      B2,
      C,
      D,
      E,
      F,
      G,
      H
    ];
  }
  // prettier-ignore
  set(A, B2, C, D, E, F, G, H) {
    this.A = A | 0;
    this.B = B2 | 0;
    this.C = C | 0;
    this.D = D | 0;
    this.E = E | 0;
    this.F = F | 0;
    this.G = G | 0;
    this.H = H | 0;
  }
  _cloneInto(to) {
    (to || (to = new this.constructor())).set(...this.get());
    return this._cloneIntoMeta(to);
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4) SHA256_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W[i - 15];
      const W2 = SHA256_W[i - 2];
      const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
      const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B: B2, C, D, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0;
      const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const T2 = sigma0 + Maj(A, B2, C) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B2;
      B2 = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B2 = B2 + this.B | 0;
    C = C + this.C | 0;
    D = D + this.D | 0;
    E = E + this.E | 0;
    F = F + this.F | 0;
    G = G + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B2, C, D, E, F, G, H);
  }
  roundClean() {
    clean(SHA256_W);
  }
  destroy() {
    this.destroyed = true;
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean(this.buffer);
  }
  constructor(outputLen, IV) {
    super(64, outputLen, 8, false), // We cannot use array here since array allows indexing by variable
    // which means optimizer/compiler cannot use registers.
    // Numeric initializers matter: starting the fields as `undefined` changes
    // V8's field representation and makes sha256 3x slower (measured).
    this.A = 0, this.B = 0, this.C = 0, this.D = 0, this.E = 0, this.F = 0, this.G = 0, this.H = 0;
    this.A = IV[0] | 0;
    this.B = IV[1] | 0;
    this.C = IV[2] | 0;
    this.D = IV[3] | 0;
    this.E = IV[4] | 0;
    this.F = IV[5] | 0;
    this.G = IV[6] | 0;
    this.H = IV[7] | 0;
  }
};
var _SHA256 = class extends SHA2_32B {
  static {
    __name(this, "_SHA256");
  }
  constructor() {
    super(32, SHA256_IV);
  }
};
var _SHA224 = class extends SHA2_32B {
  static {
    __name(this, "_SHA224");
  }
  constructor() {
    super(28, SHA224_IV);
  }
};
var K512 = /* @__PURE__ */ (() => split([
  "0x428a2f98d728ae22",
  "0x7137449123ef65cd",
  "0xb5c0fbcfec4d3b2f",
  "0xe9b5dba58189dbbc",
  "0x3956c25bf348b538",
  "0x59f111f1b605d019",
  "0x923f82a4af194f9b",
  "0xab1c5ed5da6d8118",
  "0xd807aa98a3030242",
  "0x12835b0145706fbe",
  "0x243185be4ee4b28c",
  "0x550c7dc3d5ffb4e2",
  "0x72be5d74f27b896f",
  "0x80deb1fe3b1696b1",
  "0x9bdc06a725c71235",
  "0xc19bf174cf692694",
  "0xe49b69c19ef14ad2",
  "0xefbe4786384f25e3",
  "0x0fc19dc68b8cd5b5",
  "0x240ca1cc77ac9c65",
  "0x2de92c6f592b0275",
  "0x4a7484aa6ea6e483",
  "0x5cb0a9dcbd41fbd4",
  "0x76f988da831153b5",
  "0x983e5152ee66dfab",
  "0xa831c66d2db43210",
  "0xb00327c898fb213f",
  "0xbf597fc7beef0ee4",
  "0xc6e00bf33da88fc2",
  "0xd5a79147930aa725",
  "0x06ca6351e003826f",
  "0x142929670a0e6e70",
  "0x27b70a8546d22ffc",
  "0x2e1b21385c26c926",
  "0x4d2c6dfc5ac42aed",
  "0x53380d139d95b3df",
  "0x650a73548baf63de",
  "0x766a0abb3c77b2a8",
  "0x81c2c92e47edaee6",
  "0x92722c851482353b",
  "0xa2bfe8a14cf10364",
  "0xa81a664bbc423001",
  "0xc24b8b70d0f89791",
  "0xc76c51a30654be30",
  "0xd192e819d6ef5218",
  "0xd69906245565a910",
  "0xf40e35855771202a",
  "0x106aa07032bbd1b8",
  "0x19a4c116b8d2d0c8",
  "0x1e376c085141ab53",
  "0x2748774cdf8eeb99",
  "0x34b0bcb5e19b48a8",
  "0x391c0cb3c5c95a63",
  "0x4ed8aa4ae3418acb",
  "0x5b9cca4f7763e373",
  "0x682e6ff3d6b2b8a3",
  "0x748f82ee5defb2fc",
  "0x78a5636f43172f60",
  "0x84c87814a1f0ab72",
  "0x8cc702081a6439ec",
  "0x90befffa23631e28",
  "0xa4506cebde82bde9",
  "0xbef9a3f7b2c67915",
  "0xc67178f2e372532b",
  "0xca273eceea26619c",
  "0xd186b8c721c0c207",
  "0xeada7dd6cde0eb1e",
  "0xf57d4f7fee6ed178",
  "0x06f067aa72176fba",
  "0x0a637dc5a2c898a6",
  "0x113f9804bef90dae",
  "0x1b710b35131c471b",
  "0x28db77f523047d84",
  "0x32caab7b40c72493",
  "0x3c9ebe0a15c9bebc",
  "0x431d67c49c100d4c",
  "0x4cc5d4becb3e42b6",
  "0x597f299cfc657e2a",
  "0x5fcb6fab3ad6faec",
  "0x6c44198c4a475817"
].map((n) => BigInt(n))))();
var SHA512_Kh = /* @__PURE__ */ (() => K512[0])();
var SHA512_Kl = /* @__PURE__ */ (() => K512[1])();
var SHA512_W_H = /* @__PURE__ */ new Uint32Array(80);
var SHA512_W_L = /* @__PURE__ */ new Uint32Array(80);
var SHA2_64B = class extends HashMD {
  static {
    __name(this, "SHA2_64B");
  }
  // prettier-ignore
  get() {
    const { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
    return [
      Ah,
      Al,
      Bh,
      Bl,
      Ch,
      Cl,
      Dh,
      Dl,
      Eh,
      El,
      Fh,
      Fl,
      Gh,
      Gl,
      Hh,
      Hl
    ];
  }
  // prettier-ignore
  set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl) {
    this.Ah = Ah | 0;
    this.Al = Al | 0;
    this.Bh = Bh | 0;
    this.Bl = Bl | 0;
    this.Ch = Ch | 0;
    this.Cl = Cl | 0;
    this.Dh = Dh | 0;
    this.Dl = Dl | 0;
    this.Eh = Eh | 0;
    this.El = El | 0;
    this.Fh = Fh | 0;
    this.Fl = Fl | 0;
    this.Gh = Gh | 0;
    this.Gl = Gl | 0;
    this.Hh = Hh | 0;
    this.Hl = Hl | 0;
  }
  _cloneInto(to) {
    (to || (to = new this.constructor())).set(...this.get());
    return this._cloneIntoMeta(to);
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4) {
      SHA512_W_H[i] = view.getUint32(offset);
      SHA512_W_L[i] = view.getUint32(offset += 4);
    }
    for (let i = 16; i < 80; i++) {
      const W15h = SHA512_W_H[i - 15] | 0;
      const W15l = SHA512_W_L[i - 15] | 0;
      const s0h = rotrSH(W15h, W15l, 1) ^ rotrSH(W15h, W15l, 8) ^ shrSH(W15h, W15l, 7);
      const s0l = rotrSL(W15h, W15l, 1) ^ rotrSL(W15h, W15l, 8) ^ shrSL(W15h, W15l, 7);
      const W2h = SHA512_W_H[i - 2] | 0;
      const W2l = SHA512_W_L[i - 2] | 0;
      const s1h = rotrSH(W2h, W2l, 19) ^ rotrBH(W2h, W2l, 61) ^ shrSH(W2h, W2l, 6);
      const s1l = rotrSL(W2h, W2l, 19) ^ rotrBL(W2h, W2l, 61) ^ shrSL(W2h, W2l, 6);
      const SUMl = add4L(s0l, s1l, SHA512_W_L[i - 7], SHA512_W_L[i - 16]);
      const SUMh = add4H(SUMl, s0h, s1h, SHA512_W_H[i - 7], SHA512_W_H[i - 16]);
      SHA512_W_H[i] = SUMh | 0;
      SHA512_W_L[i] = SUMl | 0;
    }
    let { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
    for (let i = 0; i < 80; i++) {
      const sigma1h = rotrSH(Eh, El, 14) ^ rotrSH(Eh, El, 18) ^ rotrBH(Eh, El, 41);
      const sigma1l = rotrSL(Eh, El, 14) ^ rotrSL(Eh, El, 18) ^ rotrBL(Eh, El, 41);
      const CHIh = Eh & Fh ^ ~Eh & Gh;
      const CHIl = El & Fl ^ ~El & Gl;
      const T1ll = add5L(Hl, sigma1l, CHIl, SHA512_Kl[i], SHA512_W_L[i]);
      const T1h = add5H(T1ll, Hh, sigma1h, CHIh, SHA512_Kh[i], SHA512_W_H[i]);
      const T1l = T1ll | 0;
      const sigma0h = rotrSH(Ah, Al, 28) ^ rotrBH(Ah, Al, 34) ^ rotrBH(Ah, Al, 39);
      const sigma0l = rotrSL(Ah, Al, 28) ^ rotrBL(Ah, Al, 34) ^ rotrBL(Ah, Al, 39);
      const MAJh = Ah & Bh ^ Ah & Ch ^ Bh & Ch;
      const MAJl = Al & Bl ^ Al & Cl ^ Bl & Cl;
      Hh = Gh | 0;
      Hl = Gl | 0;
      Gh = Fh | 0;
      Gl = Fl | 0;
      Fh = Eh | 0;
      Fl = El | 0;
      ({ h: Eh, l: El } = add(Dh | 0, Dl | 0, T1h | 0, T1l | 0));
      Dh = Ch | 0;
      Dl = Cl | 0;
      Ch = Bh | 0;
      Cl = Bl | 0;
      Bh = Ah | 0;
      Bl = Al | 0;
      const All = add3L(T1l, sigma0l, MAJl);
      Ah = add3H(All, T1h, sigma0h, MAJh);
      Al = All | 0;
    }
    ({ h: Ah, l: Al } = add(this.Ah | 0, this.Al | 0, Ah | 0, Al | 0));
    ({ h: Bh, l: Bl } = add(this.Bh | 0, this.Bl | 0, Bh | 0, Bl | 0));
    ({ h: Ch, l: Cl } = add(this.Ch | 0, this.Cl | 0, Ch | 0, Cl | 0));
    ({ h: Dh, l: Dl } = add(this.Dh | 0, this.Dl | 0, Dh | 0, Dl | 0));
    ({ h: Eh, l: El } = add(this.Eh | 0, this.El | 0, Eh | 0, El | 0));
    ({ h: Fh, l: Fl } = add(this.Fh | 0, this.Fl | 0, Fh | 0, Fl | 0));
    ({ h: Gh, l: Gl } = add(this.Gh | 0, this.Gl | 0, Gh | 0, Gl | 0));
    ({ h: Hh, l: Hl } = add(this.Hh | 0, this.Hl | 0, Hh | 0, Hl | 0));
    this.set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl);
  }
  roundClean() {
    clean(SHA512_W_H, SHA512_W_L);
  }
  destroy() {
    this.destroyed = true;
    clean(this.buffer);
    this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
  constructor(outputLen, IV) {
    super(128, outputLen, 16, false), // We cannot use array here since array allows indexing by variable
    // which means optimizer/compiler cannot use registers.
    // h -- high 32 bits, l -- low 32 bits
    // Numeric initializers matter: starting the fields as `undefined` changes
    // V8's field representation and slows hashing down (measured on sha256).
    this.Ah = 0, this.Al = 0, this.Bh = 0, this.Bl = 0, this.Ch = 0, this.Cl = 0, this.Dh = 0, this.Dl = 0, this.Eh = 0, this.El = 0, this.Fh = 0, this.Fl = 0, this.Gh = 0, this.Gl = 0, this.Hh = 0, this.Hl = 0;
    this.Ah = IV[0] | 0;
    this.Al = IV[1] | 0;
    this.Bh = IV[2] | 0;
    this.Bl = IV[3] | 0;
    this.Ch = IV[4] | 0;
    this.Cl = IV[5] | 0;
    this.Dh = IV[6] | 0;
    this.Dl = IV[7] | 0;
    this.Eh = IV[8] | 0;
    this.El = IV[9] | 0;
    this.Fh = IV[10] | 0;
    this.Fl = IV[11] | 0;
    this.Gh = IV[12] | 0;
    this.Gl = IV[13] | 0;
    this.Hh = IV[14] | 0;
    this.Hl = IV[15] | 0;
  }
};
var _SHA512 = class extends SHA2_64B {
  static {
    __name(this, "_SHA512");
  }
  constructor() {
    super(64, SHA512_IV);
  }
};
var _SHA384 = class extends SHA2_64B {
  static {
    __name(this, "_SHA384");
  }
  constructor() {
    super(48, SHA384_IV);
  }
};
var sha256 = /* @__PURE__ */ createHasher(() => new _SHA256(), /* @__PURE__ */ oidNist(1));
var sha224 = /* @__PURE__ */ createHasher(() => new _SHA224(), /* @__PURE__ */ oidNist(4));
var sha512 = /* @__PURE__ */ createHasher(() => new _SHA512(), /* @__PURE__ */ oidNist(3));
var sha384 = /* @__PURE__ */ createHasher(() => new _SHA384(), /* @__PURE__ */ oidNist(2));
var _0n = BigInt(0);
var _1n = BigInt(1);
var _2n = BigInt(2);
var _7n = BigInt(7);
var _256n = BigInt(256);
var _0x71n = BigInt(113);
var SHA3_PI = [];
var SHA3_ROTL = [];
var _SHA3_IOTA = [];
for (let round = 0, R = _1n, x = 1, y = 0; round < 24; round++) {
  [x, y] = [
    y,
    (2 * x + 3 * y) % 5
  ];
  SHA3_PI.push(2 * (5 * y + x));
  SHA3_ROTL.push((round + 1) * (round + 2) / 2 % 64);
  let t = _0n;
  for (let j = 0; j < 7; j++) {
    R = (R << _1n ^ (R >> _7n) * _0x71n) % _256n;
    if (R & _2n) t ^= _1n << (_1n << BigInt(j)) - _1n;
  }
  _SHA3_IOTA.push(t);
}
var IOTAS = split(_SHA3_IOTA, true);
var SHA3_IOTA_H = IOTAS[0];
var SHA3_IOTA_L = IOTAS[1];
var rotlSH = /* @__PURE__ */ __name((h, l, s) => h << s | l >>> 32 - s, "rotlSH");
var rotlSL = /* @__PURE__ */ __name((h, l, s) => l << s | h >>> 32 - s, "rotlSL");
var rotlBH = /* @__PURE__ */ __name((h, l, s) => l << s - 32 | h >>> 64 - s, "rotlBH");
var rotlBL = /* @__PURE__ */ __name((h, l, s) => h << s - 32 | l >>> 64 - s, "rotlBL");
var rotlH = /* @__PURE__ */ __name((h, l, s) => s > 32 ? rotlBH(h, l, s) : rotlSH(h, l, s), "rotlH");
var rotlL = /* @__PURE__ */ __name((h, l, s) => s > 32 ? rotlBL(h, l, s) : rotlSL(h, l, s), "rotlL");
var B = new Uint32Array(5 * 2);
function keccakP(s, rounds = 24) {
  if (!(s instanceof Uint32Array)) throw new TypeError('"s" expected Uint32Array(50), got type=' + typeof s);
  if (s.length !== 50) throw new RangeError('"s" expected Uint32Array(50), got length=' + s.length);
  anumber(rounds, "rounds");
  if (rounds < 1 || rounds > 24) throw new Error('"rounds" expected integer 1..24');
  for (let round = 24 - rounds; round < 24; round++) {
    for (let x = 0; x < 10; x++) B[x] = s[x] ^ s[x + 10] ^ s[x + 20] ^ s[x + 30] ^ s[x + 40];
    for (let x = 0; x < 10; x += 2) {
      const idx1 = (x + 8) % 10;
      const idx0 = (x + 2) % 10;
      const B0 = B[idx0];
      const B1 = B[idx0 + 1];
      const Th = rotlH(B0, B1, 1) ^ B[idx1];
      const Tl = rotlL(B0, B1, 1) ^ B[idx1 + 1];
      for (let y = 0; y < 50; y += 10) {
        s[x + y] ^= Th;
        s[x + y + 1] ^= Tl;
      }
    }
    let curH = s[2];
    let curL = s[3];
    for (let t = 0; t < 24; t++) {
      const shift = SHA3_ROTL[t];
      const Th = rotlH(curH, curL, shift);
      const Tl = rotlL(curH, curL, shift);
      const PI = SHA3_PI[t];
      curH = s[PI];
      curL = s[PI + 1];
      s[PI] = Th;
      s[PI + 1] = Tl;
    }
    for (let y = 0; y < 50; y += 10) {
      const b0 = s[y], b1 = s[y + 1], b2 = s[y + 2], b3 = s[y + 3];
      s[y] ^= ~s[y + 2] & s[y + 4];
      s[y + 1] ^= ~s[y + 3] & s[y + 5];
      s[y + 2] ^= ~s[y + 4] & s[y + 6];
      s[y + 3] ^= ~s[y + 5] & s[y + 7];
      s[y + 4] ^= ~s[y + 6] & s[y + 8];
      s[y + 5] ^= ~s[y + 7] & s[y + 9];
      s[y + 6] ^= ~s[y + 8] & b0;
      s[y + 7] ^= ~s[y + 9] & b1;
      s[y + 8] ^= ~b0 & b2;
      s[y + 9] ^= ~b1 & b3;
    }
    s[0] ^= SHA3_IOTA_H[round];
    s[1] ^= SHA3_IOTA_L[round];
  }
  clean(B);
}
__name(keccakP, "keccakP");
var Keccak = class _Keccak {
  static {
    __name(this, "Keccak");
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    swap32IfBE(this.state32);
    keccakP(this.state32, this.rounds);
    swap32IfBE(this.state32);
    this.posOut = 0;
    this.pos = 0;
  }
  update(data) {
    aexists(this);
    abytes(data);
    const { blockLen, state, state32 } = this;
    const len = data.length;
    const canUseU32 = blockLen % 4 === 0 && data.byteOffset % 4 === 0;
    const blockLen32 = blockLen / 4;
    const data32 = canUseU32 && len >= blockLen ? u32(data) : void 0;
    for (let pos = 0; pos < len; ) {
      if (data32 !== void 0 && this.pos === 0 && pos % 4 === 0 && len - pos >= blockLen) {
        for (let i = 0, o = pos / 4; i < blockLen32; i++) state32[i] ^= data32[o + i];
        pos += blockLen;
        this.pos = blockLen;
        this.keccak();
        continue;
      }
      const take = Math.min(blockLen - this.pos, len - pos);
      for (let i = 0; i < take; i++) state[this.pos++] ^= data[pos++];
      if (this.pos === blockLen) this.keccak();
    }
    return this;
  }
  finish() {
    if (this.finished) return;
    this.finished = true;
    const { state, suffix, pos, blockLen } = this;
    state[pos] ^= suffix;
    if ((suffix & 128) !== 0 && pos === blockLen - 1) this.keccak();
    state[blockLen - 1] ^= 128;
    this.keccak();
  }
  writeInto(out) {
    aexists(this, false);
    abytes(out);
    this.finish();
    const bufferOut = this.state;
    const { blockLen } = this;
    for (let pos = 0, len = out.length; pos < len; ) {
      if (this.posOut >= blockLen) this.keccak();
      const take = Math.min(blockLen - this.posOut, len - pos);
      out.set(bufferOut.subarray(this.posOut, this.posOut + take), pos);
      this.posOut += take;
      pos += take;
    }
    return out;
  }
  xofInto(out) {
    if (!this.enableXOF) throw new Error("XOF is not enabled");
    return this.writeInto(out);
  }
  xof(bytes3) {
    anumber(bytes3);
    return this.xofInto(new Uint8Array(bytes3));
  }
  digestInto(out) {
    aoutput(out, this);
    if (this.finished) throw new Error("digest() was already called");
    this.writeInto(out.length === this.outputLen ? out : out.subarray(0, this.outputLen));
    this.destroy();
  }
  digest() {
    const out = new Uint8Array(this.outputLen);
    this.digestInto(out);
    return out;
  }
  destroy() {
    this.destroyed = true;
    clean(this.state);
  }
  _cloneInto(to) {
    const { blockLen, suffix, outputLen, rounds, enableXOF } = this;
    to || (to = new _Keccak(blockLen, suffix, outputLen, enableXOF, rounds));
    to.blockLen = blockLen;
    to.state32.set(this.state32);
    to.pos = this.pos;
    to.posOut = this.posOut;
    to.finished = this.finished;
    to.rounds = rounds;
    to.suffix = suffix;
    to.outputLen = outputLen;
    to.enableXOF = enableXOF;
    to.canXOF = this.canXOF;
    to.destroyed = this.destroyed;
    return to;
  }
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(blockLen, suffix, outputLen, enableXOF = false, rounds = 24) {
    this.pos = 0;
    this.posOut = 0;
    this.finished = false;
    this.destroyed = false;
    this.enableXOF = false;
    anumber(blockLen, "blockLen");
    anumber(suffix, "suffix");
    anumber(rounds, "rounds");
    abool(enableXOF, "enableXOF");
    this.blockLen = blockLen;
    this.suffix = suffix;
    this.outputLen = outputLen;
    this.enableXOF = enableXOF;
    this.canXOF = enableXOF;
    this.rounds = rounds;
    anumber(outputLen, "outputLen");
    if (!(0 < blockLen && blockLen < 200)) throw new Error('"blockLen" must be 1..199');
    this.state = new Uint8Array(200);
    this.state32 = u32(this.state);
  }
};
var genKeccak = /* @__PURE__ */ __name((suffix, blockLen, outputLen, info = {}) => createHasher(() => new Keccak(blockLen, suffix, outputLen), info), "genKeccak");
var sha3_224 = /* @__PURE__ */ genKeccak(6, 144, 28, /* @__PURE__ */ oidNist(7));
var sha3_256 = /* @__PURE__ */ genKeccak(6, 136, 32, /* @__PURE__ */ oidNist(8));
var sha3_384 = /* @__PURE__ */ genKeccak(6, 104, 48, /* @__PURE__ */ oidNist(9));
var sha3_512 = /* @__PURE__ */ genKeccak(6, 72, 64, /* @__PURE__ */ oidNist(10));
var globalScope = (() => {
  if (typeof globalThis === "object") return globalThis;
  else {
    Object.defineProperty(Object.prototype, "__GLOBALTHIS__", {
      get() {
        return this;
      },
      configurable: true
    });
    try {
      if (typeof __GLOBALTHIS__ !== "undefined") return __GLOBALTHIS__;
    } finally {
      delete Object.prototype.__GLOBALTHIS__;
    }
  }
  if (typeof self !== "undefined") return self;
  else if (typeof window !== "undefined") return window;
  else if (typeof global !== "undefined") return global;
  return void 0;
})();
var nobleHashes = {
  SHA1: sha1,
  SHA224: sha224,
  SHA256: sha256,
  SHA384: sha384,
  SHA512: sha512,
  "SHA3-224": sha3_224,
  "SHA3-256": sha3_256,
  "SHA3-384": sha3_384,
  "SHA3-512": sha3_512
};
var canonicalizeAlgorithm = /* @__PURE__ */ __name((algorithm) => {
  switch (true) {
    case /^(?:SHA-?1|SSL3-SHA1)$/i.test(algorithm):
      return "SHA1";
    case /^SHA(?:2?-)?224$/i.test(algorithm):
      return "SHA224";
    case /^SHA(?:2?-)?256$/i.test(algorithm):
      return "SHA256";
    case /^SHA(?:2?-)?384$/i.test(algorithm):
      return "SHA384";
    case /^SHA(?:2?-)?512$/i.test(algorithm):
      return "SHA512";
    case /^SHA3-224$/i.test(algorithm):
      return "SHA3-224";
    case /^SHA3-256$/i.test(algorithm):
      return "SHA3-256";
    case /^SHA3-384$/i.test(algorithm):
      return "SHA3-384";
    case /^SHA3-512$/i.test(algorithm):
      return "SHA3-512";
    default:
      throw new TypeError(`Unknown hash algorithm: ${algorithm}`);
  }
}, "canonicalizeAlgorithm");
var hmacDigest = /* @__PURE__ */ __name((algorithm, key2, message) => {
  if (hmac) {
    const hash2 = nobleHashes[algorithm] ?? nobleHashes[canonicalizeAlgorithm(algorithm)];
    return hmac(hash2, key2, message);
  } else {
    throw new Error("Missing HMAC function");
  }
}, "hmacDigest");
var ALPHABET$1 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
var base32Decode = /* @__PURE__ */ __name((str) => {
  str = str.replace(/ /g, "").toUpperCase();
  let end = str.length;
  while (str[end - 1] === "=") --end;
  if (end < str.length) str = str.substring(0, end);
  const buf = new ArrayBuffer(str.length * 5 / 8 | 0);
  const arr = new Uint8Array(buf);
  let bits = 0;
  let value = 0;
  let index = 0;
  for (let i = 0; i < str.length; i++) {
    const idx = ALPHABET$1.indexOf(str[i]);
    if (idx === -1) throw new TypeError(`Invalid character found: ${str[i]}`);
    value = value << 5 | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      arr[index++] = value >>> bits;
    }
  }
  return arr;
}, "base32Decode");
var base32Encode = /* @__PURE__ */ __name((arr) => {
  let bits = 0;
  let value = 0;
  let str = "";
  for (let i = 0; i < arr.length; i++) {
    value = value << 8 | arr[i];
    bits += 8;
    while (bits >= 5) {
      str += ALPHABET$1[value >>> bits - 5 & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    str += ALPHABET$1[value << 5 - bits & 31];
  }
  return str;
}, "base32Encode");
var ALPHABET = "0123456789ABCDEF";
var hexDecode = /* @__PURE__ */ __name((str) => {
  str = str.replace(/ /g, "").toUpperCase();
  const buf = new ArrayBuffer(str.length / 2);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < str.length; i += 2) {
    const hi = ALPHABET.indexOf(str[i]);
    const lo = ALPHABET.indexOf(str[i + 1]);
    if (hi === -1 || lo === -1) throw new TypeError(`Invalid character found: ${str.substring(i, i + 2)}`);
    arr[i / 2] = hi << 4 | lo;
  }
  return arr;
}, "hexDecode");
var hexEncode = /* @__PURE__ */ __name((arr) => {
  let str = "";
  for (let i = 0; i < arr.length; i++) {
    const hex2 = arr[i].toString(16);
    if (hex2.length === 1) str += "0";
    str += hex2;
  }
  return str.toUpperCase();
}, "hexEncode");
var latin1Decode = /* @__PURE__ */ __name((str) => {
  const buf = new ArrayBuffer(str.length);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) {
    arr[i] = str.charCodeAt(i) & 255;
  }
  return arr;
}, "latin1Decode");
var latin1Encode = /* @__PURE__ */ __name((arr) => {
  let str = "";
  for (let i = 0; i < arr.length; i++) {
    str += String.fromCharCode(arr[i]);
  }
  return str;
}, "latin1Encode");
var ENCODER = globalScope.TextEncoder ? new globalScope.TextEncoder() : null;
var DECODER = globalScope.TextDecoder ? new globalScope.TextDecoder() : null;
var utf8Decode = /* @__PURE__ */ __name((str) => {
  if (!ENCODER) {
    throw new Error("Encoding API not available");
  }
  return ENCODER.encode(str);
}, "utf8Decode");
var utf8Encode = /* @__PURE__ */ __name((arr) => {
  if (!DECODER) {
    throw new Error("Encoding API not available");
  }
  return DECODER.decode(arr);
}, "utf8Encode");
var randomBytes = /* @__PURE__ */ __name((size) => {
  if (globalScope.crypto?.getRandomValues) {
    return globalScope.crypto.getRandomValues(new Uint8Array(size));
  } else {
    throw new Error("Cryptography API not available");
  }
}, "randomBytes");
var Secret = class _Secret {
  static {
    __name(this, "Secret");
  }
  /**
  * Converts a Latin-1 string to a Secret object.
  * @param {string} str Latin-1 string.
  * @returns {Secret} Secret object.
  */
  static fromLatin1(str) {
    return new _Secret({
      buffer: latin1Decode(str).buffer
    });
  }
  /**
  * Converts an UTF-8 string to a Secret object.
  * @param {string} str UTF-8 string.
  * @returns {Secret} Secret object.
  */
  static fromUTF8(str) {
    return new _Secret({
      buffer: utf8Decode(str).buffer
    });
  }
  /**
  * Converts a base32 string to a Secret object.
  * @param {string} str Base32 string.
  * @returns {Secret} Secret object.
  */
  static fromBase32(str) {
    return new _Secret({
      buffer: base32Decode(str).buffer
    });
  }
  /**
  * Converts a hexadecimal string to a Secret object.
  * @param {string} str Hexadecimal string.
  * @returns {Secret} Secret object.
  */
  static fromHex(str) {
    return new _Secret({
      buffer: hexDecode(str).buffer
    });
  }
  /**
  * Secret key buffer.
  * @deprecated For backward compatibility, the "bytes" property should be used instead.
  * @type {ArrayBufferLike}
  */
  get buffer() {
    return this.bytes.buffer;
  }
  /**
  * Latin-1 string representation of secret key.
  * @type {string}
  */
  get latin1() {
    Object.defineProperty(this, "latin1", {
      enumerable: true,
      writable: false,
      configurable: false,
      value: latin1Encode(this.bytes)
    });
    return this.latin1;
  }
  /**
  * UTF-8 string representation of secret key.
  * @type {string}
  */
  get utf8() {
    Object.defineProperty(this, "utf8", {
      enumerable: true,
      writable: false,
      configurable: false,
      value: utf8Encode(this.bytes)
    });
    return this.utf8;
  }
  /**
  * Base32 string representation of secret key.
  * @type {string}
  */
  get base32() {
    Object.defineProperty(this, "base32", {
      enumerable: true,
      writable: false,
      configurable: false,
      value: base32Encode(this.bytes)
    });
    return this.base32;
  }
  /**
  * Hexadecimal string representation of secret key.
  * @type {string}
  */
  get hex() {
    Object.defineProperty(this, "hex", {
      enumerable: true,
      writable: false,
      configurable: false,
      value: hexEncode(this.bytes)
    });
    return this.hex;
  }
  /**
  * Creates a secret key object.
  * @param {Object} [config] Configuration options.
  * @param {ArrayBufferLike} [config.buffer] Secret key buffer.
  * @param {number} [config.size=20] Number of random bytes to generate, ignored if 'buffer' is provided.
  */
  constructor({ buffer, size = 20 } = {}) {
    this.bytes = typeof buffer === "undefined" ? randomBytes(size) : new Uint8Array(buffer);
    Object.defineProperty(this, "bytes", {
      enumerable: true,
      writable: false,
      configurable: false,
      value: this.bytes
    });
  }
};
var timingSafeEqual = /* @__PURE__ */ __name((a, b) => {
  {
    if (a.length !== b.length) {
      throw new TypeError("Input strings must have the same length");
    }
    let i = -1;
    let out = 0;
    while (++i < a.length) {
      out |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return out === 0;
  }
}, "timingSafeEqual");
var HOTP = class _HOTP {
  static {
    __name(this, "HOTP");
  }
  /**
  * Default configuration.
  * @type {{
  *   issuer: string,
  *   label: string,
  *   issuerInLabel: boolean,
  *   algorithm: string,
  *   digits: number,
  *   counter: number
  *   window: number
  * }}
  */
  static get defaults() {
    return {
      issuer: "",
      label: "OTPAuth",
      issuerInLabel: true,
      algorithm: "SHA1",
      digits: 6,
      counter: 0,
      window: 1
    };
  }
  /**
  * Generates an HOTP token.
  * @param {Object} config Configuration options.
  * @param {Secret|string} config.secret Secret key.
  * @param {string} [config.algorithm='SHA1'] HMAC hashing algorithm.
  * @param {number} [config.digits=6] Token length.
  * @param {number} [config.counter=0] Counter value.
  * @param {(algorithm: string, key: Uint8Array, message: Uint8Array) => Uint8Array} [config.hmac] Custom HMAC function.
  * @returns {string} Token.
  */
  static generate({ secret: secret2, algorithm = _HOTP.defaults.algorithm, digits = _HOTP.defaults.digits, counter = _HOTP.defaults.counter, hmac: hmac2 = hmacDigest }) {
    const key2 = typeof secret2 === "string" ? Secret.fromBase32(secret2) : secret2;
    const message = uintDecode(counter);
    const digest = hmac2(algorithm, key2.bytes, message);
    if (!digest?.byteLength || digest.byteLength < 19) {
      throw new TypeError("Return value must be at least 19 bytes");
    }
    const offset = digest[digest.byteLength - 1] & 15;
    const otp = ((digest[offset] & 127) << 24 | (digest[offset + 1] & 255) << 16 | (digest[offset + 2] & 255) << 8 | digest[offset + 3] & 255) % 10 ** digits;
    return otp.toString().padStart(digits, "0");
  }
  /**
  * Generates an HOTP token.
  * @param {Object} [config] Configuration options.
  * @param {number} [config.counter=this.counter++] Counter value.
  * @returns {string} Token.
  */
  generate({ counter = this.counter++ } = {}) {
    return _HOTP.generate({
      secret: this.secret,
      algorithm: this.algorithm,
      digits: this.digits,
      counter,
      hmac: this.hmac
    });
  }
  /**
  * Validates an HOTP token.
  * @param {Object} config Configuration options.
  * @param {string} config.token Token value.
  * @param {Secret|string} config.secret Secret key.
  * @param {string} [config.algorithm='SHA1'] HMAC hashing algorithm.
  * @param {number} [config.digits=6] Token length.
  * @param {number} [config.counter=0] Counter value.
  * @param {number} [config.window=1] Window of counter values to test.
  * @param {number|null} [config.afterCounter] Reject tokens with a counter less than or equal to this value.
  * @param {(algorithm: string, key: Uint8Array, message: Uint8Array) => Uint8Array} [config.hmac] Custom HMAC function.
  * @returns {number|null} Token delta or null if it is not found in the search window, in which case it should be considered invalid.
  */
  static validate({ token, secret: secret2, algorithm, digits = _HOTP.defaults.digits, counter = _HOTP.defaults.counter, window: window2 = _HOTP.defaults.window, afterCounter, hmac: hmac2 = hmacDigest }) {
    if (typeof token !== "string" || token.length !== digits || !/^\d+$/.test(token)) return null;
    let delta = null;
    const check2 = /* @__PURE__ */ __name((i) => {
      if (!(i > (afterCounter ?? -Infinity))) return;
      const generatedToken = _HOTP.generate({
        secret: secret2,
        algorithm,
        digits,
        counter: i,
        hmac: hmac2
      });
      if (timingSafeEqual(token, generatedToken)) {
        delta = i - counter;
      }
    }, "check");
    check2(counter);
    for (let i = 1; i <= window2 && delta === null; ++i) {
      check2(counter - i);
      if (delta !== null) break;
      check2(counter + i);
      if (delta !== null) break;
    }
    return delta;
  }
  /**
  * Validates an HOTP token.
  * @param {Object} config Configuration options.
  * @param {string} config.token Token value.
  * @param {number} [config.counter=this.counter] Counter value.
  * @param {number} [config.window=1] Window of counter values to test.
  * @param {number|null} [config.afterCounter] Reject tokens with a counter less than or equal to this value.
  * @returns {number|null} Token delta or null if it is not found in the search window, in which case it should be considered invalid.
  */
  validate({ token, counter = this.counter, window: window2, afterCounter }) {
    return _HOTP.validate({
      token,
      secret: this.secret,
      algorithm: this.algorithm,
      digits: this.digits,
      counter,
      window: window2,
      afterCounter,
      hmac: this.hmac
    });
  }
  /**
  * Returns a Google Authenticator key URI.
  * @returns {string} URI.
  */
  toString() {
    const e = encodeURIComponent;
    return `otpauth://hotp/${this.issuer.length > 0 ? this.issuerInLabel ? `${e(this.issuer)}:${e(this.label)}?issuer=${e(this.issuer)}&` : `${e(this.label)}?issuer=${e(this.issuer)}&` : `${e(this.label)}?`}secret=${e(this.secret.base32)}&algorithm=${e(this.algorithm)}&digits=${e(this.digits)}&counter=${e(this.counter)}`;
  }
  /**
  * Creates an HOTP object.
  * @param {Object} [config] Configuration options.
  * @param {string} [config.issuer=''] Account provider.
  * @param {string} [config.label='OTPAuth'] Account label.
  * @param {boolean} [config.issuerInLabel=true] Include issuer prefix in label.
  * @param {Secret|string} [config.secret=Secret] Secret key.
  * @param {string} [config.algorithm='SHA1'] HMAC hashing algorithm.
  * @param {number} [config.digits=6] Token length.
  * @param {number} [config.counter=0] Initial counter value.
  * @param {(algorithm: string, key: Uint8Array, message: Uint8Array) => Uint8Array} [config.hmac] Custom HMAC function.
  */
  constructor({ issuer = _HOTP.defaults.issuer, label = _HOTP.defaults.label, issuerInLabel = _HOTP.defaults.issuerInLabel, secret: secret2 = new Secret(), algorithm = _HOTP.defaults.algorithm, digits = _HOTP.defaults.digits, counter = _HOTP.defaults.counter, hmac: hmac2 } = {}) {
    this.issuer = issuer;
    this.label = label;
    this.issuerInLabel = issuerInLabel;
    this.secret = typeof secret2 === "string" ? Secret.fromBase32(secret2) : secret2;
    this.algorithm = hmac2 ? algorithm : canonicalizeAlgorithm(algorithm);
    this.digits = digits;
    this.counter = counter;
    this.hmac = hmac2;
  }
};
var TOTP = class _TOTP {
  static {
    __name(this, "TOTP");
  }
  /**
  * Default configuration.
  * @type {{
  *   issuer: string,
  *   label: string,
  *   issuerInLabel: boolean,
  *   algorithm: string,
  *   digits: number,
  *   period: number
  *   window: number
  * }}
  */
  static get defaults() {
    return {
      issuer: "",
      label: "OTPAuth",
      issuerInLabel: true,
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      window: 1
    };
  }
  /**
  * Calculates the counter. i.e. the number of periods since timestamp 0.
  * @param {Object} [config] Configuration options.
  * @param {number} [config.period=30] Token time-step duration.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @returns {number} Counter.
  */
  static counter({ period = _TOTP.defaults.period, timestamp = Date.now() } = {}) {
    return Math.floor(timestamp / 1e3 / period);
  }
  /**
  * Calculates the counter. i.e. the number of periods since timestamp 0.
  * @param {Object} [config] Configuration options.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @returns {number} Counter.
  */
  counter({ timestamp = Date.now() } = {}) {
    return _TOTP.counter({
      period: this.period,
      timestamp
    });
  }
  /**
  * Calculates the remaining time in milliseconds until the next token is generated.
  * @param {Object} [config] Configuration options.
  * @param {number} [config.period=30] Token time-step duration.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @returns {number} counter.
  */
  static remaining({ period = _TOTP.defaults.period, timestamp = Date.now() } = {}) {
    return period * 1e3 - timestamp % (period * 1e3);
  }
  /**
  * Calculates the remaining time in milliseconds until the next token is generated.
  * @param {Object} [config] Configuration options.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @returns {number} counter.
  */
  remaining({ timestamp = Date.now() } = {}) {
    return _TOTP.remaining({
      period: this.period,
      timestamp
    });
  }
  /**
  * Generates a TOTP token.
  * @param {Object} config Configuration options.
  * @param {Secret|string} config.secret Secret key.
  * @param {string} [config.algorithm='SHA1'] HMAC hashing algorithm.
  * @param {number} [config.digits=6] Token length.
  * @param {number} [config.period=30] Token time-step duration.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @param {(algorithm: string, key: Uint8Array, message: Uint8Array) => Uint8Array} [config.hmac] Custom HMAC function.
  * @returns {string} Token.
  */
  static generate({ secret: secret2, algorithm, digits, period = _TOTP.defaults.period, timestamp = Date.now(), hmac: hmac2 }) {
    return HOTP.generate({
      secret: secret2,
      algorithm,
      digits,
      counter: _TOTP.counter({
        period,
        timestamp
      }),
      hmac: hmac2
    });
  }
  /**
  * Generates a TOTP token.
  * @param {Object} [config] Configuration options.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @returns {string} Token.
  */
  generate({ timestamp = Date.now() } = {}) {
    return _TOTP.generate({
      secret: this.secret,
      algorithm: this.algorithm,
      digits: this.digits,
      period: this.period,
      timestamp,
      hmac: this.hmac
    });
  }
  /**
  * Validates a TOTP token.
  * @param {Object} config Configuration options.
  * @param {string} config.token Token value.
  * @param {Secret|string} config.secret Secret key.
  * @param {string} [config.algorithm='SHA1'] HMAC hashing algorithm.
  * @param {number} [config.digits=6] Token length.
  * @param {number} [config.period=30] Token time-step duration.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @param {number} [config.window=1] Window of counter values to test.
  * @param {number|null} [config.afterCounter] Reject tokens with a counter less than or equal to this value.
  * @param {(algorithm: string, key: Uint8Array, message: Uint8Array) => Uint8Array} [config.hmac] Custom HMAC function.
  * @returns {number|null} Token delta or null if it is not found in the search window, in which case it should be considered invalid.
  */
  static validate({ token, secret: secret2, algorithm, digits, period = _TOTP.defaults.period, timestamp = Date.now(), window: window2, afterCounter, hmac: hmac2 }) {
    return HOTP.validate({
      token,
      secret: secret2,
      algorithm,
      digits,
      counter: _TOTP.counter({
        period,
        timestamp
      }),
      window: window2,
      afterCounter,
      hmac: hmac2
    });
  }
  /**
  * Validates a TOTP token.
  * @param {Object} config Configuration options.
  * @param {string} config.token Token value.
  * @param {number} [config.timestamp=Date.now] Timestamp value in milliseconds.
  * @param {number} [config.window=1] Window of counter values to test.
  * @param {number|null} [config.afterCounter] Reject tokens with a counter less than or equal to this value.
  * @returns {number|null} Token delta or null if it is not found in the search window, in which case it should be considered invalid.
  */
  validate({ token, timestamp, window: window2, afterCounter }) {
    return _TOTP.validate({
      token,
      secret: this.secret,
      algorithm: this.algorithm,
      digits: this.digits,
      period: this.period,
      timestamp,
      window: window2,
      afterCounter,
      hmac: this.hmac
    });
  }
  /**
  * Returns a Google Authenticator key URI.
  * @returns {string} URI.
  */
  toString() {
    const e = encodeURIComponent;
    return `otpauth://totp/${this.issuer.length > 0 ? this.issuerInLabel ? `${e(this.issuer)}:${e(this.label)}?issuer=${e(this.issuer)}&` : `${e(this.label)}?issuer=${e(this.issuer)}&` : `${e(this.label)}?`}secret=${e(this.secret.base32)}&algorithm=${e(this.algorithm)}&digits=${e(this.digits)}&period=${e(this.period)}`;
  }
  /**
  * Creates a TOTP object.
  * @param {Object} [config] Configuration options.
  * @param {string} [config.issuer=''] Account provider.
  * @param {string} [config.label='OTPAuth'] Account label.
  * @param {boolean} [config.issuerInLabel=true] Include issuer prefix in label.
  * @param {Secret|string} [config.secret=Secret] Secret key.
  * @param {string} [config.algorithm='SHA1'] HMAC hashing algorithm.
  * @param {number} [config.digits=6] Token length.
  * @param {number} [config.period=30] Token time-step duration.
  * @param {(algorithm: string, key: Uint8Array, message: Uint8Array) => Uint8Array} [config.hmac] Custom HMAC function.
  */
  constructor({ issuer = _TOTP.defaults.issuer, label = _TOTP.defaults.label, issuerInLabel = _TOTP.defaults.issuerInLabel, secret: secret2 = new Secret(), algorithm = _TOTP.defaults.algorithm, digits = _TOTP.defaults.digits, period = _TOTP.defaults.period, hmac: hmac2 } = {}) {
    this.issuer = issuer;
    this.label = label;
    this.issuerInLabel = issuerInLabel;
    this.secret = typeof secret2 === "string" ? Secret.fromBase32(secret2) : secret2;
    this.algorithm = hmac2 ? algorithm : canonicalizeAlgorithm(algorithm);
    this.digits = digits;
    this.period = period;
    this.hmac = hmac2;
  }
};

// ../auth.js
var enc = new TextEncoder();
var bytes2 = /* @__PURE__ */ __name((x) => enc.encode(x), "bytes");
var rand = /* @__PURE__ */ __name((n = 32) => hex(crypto.getRandomValues(new Uint8Array(n))), "rand");
var bin = /* @__PURE__ */ __name((s) => Uint8Array.from(s.match(/../g), (v) => parseInt(v, 16)), "bin");
var idle = 10 * 6e4;
var lifetime = 30 * 6e4;
var unavailable = "\u0421\u0435\u0440\u0432\u0438\u0441 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044E \u0438 \u043B\u0438\u043C\u0438\u0442\u044B Free.";
var denied = "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0432\u0445\u043E\u0434\u0430 \u0438 \u0432\u0440\u0435\u043C\u044F \u043D\u0430 \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435.";
var actor = "owner";
var log = /* @__PURE__ */ __name((e, op, text, ok = true) => audit(e, ok ? actor : "guest", op, "owner", text, "", ok ? "ok" : "error"), "log");
var cookie = /* @__PURE__ */ __name((s, t) => ({ "Set-Cookie": "__Host-kgrv33=" + s + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + t }), "cookie");
var sidOf = /* @__PURE__ */ __name(async (req) => hash(req.headers.get("cookie")?.match(/(?:^|; *)__Host-kgrv33=([0-9a-f]{64})(?:;|$)/)?.[1] || ""), "sidOf");
var validKey = /* @__PURE__ */ __name((s) => typeof s === "string" && s.length >= 32 && s.length <= 256 && new Set(s).size >= 10, "validKey");
async function key(e, purpose) {
  check(validKey(e.OWNER_KEY) && e.OWNER_KEY !== e.SETUP_KEY && e.OWNER_KEY !== e.PROMO_SECRET, unavailable, 503);
  const input = await crypto.subtle.importKey("raw", bytes2(e.OWNER_KEY), "HKDF", false, ["deriveKey"]);
  const aes = purpose === "totp";
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: bytes2("kgrv-control/v1"), info: bytes2(purpose) },
    input,
    aes ? { name: "AES-GCM", length: 256 } : { name: "HMAC", hash: "SHA-256", length: 256 },
    false,
    aes ? ["encrypt", "decrypt"] : ["sign", "verify"]
  );
}
__name(key, "key");
var tag = /* @__PURE__ */ __name(async (e, purpose, value) => hex(await crypto.subtle.sign("HMAC", await key(e, purpose), bytes2(value))), "tag");
var matches = /* @__PURE__ */ __name(async (e, purpose, value, digest) => crypto.subtle.verify("HMAC", await key(e, purpose), bin(digest), bytes2(value)), "matches");
async function setupAllowed(e, value) {
  if (!validKey(e.SETUP_KEY) || e.SETUP_KEY === e.PROMO_SECRET || typeof value !== "string") return false;
  return matches(e, "setup", value, await tag(e, "setup", e.SETUP_KEY));
}
__name(setupAllowed, "setupAllowed");
async function seal(e, seed) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return hex(iv) + hex(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(e, "totp"), bytes2(seed)));
}
__name(seal, "seal");
async function open(e, box) {
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bin(box.slice(0, 24)) }, await key(e, "totp"), bin(box.slice(24))));
}
__name(open, "open");
var isProof = /* @__PURE__ */ __name((p) => typeof p === "string" && /^[a-f0-9]{64}$/.test(p), "isProof");
function material(salt, proof) {
  check(isProof(proof) && isProof(salt), "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043F\u0430\u0440\u043E\u043B\u044C");
  return salt + ":" + proof;
}
__name(material, "material");
var identity = /* @__PURE__ */ __name((e) => one(e, "SELECT * FROM cc_identity WHERE id=1"), "identity");
var purge = /* @__PURE__ */ __name((e) => ["cc_owner", "cc_session_auth", "cc_preview", "cc_factor"].map((t) => sql(e, "DELETE FROM " + t)), "purge");
var guard = /* @__PURE__ */ __name((e, q, ...args) => sql(e, "INSERT INTO cc_guard VALUES(?,EXISTS(" + q + "))", id(), ...args), "guard");
async function atomic(e, rows) {
  try {
    await e.DB.batch([...rows, sql(e, "DELETE FROM cc_guard")]);
  } catch (err) {
    if (/constraint|unique/i.test(err.message)) check(false, "\u0414\u0430\u043D\u043D\u044B\u0435 \u0443\u0436\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u044B \u0438\u043B\u0438 \u043A\u043E\u0434 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D. \u0412\u043E\u0439\u0434\u0438\u0442\u0435 \u0437\u0430\u043D\u043E\u0432\u043E.", 409);
    throw err;
  }
}
__name(atomic, "atomic");
async function throttle(req, e, area) {
  const now = Date.now(), end = (Math.floor(now / 6e5) + 1) * 6e5;
  const ip = await hash(req.headers.get("cf-connecting-ip") || "local");
  const rows = await e.DB.batch([ip, "global"].map((k) => sql(
    e,
    "INSERT INTO cc_throttle VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<41 RETURNING hits",
    area + ":" + k + ":" + end,
    end
  )));
  if ((rows[0].results[0]?.hits ?? 42) > 10 || (rows[1].results[0]?.hits ?? 42) > 40) {
    if (rows[0].results[0]?.hits === 11 || rows[1].results[0]?.hits === 41) await log(e, "throttle", "\u041F\u0430\u0443\u0437\u0430 \u0432\u0445\u043E\u0434\u0430", false).run();
    check(false, "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 10 \u043C\u0438\u043D\u0443\u0442.", 429);
  }
}
__name(throttle, "throttle");
async function options(e) {
  const user = await one(e, "SELECT salt FROM cc_identity WHERE id=1");
  return { setup: !user, salt: user?.salt || rand() };
}
__name(options, "options");
async function challenge(e, generation, pending = null) {
  const token = rand(), ttl = pending ? 600 : 180;
  await run(e, "INSERT INTO cc_factor VALUES(?,?,?,?)", await hash(token), generation, Date.now() + ttl * 1e3, pending && JSON.stringify(pending));
  return { headers: cookie(token, ttl), data: { step: pending ? "enroll" : "verify" } };
}
__name(challenge, "challenge");
async function enroll(e, generation, props) {
  const secret2 = new Secret({ size: 20 });
  const pending = { ...props, seed: await seal(e, secret2.base32) };
  const out = await challenge(e, generation, pending);
  out.data.secret = secret2.base32;
  return out;
}
__name(enroll, "enroll");
function totp(seed, code) {
  check(typeof code === "string" && /^\d{6}$/.test(code), denied, 401);
  const time = Date.now();
  const delta = new TOTP({ algorithm: "SHA1", digits: 6, period: 30, secret: Secret.fromBase32(seed) }).validate({ token: code, window: 1, timestamp: time });
  check(delta !== null, denied, 401);
  return Math.floor(time / 3e4) + delta;
}
__name(totp, "totp");
async function factor(e, b, sid) {
  const c = await one(e, "SELECT * FROM cc_factor WHERE digest=? AND until>?", sid, Date.now());
  check(c, "\u0412\u0440\u0435\u043C\u044F \u0432\u0445\u043E\u0434\u0430 \u0432\u044B\u0448\u043B\u043E. \u041D\u0430\u0447\u043D\u0438\u0442\u0435 \u0437\u0430\u043D\u043E\u0432\u043E.", 401);
  const u = await identity(e);
  check((u?.generation || 0) === c.generation, denied, 401);
  const pending = c.pending && JSON.parse(c.pending);
  if (!pending && b.recovery) {
    check(typeof b.recovery === "string" && /^[a-f0-9]{32}$/.test(b.recovery), denied, 401);
    const recovery = await tag(e, "recovery", b.recovery);
    check(await one(e, "SELECT 1 FROM cc_recovery WHERE digest=?", recovery), denied, 401);
    await atomic(e, [
      guard(e, "SELECT 1 FROM cc_factor JOIN cc_identity ON cc_identity.generation=cc_factor.generation WHERE digest=? AND until>?", sid, Date.now()),
      guard(e, "SELECT 1 FROM cc_recovery WHERE digest=?", recovery),
      sql(e, "DELETE FROM cc_recovery WHERE digest=?", recovery),
      ...purge(e),
      sql(e, "UPDATE cc_identity SET generation=generation+1"),
      log(e, "recover", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u044B\u0439 \u043A\u043E\u0434")
    ]);
    return enroll(e, u.generation + 1, {});
  }
  const step = totp(await open(e, pending?.seed || u.seed), b.code);
  if (!pending) check(step > u.step, "\u042D\u0442\u043E\u0442 \u043A\u043E\u0434 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D. \u0414\u043E\u0436\u0434\u0438\u0442\u0435\u0441\u044C \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u043A\u043E\u0434\u0430.", 401);
  const rows = [guard(e, "SELECT 1 FROM cc_factor WHERE digest=? AND until>?", sid, Date.now())];
  let codes, generation = c.generation;
  if (pending) {
    generation++;
    if (u) {
      guardGeneration(e, rows, c.generation);
      rows.push(sql(e, "UPDATE cc_identity SET seed=?,step=?,generation=?", pending.seed, step, generation));
    } else {
      check(validKey(e.SETUP_KEY) && await matches(e, "setup", e.SETUP_KEY, pending.binding), denied, 401);
      rows.push(sql(e, "INSERT INTO cc_identity VALUES(1,?,?,?,?,?,1)", pending.login, pending.salt, pending.verifier, pending.seed, step));
    }
    codes = Array.from({ length: 8 }, () => rand(16));
    const hashes = await Promise.all(codes.map((v) => tag(e, "recovery", v)));
    rows.push(...purge(e), sql(e, "DELETE FROM cc_recovery"), ...hashes.map((h) => sql(e, "INSERT INTO cc_recovery VALUES(?)", h)), log(e, "enroll", u ? "\u0417\u0430\u043C\u0435\u043D\u0451\u043D \u0432\u0442\u043E\u0440\u043E\u0439 \u0444\u0430\u043A\u0442\u043E\u0440" : "\u0421\u043E\u0437\u0434\u0430\u043D \u0432\u043B\u0430\u0434\u0435\u043B\u0435\u0446"));
  } else {
    rows.push(
      guard(e, "SELECT 1 FROM cc_identity WHERE generation=? AND step<?", generation, step),
      sql(e, "UPDATE cc_identity SET step=?", step),
      sql(e, "DELETE FROM cc_factor WHERE digest=?", sid)
    );
  }
  const token = rand(), session2 = await hash(token), now = Date.now();
  await atomic(e, [
    ...rows,
    sql(e, "INSERT INTO cc_owner VALUES(?,?,?)", session2, actor, now + idle),
    sql(e, "INSERT INTO cc_session_auth VALUES(?,?,?)", session2, generation, now + lifetime),
    log(e, "login", "\u0412\u0445\u043E\u0434 \u0441 TOTP")
  ]);
  return { headers: cookie(token, lifetime / 1e3), data: { step: "done", codes } };
}
__name(factor, "factor");
function guardGeneration(e, rows, g) {
  rows.push(guard(e, "SELECT 1 FROM cc_identity WHERE generation=?", g));
}
__name(guardGeneration, "guardGeneration");
async function login(req, e, path, b, sid) {
  await throttle(req, e, path);
  try {
    if (path === "factor") return await factor(e, b, sid);
    const u = await identity(e);
    if (path === "setup") {
      check(!u && await setupAllowed(e, b.key), denied, 401);
      check(typeof b.login === "string" && /^[\p{L}\p{N}_.@-]{3,80}$/u.test(b.login), "\u041B\u043E\u0433\u0438\u043D \u043E\u0442 3 \u0434\u043E 80 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
      const verifier = await tag(e, "password", material(b.salt, b.proof));
      await log(e, "setup", "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D \u043A\u043B\u044E\u0447 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438").run();
      return await enroll(e, 0, { login: b.login, salt: b.salt, verifier, binding: await tag(e, "setup", b.key) });
    }
    const ok = await matches(e, "password", material(u?.salt || rand(), b.proof), u?.verifier || rand());
    check(ok && u && u.login === b.login, denied, 401);
    await log(e, "password", "\u041F\u0435\u0440\u0432\u044B\u0439 \u044D\u0442\u0430\u043F \u0432\u0445\u043E\u0434\u0430").run();
    return await challenge(e, u.generation);
  } catch (err) {
    await log(e, "failed", "\u041E\u0442\u043A\u0430\u0437 \xB7 " + path, false).run();
    throw err;
  }
}
__name(login, "login");
async function session(e, sid) {
  const now = Date.now();
  const u = await one(e, `SELECT a.sid,a.actor,a.until,s.deadline,s.generation,i.salt FROM cc_owner a
  JOIN cc_session_auth s ON s.sid=a.sid JOIN cc_identity i ON s.generation=i.generation
  WHERE a.sid=? AND a.until>? AND s.deadline>?`, sid, now, now);
  check(u, "\u0412\u043E\u0439\u0434\u0438\u0442\u0435 \u0437\u0430\u043D\u043E\u0432\u043E", 401);
  if (u.until < now + idle - 3e4) {
    u.until = Math.min(now + idle, u.deadline);
    await run(e, "UPDATE cc_owner SET until=max(until,?) WHERE sid=? AND until>?", u.until, sid, now);
  }
  return u;
}
__name(session, "session");
async function reauth(req, e, u, proof) {
  const cutoff = (Math.floor(Date.now() / 6e5) + 1) * 6e5;
  check(!await one(e, "SELECT 1 FROM cc_throttle WHERE bucket=? AND hits>=10", "reauth:global:" + cutoff), "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 10 \u043C\u0438\u043D\u0443\u0442.", 429);
  const user = await identity(e);
  if (!isProof(proof) || user?.generation !== u.generation || !await matches(e, "password", material(u.salt, proof), user.verifier)) {
    await throttle(req, e, "reauth");
    await log(e, "denied", "\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u0430\u044F \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u043D\u0435 \u043F\u0440\u043E\u0439\u0434\u0435\u043D\u0430", false).run();
    check(false, "\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u043E \u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u043F\u0430\u0440\u043E\u043B\u044C.", 422);
  }
}
__name(reauth, "reauth");
async function security(req, e, u, path, b) {
  const sid = u.sid;
  if (path === "logout") {
    await e.DB.batch([
      sql(e, "DELETE FROM cc_owner WHERE sid=?", sid),
      sql(e, "DELETE FROM cc_session_auth WHERE sid=?", sid),
      sql(e, "DELETE FROM cc_preview WHERE sid=?", sid),
      log(e, "logout", "\u0412\u044B\u0445\u043E\u0434")
    ]);
  } else {
    await reauth(req, e, u, b.proof);
    const rows = [guard(e, "SELECT 1 FROM cc_owner WHERE sid=? AND until>?", sid, Date.now())];
    guardGeneration(e, rows, u.generation);
    if (path === "password") {
      check(isProof(b.salt) && b.salt !== u.salt, "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u043D\u043E\u0432\u0430\u044F \u0441\u043E\u043B\u044C");
      rows.push(sql(e, "UPDATE cc_identity SET salt=?,verifier=?", b.salt, await tag(e, "password", material(b.salt, b.next))));
    }
    await atomic(e, [
      ...rows,
      ...purge(e),
      sql(e, "UPDATE cc_identity SET generation=generation+1"),
      log(e, path, path === "password" ? "\u041F\u0430\u0440\u043E\u043B\u044C \u0438\u0437\u043C\u0435\u043D\u0451\u043D, \u0432\u0441\u0435 \u0441\u0435\u0430\u043D\u0441\u044B \u0437\u0430\u043A\u0440\u044B\u0442\u044B" : "\u0412\u0441\u0435 \u0441\u0435\u0430\u043D\u0441\u044B \u0437\u0430\u043A\u0440\u044B\u0442\u044B")
    ]);
  }
  return { headers: cookie("", 0), data: { ok: true } };
}
__name(security, "security");

// ../owner.js
var headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Permissions-Policy": "camera=(), microphone=(), geolocation=()", "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'" };
var json = /* @__PURE__ */ __name((obj, status = 200, h = {}) => Response.json(obj, { status, headers: { ...headers, ...h } }), "json");
var answer = /* @__PURE__ */ __name(({ data, headers: headers2 }) => json(data, 200, headers2), "answer");
async function serve(req, e) {
  const url = new URL(req.url), path = url.pathname.slice(5), post = req.method === "POST";
  check(post || req.method === "GET", "\u041D\u0435\u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u044B\u0439 \u043C\u0435\u0442\u043E\u0434", 405);
  const sid = await sidOf(req);
  if (!url.pathname.startsWith("/api/")) {
    let file = url.pathname;
    check(!post && /^\/(?:index.html|app.js|charts.js|design.css|manifest.webmanifest|sw.js|icon(?:192|512).png|latin.woff2|cyrillic.woff2|login.js|login.css|password.js|qr.js)?$/.test(file), "\u041D\u0435\u0442 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B", 404);
    if (file === "/" || file === "/index.html") {
      file = "/index.html";
      if (!req.headers.get("cookie")?.includes("__Host-kgrv33=")) file = "/login.html";
      else try {
        await session(e, sid);
      } catch (err) {
        if (err.status !== 401) throw err;
        file = "/login.html";
      }
    } else if (["/app.js", "/charts.js", "/design.css"].includes(file)) await session(e, sid);
    const asset = await e.ASSETS.fetch(new Request(url.origin + file));
    const r = new Response(asset.body, asset);
    for (const [k, v] of Object.entries(headers)) r.headers.set(k, v);
    return r;
  }
  check(!req.headers.has("origin") || req.headers.get("origin") === url.origin, "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u043D\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D", 403);
  if (post) check(req.headers.get("origin") === url.origin && req.headers.get("X-Control") === "1", "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A", 403);
  if (path === "options" && !post) return json(await options(e));
  if (post && ["setup", "login", "factor"].includes(path)) return answer(await login(req, e, path, await body(req), sid));
  const owner = await session(e, sid);
  let result;
  if (post && path === "session") result = json({ until: owner.deadline, salt: owner.salt, test: e.STAGE === "test" });
  else if (post && ["logout", "password", "revoke"].includes(path)) return answer(await security(req, e, owner, path, await body(req)));
  else if (post) {
    check(path === "command", "\u041D\u0435\u0442 \u043C\u0430\u0440\u0448\u0440\u0443\u0442\u0430", 404);
    const b = await body(req);
    if (b.ticket) await reauth(req, e, owner, b.proof);
    try {
      result = json(await execute(e, owner, b));
    } catch (err) {
      await audit(e, owner.actor, "deny", "command", "\u0417\u0430\u043F\u0440\u043E\u0441 \u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D", "", "error").run();
      throw err;
    }
  } else result = json(await read(e, path, url.searchParams));
  result.headers.set("X-Session-Left", String(Math.max(0, owner.until - Date.now())));
  return result;
}
__name(serve, "serve");
function problem(err) {
  const known = Number.isInteger(err.status) && err.status >= 400 && err.status < 500;
  return json({ error: known ? err.message : "\u0421\u0435\u0440\u0432\u0438\u0441 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044E \u0438 \u043B\u0438\u043C\u0438\u0442\u044B Free." }, known ? err.status : 503);
}
__name(problem, "problem");
var owner_default = {
  async fetch(req, e) {
    try {
      if (e.ADMIN_RATE) check((await e.ADMIN_RATE.limit({ key: req.headers.get("cf-connecting-ip") || "unknown" })).success, "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u0437\u0436\u0435", 429);
      return await serve(req, e);
    } catch (err) {
      return problem(err);
    }
  },
  async scheduled(event, e) {
    const now = Date.now();
    for (const [table, column, age] of [["cc_owner", "until", 0], ["cc_session_auth", "deadline", 0], ["cc_factor", "until", 0], ["cc_throttle", "until", 0], ["cc_preview", "at", 12e4], ["cc_claim", "until", 0], ["cc_issue", "last", 90 * day], ["cc_audit", "at", 365 * day]]) {
      await run(e, "DELETE FROM " + table + " WHERE rowid IN (SELECT rowid FROM " + table + " WHERE " + column + "<? LIMIT 2000)", now - age);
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

// ../live-owner.js
var live_owner_default = {
  async fetch(req, e) {
    try {
      const url = new URL(req.url);
      if (url.hostname !== "kgrv-control.kagirovvv768.workers.dev" || url.protocol !== "https:") return new Response(null, { status: 404 });
      check(e.STAGE === "production" && e.ADMIN_RATE && e.SIGNER && e.OWNER_KEY?.length >= 32, "\u041D\u0435\u0442 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438", 503);
      check((await e.ADMIN_RATE.limit({ key: req.headers.get("cf-connecting-ip") || "unknown" })).success, "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u0437\u0436\u0435", 429);
      const id2 = await instance(e);
      return await serve(req, {
        DB: e.DB,
        STAGE: "production",
        ASSETS: e.ASSETS,
        OWNER_KEY: e.OWNER_KEY,
        SETUP_KEY: e.SETUP_KEY,
        promoDigest: /* @__PURE__ */ __name((code) => e.SIGNER.digest(id2, code), "promoDigest")
      });
    } catch (err) {
      return problem(err);
    }
  },
  async scheduled(event, e) {
    if (e.STAGE !== "production") return;
    await instance(e);
    return owner_default.scheduled(event, e);
  }
};
export {
  live_owner_default as default
};
/*! Bundled license information:

otpauth/dist/otpauth.esm.js:
  (*! otpauth 9.6.0 | (c) Héctor Molinero Fernández | MIT | https://github.com/hectorm/otpauth *)
  (*! noble-hashes 2.4.0 | (c) Paul Miller | MIT | https://github.com/paulmillr/noble-hashes *)
*/
