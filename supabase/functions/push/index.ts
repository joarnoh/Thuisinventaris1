// Meldingen (Web Push) voor Thuisinventaris. Uitleg over het aanzetten: INSTELLEN.md.
// Volgt RFC 8291 (versleuteling) en RFC 8292 (VAPID). Alleen de browser van de ontvanger kan de inhoud lezen;
// de meldingsdienst van Google, Apple, Mozilla of Microsoft ziet versleutelde gegevens.

const SITE = "https://joarnoh.github.io/Thuisinventaris1/";
const HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com))$/;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
type Sub = { id: string; endpoint: string; p256dh: string; auth: string; lang: string };
type Bytes = Uint8Array<ArrayBuffer>;

const TEXT: Record<string, Record<string, string>> = {
  nl: { member: "Familielid", title: "Herinnering", expires: "vervalt binnenkort", expired: "is over de datum", warranty: "garantie loopt bijna af", loan: "is al een maand uitgeleend", more: "en nog", test: "Meldingen werken op dit apparaat." },
  en: { member: "Family member", title: "Reminder", expires: "expires soon", expired: "has expired", warranty: "warranty is about to end", loan: "has been on loan for a month", more: "and more:", test: "Notifications work on this device." },
  de: { member: "Familienmitglied", title: "Erinnerung", expires: "läuft bald ab", expired: "ist abgelaufen", warranty: "Garantie endet bald", loan: "ist seit einem Monat verliehen", more: "und weitere:", test: "Mitteilungen funktionieren auf diesem Gerät." },
  fr: { member: "Membre de la famille", title: "Rappel", expires: "expire bientôt", expired: "est périmé", warranty: "la garantie se termine bientôt", loan: "est prêté depuis un mois", more: "et encore :", test: "Les notifications fonctionnent sur cet appareil." },
  zh: { member: "家庭成员", title: "提醒", expires: "即将到期", expired: "已到期", warranty: "保修即将到期", loan: "已借出一个月", more: "另外还有", test: "此设备可以接收通知。" },
};
const words = (lang: string) => TEXT[lang] || TEXT.nl;

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const utf8 = (s: string) => new TextEncoder().encode(s) as Bytes;
const b64 = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)) as Bytes;
const join = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out as Bytes;
};

// ===== Database, met de rechten van de server =====
function serviceKey() {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try { return String(Object.values(JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"))[0] || ""); } catch { return ""; }
}
function db(path: string, init: RequestInit = {}) {
  const key = serviceKey();
  return fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/" + path, {
    ...init,
    headers: {
      apikey: key, "Content-Type": "application/json", ...(init.headers || {}),
      // Een nieuwe sb_secret-sleutel is geen JWT en hoort niet in Authorization.
      ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
    },
  });
}
async function rpc(name: string, args: unknown) {
  const r = await db("rpc/" + name, { method: "POST", body: JSON.stringify(args) });
  if (!r.ok) throw new Error(name + " " + r.status);
  return await r.json();
}
async function userId(req: Request) {
  const token = req.headers.get("Authorization") || "";
  if (!token) return "";
  const r = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", { headers: { Authorization: token, apikey: serviceKey() } });
  return r.ok ? String((await r.json()).id || "") : "";
}

// ===== Sleutels: één keer gemaakt en bewaard in een tabel die alleen de server mag lezen =====
type Keys = { public_key: string; private_key: JsonWebKey };
async function keys(): Promise<Keys | null> {
  const read = async () => {
    const r = await db("push_keys?select=public_key,private_key");
    return r.ok ? await r.json() as Keys[] : null;
  };
  const found = await read();
  if (!found) return null;
  if (found.length) return found[0];
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  await db("push_keys", {
    method: "POST", headers: { Prefer: "resolution=ignore-duplicates" },
    body: JSON.stringify({ public_key: b64(await crypto.subtle.exportKey("raw", pair.publicKey)), private_key: await crypto.subtle.exportKey("jwk", pair.privateKey) }),
  });
  // Opnieuw lezen: twee verzoeken tegelijk moeten dezelfde sleutel krijgen.
  return (await read())?.[0] || null;
}

export async function vapid(endpoint: string, k: Keys) {
  const key = await crypto.subtle.importKey("jwk", k.private_key, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const part = (o: unknown) => b64(utf8(JSON.stringify(o)));
  const head = part({ typ: "JWT", alg: "ES256" }) + "." +
    part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE });
  const sign = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, utf8(head));
  return `vapid t=${head}.${b64(sign)}, k=${k.public_key}`;
}

export async function encrypt(sub: Pick<Sub, "p256dh" | "auth">, text: string) {
  const theirs = unb64(sub.p256dh), secret = unb64(sub.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const ours = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const their = await crypto.subtle.importKey("raw", theirs, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = await crypto.subtle.deriveBits({ name: "ECDH", public: their }, pair.privateKey, 256);
  const hkdf = async (ikm: ArrayBuffer, s: Bytes, info: Bytes, bytes: number) =>
    await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: s, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), bytes * 8);
  const ikm = await hkdf(shared, secret, join(utf8("WebPush: info\0"), theirs, ours), 32);
  const key = await crypto.subtle.importKey("raw", await hkdf(ikm, salt, utf8("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(ikm, salt, utf8("Content-Encoding: nonce\0"), 12);
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, join(utf8(text), new Uint8Array([2])));
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), ours, new Uint8Array(sealed));
}

// Verstuurt naar alle apparaten en ruimt apparaten op die zich hebben afgemeld.
async function send(list: { sub: Sub; message: Record<string, string> }[]) {
  const k = await keys();
  if (!k) return 0;
  let sent = 0;
  const one = async ({ sub, message }: { sub: Sub; message: Record<string, string> }) => {
    try {
      const url = new URL(sub.endpoint);
      if (url.protocol !== "https:" || !HOSTS.test(url.host)) return;
      const r = await fetch(url, {
        method: "POST", body: await encrypt(sub, JSON.stringify(message)), redirect: "manual", signal: AbortSignal.timeout(8000),
        headers: { Authorization: await vapid(sub.endpoint, k), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high" },
      });
      await r.body?.cancel();
      if (r.ok) sent++;
      else if (r.status === 404 || r.status === 410) await db("push_subscriptions?id=eq." + sub.id, { method: "DELETE" });
      else console.error("push geweigerd", url.host, r.status);
    } catch (e) { console.error("push mislukt", String(e)); }
  };
  for (let n = 0; n < list.length; n += 20) await Promise.all(list.slice(n, n + 20).map(one));
  return sent;
}

type Due = Sub & { due: { kind: string; name: string }[] };
export function reminderText(lang: string, due: Due["due"]) {
  const w = words(lang), lines = due.slice(0, 3).map((d) => `${d.name}: ${w[d.kind]}`);
  if (due.length > 3) lines.push(`${w.more} ${due.length - 3}`);
  return lines.join("\n");
}

export async function handle(req: Request, now = new Date()): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply({ error: "body" }, 400); }

  // Komt van de planning in de database, dus zonder login. Meer dan één keer per dag versturen kan niet:
  // de database geeft elk apparaat hooguit één keer per dag terug.
  if (body?.action === "reminders") {
    const hour = now.getUTCHours();
    if (hour < 8 || hour > 10) return reply({ error: "time" }, 403);
    const list = await rpc("push_due_reminders", {}) as Due[];
    await send(list.map((sub) => ({ sub, message: { title: words(sub.lang).title, body: reminderText(sub.lang, sub.due), url: "#herinneringen", tag: "herinnering" } })));
    return reply({ ok: true });
  }

  const user = await userId(req);
  if (!user) return reply({ error: "login" }, 401);

  if (body?.action === "key") {
    const k = await keys();
    return k ? reply({ key: k.public_key }) : reply({ error: "setup" });
  }
  if (body?.action === "message") {
    if (!/^[0-9a-f-]{36}$/i.test(String(body.id))) return reply({ error: "body" }, 400);
    const list = await rpc("push_message", { p_message: body.id, p_user: user }) as (Sub & { sender: string | null; body: string })[];
    await send(list.map((sub) => {
      const text = [...sub.body];
      return { sub, message: { title: sub.sender || words(sub.lang).member, body: text.length > 200 ? text.slice(0, 199).join("") + "…" : sub.body, url: "#chat", tag: "chat" } };
    }));
    return reply({ ok: true });
  }
  if (body?.action === "test") {
    const r = await db("push_subscriptions?select=id,endpoint,p256dh,auth,lang&user_id=eq." + encodeURIComponent(user) + "&endpoint=eq." + encodeURIComponent(String(body.endpoint || "")));
    if (!r.ok) return reply({ error: "setup" });
    const list = await r.json() as Sub[];
    return reply({ sent: await send(list.map((sub) => ({ sub, message: { title: "Thuisinventaris", body: words(sub.lang).test, url: "#instellingen", tag: "test" } }))) });
  }
  return reply({ error: "body" }, 400);
}

Deno.serve(async (req) => {
  try { return await handle(req); } catch (e) { console.error(e); return reply({ error: "unavailable" }, 500); }
});
