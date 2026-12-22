// Serverfunctie "price-search": zoekt via SerpApi in Google Shopping, eBay en Google naar prijzen van een voorwerp.
// Nodig in Supabase: het geheim SERPAPI_KEY en de migratie 20261226_price_search.sql. Zie INSTELLEN.md.
// De functie controleert zelf of iemand is ingelogd; "Verify JWT with legacy secret" mag daarom uit.

const DAY_LIMIT = 20;      // zoekopdrachten per persoon per dag
const CACHE_DAYS = 30;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const env = (k: string) => Deno.env.get(k) || "";
const firstKey = (json: string) => { try { return String(Object.values(JSON.parse(json))[0] || ""); } catch { return ""; } };
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

type Offer = { title: string; price: number; source: string; url: string; used: boolean };
type Query = { name: string; brand: string; model: string; author: string };

/* ---------- Welke resultaten horen echt bij het voorwerp? ---------- */
const plain = (s: unknown) => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const words = (s: unknown) => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const STOP = new Set("de het een van en met in voor of the a an and with for der die das und mit le la les et avec oude nieuwe mijn".split(" "));
// Losse onderdelen en accessoires hebben een heel andere prijs dan het voorwerp zelf.
const EXTRA = ("hoes hoesje hoezen beschermhoes case cover screenprotector onderdeel onderdelen reserveonderdeel reserveonderdelen vervangende " +
  "lader oplader charger adapter sticker stickers handleiding gebruiksaanwijzing manual koolborstels ersatzteil ersatzteile zubehor " +
  "defect defecte kapot defekt huur huren verhuur lease miniatuur schaalmodel").split(" ");
// "Accu voor boormachine X" is een los onderdeel, "accu boormachine X" is het voorwerp zelf.
const PART_FOR = /\b(accu|batterij|akku|battery|kabel|cable|filters?|motor|deur|knop|afstandsbediening|poten|set)\s+(voor|geschikt|fur|for|pour|passend|compatible)\b/;

export function matches(title: string, q: Query): boolean {
  const has = new Set(words(title)), joined = [...has].join(" "), tight = plain(title).replace(/[^\p{L}\p{N}]/gu, "");
  const own = new Set(words([q.name, q.brand, q.model].join(" ")));
  if (EXTRA.some((w) => has.has(w) && !own.has(w))) return false;
  if (PART_FOR.test(plain(title)) && !PART_FOR.test(plain(q.name))) return false;
  const model = plain(q.model).replace(/[^\p{L}\p{N}]/gu, "");
  if (/\d/.test(model) && !tight.includes(model)) return false;
  const need = [...own].filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w)));
  if (!need.length) return tight.includes(plain(q.name).replace(/\s/g, ""));
  const hit = need.filter((w) => has.has(w) || (w.length > 3 && joined.includes(w))).length;
  return hit / need.length >= (need.length <= 2 ? 1 : 0.6);
}

/* ---------- Bedragen ---------- */
export function euro(text: unknown): number | null {
  const m = String(text || "").match(/(?:€|\bEUR)\s*(\d[\d.,]*)|(\d[\d.,]*)\s*(?:€|EUR\b)/i);
  if (!m) return null;
  let n = (m[1] || m[2]).replace(/[.,]+$/, "");
  const c = n.lastIndexOf(","), d = n.lastIndexOf(".");
  if (c > d) n = /,\d{3}$/.test(n) && d < 0 ? n.replace(/,/g, "") : n.replace(/\./g, "").replace(",", ".");
  else if (d > c) n = /\.\d{3}$/.test(n) ? n.replace(/[.,]/g, "") : n.replace(/,/g, "");
  const v = Number(n);
  return Number.isFinite(v) && v > 0 && v < 1e6 ? Math.round(v * 100) / 100 : null;
}

export function summary(offers: Offer[]) {
  const mid = (a: number[]) => { const s = [...a].sort((x, y) => x - y), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
  if (!offers.length) return null;
  const m = mid(offers.map((o) => o.price));
  const kept = offers.filter((o) => o.price >= m * 0.35 && o.price <= m * 3);
  const p = kept.map((o) => o.price);
  if (!p.length) return null;
  return { value: Math.round(mid(p) * 100) / 100, low: Math.min(...p), high: Math.max(...p), count: p.length };
}

/* ---------- Bronnen ---------- */
const USED = /\b(tweedehands|2dehands|gebruikt|gebruikte|occasion|refurbished|used|pre-?owned|gebraucht|z\.?g\.?a\.?n)\b/i;
const USED_SITES = /(marktplaats\.nl|2dehands\.be|2ememain\.be|vinted\.|catawiki\.|boekwinkeltjes\.nl|rebuy\.|backmarket\.|swappie\.|kleinanzeigen\.de)/i;
const safeUrl = (u: unknown) => { try { const x = new URL(String(u)); return x.protocol === "https:" ? x.href.slice(0, 900) : ""; } catch { return ""; } };

async function serp(params: Record<string, string>) {
  const url = "https://serpapi.com/search.json?" + new URLSearchParams({ ...params, api_key: env("SERPAPI_KEY") });
  const r = await fetch(url, { signal: AbortSignal.timeout(25000) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Error("key");
  if (r.status === 429) throw new Error("quota");
  // "Geen resultaten" komt ook als foutmelding binnen, met status 200.
  if (!r.ok) throw new Error("http " + r.status + " " + String(j.error || "").slice(0, 120));
  return j;
}

export function shoppingOffers(j: any): Offer[] {
  return [...(j.shopping_results || []), ...(j.inline_shopping_results || [])].map((x: any) => ({
    title: String(x.title || ""), price: euro(x.price) || 0, source: String(x.source || "Google Shopping"),
    url: safeUrl(x.product_link || x.link), used: !!x.second_hand_condition || USED.test(x.title || ""),
  }));
}
export function ebayOffers(j: any): Offer[] {
  return (j.organic_results || []).map((x: any) => ({
    title: String(x.title || ""), price: euro(x.price?.raw) || 0, source: "eBay", url: safeUrl(x.link),
    used: !/^\s*(brand new|new|nieuw|neu|neuf)\b/i.test(String(x.condition || "")) || USED.test(x.title || ""),
  }));
}
export function webOffers(j: any): Offer[] {
  return (j.organic_results || []).map((x: any) => {
    const rich = [x.rich_snippet?.top, x.rich_snippet?.bottom].map((r: any) => (r?.extensions || []).join(" ")).join(" ");
    let host = ""; try { host = new URL(x.link).hostname.replace(/^www\./, ""); } catch { /* geen link */ }
    return { title: String(x.title || ""), price: euro(rich) || euro(x.snippet) || 0, source: host || "Google",
      url: safeUrl(x.link), used: USED_SITES.test(host) || USED.test(x.title || "") };
  });
}

export async function search(q: Query) {
  const text = [...new Set((q.author ? [q.name, q.author] : [q.brand, q.model, q.name]).join(" ").split(/\s+/).filter(Boolean))].join(" ").slice(0, 160);
  const seen = new Set<string>(), offers: Offer[] = [], errors: string[] = [];
  const add = (list: Offer[]) => list.forEach((o) => {
    const id = o.source + "|" + plain(o.title) + "|" + o.price;
    if (!o.price || seen.has(id) || !matches(o.title, q)) return;
    seen.add(id); offers.push({ ...o, title: o.title.slice(0, 160), source: o.source.slice(0, 60) });
  });
  const run = async (list: [string, Promise<Offer[]>][]) => {
    const done = await Promise.allSettled(list.map((x) => x[1]));
    done.forEach((d, i) => d.status === "fulfilled" ? add(d.value)
      : (errors.push(String(d.reason?.message || d.reason)), console.error(list[i][0], errors.at(-1))));
  };
  await run([
    ["Google Shopping", serp({ engine: "google_shopping", q: text, gl: "nl", hl: "nl", google_domain: "google.nl" }).then(shoppingOffers)],
    ["eBay", serp({ engine: "ebay", _nkw: text, ebay_domain: "ebay.nl" }).then(ebayOffers)],
  ]);
  let asked = 2;
  // Derde zoekopdracht alleen als er nog weinig tweedehandsprijzen zijn: dat spaart het maandtegoed.
  if (offers.filter((o) => o.used).length < 3) {
    asked = 3;
    await run([["Google", serp({ engine: "google", q: text + " tweedehands prijs", gl: "nl", hl: "nl", google_domain: "google.nl", num: "20" }).then(webOffers)]]);
  }
  // Sleutel fout of tegoed op: dat is iets anders dan "niets gevonden".
  const stop = ["key", "quota"].find((e) => errors.includes(e));
  if (!offers.length && (stop || errors.length === asked)) return { error: stop || "unavailable" };
  const used = summary(offers.filter((o) => o.used)), fresh = summary(offers.filter((o) => !o.used));
  // Voor een inventaris telt wat het nu waard is: tweedehands als daar genoeg prijzen van zijn, anders de nieuwprijs.
  const kind = used && (used.count >= 3 || !fresh) ? "used" : fresh ? "new" : null;
  const inRange = (o: Offer) => { const s = o.used ? used : fresh; return !!s && o.price >= s.low && o.price <= s.high; };
  const shown = offers.filter(inRange);
  return { query: text, kind, used, new: fresh, complete: !errors.length,
    offers: [...shown.filter((o) => o.used).slice(0, 8), ...shown.filter((o) => !o.used).slice(0, 8)] };
}

/* ---------- Verzoek ---------- */
export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  const base = env("SUPABASE_URL"), auth = req.headers.get("Authorization") || "";
  const service = env("SUPABASE_SERVICE_ROLE_KEY") || firstKey(env("SUPABASE_SECRET_KEYS"));
  if (!/^Bearer .+/i.test(auth)) return reply({ error: "login" }, 401);

  const who = await fetch(base + "/auth/v1/user", { headers: { apikey: service, Authorization: auth } });
  const user = who.ok ? await who.json() : null;
  if (!user?.id) return reply({ error: "login" }, 401);
  if (!env("SERPAPI_KEY")) return reply({ error: "setup" });

  let b: any; try { b = await req.json(); } catch { b = null; }
  const f = (k: string, n = 120) => typeof b?.[k] === "string" ? b[k].replace(/\s+/g, " ").trim().slice(0, n) : "";
  const q: Query = { name: f("name"), brand: f("brand"), model: f("model"), author: f("author") };
  if (q.name.length < 2) return reply({ error: "name" }, 400);

  // Oude sleutels zijn een JWT en horen ook in Authorization; nieuwe (sb_secret_) alleen in apikey.
  const admin: Record<string, string> = { apikey: service, "Content-Type": "application/json" };
  if (service.startsWith("eyJ")) admin.Authorization = "Bearer " + service;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(["v1", q.name, q.brand, q.model, q.author].map(plain))));
  const key = [...new Uint8Array(hash)].map((x) => x.toString(16).padStart(2, "0")).join("");
  const since = new Date(Date.now() - CACHE_DAYS * 864e5).toISOString();
  const hit = await fetch(base + "/rest/v1/price_cache?select=result,created_at&key=eq." + key + "&created_at=gte." + since, { headers: admin });
  if (!hit.ok) { console.error("price_cache", hit.status, await hit.text()); return reply({ error: "setup" }); }
  const row = (await hit.json())[0];
  if (row) return reply({ ...row.result, date: row.created_at });

  const count = await fetch(base + "/rest/v1/rpc/use_price_search", { method: "POST", headers: admin, body: JSON.stringify({ p_user: user.id, p_limit: DAY_LIMIT }) });
  if (!count.ok) { console.error("use_price_search", count.status, await count.text()); return reply({ error: "setup" }); }
  if ((await count.json()) !== true) return reply({ error: "limit" });

  const result: any = await search(q);
  if (result.error) return reply(result);
  // Een half gelukte zoekactie niet een maand lang bewaren.
  if (result.complete) {
    const save = await fetch(base + "/rest/v1/price_cache", { method: "POST", headers: { ...admin, Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ key, result, created_at: new Date().toISOString() }) });
    if (!save.ok) console.error("price_cache opslaan", save.status, await save.text());
  }
  return reply({ ...result, date: new Date().toISOString() });
}

Deno.serve(async (req) => {
  try { return await handle(req); } catch (e) { console.error(e); return reply({ error: "unavailable" }, 500); }
});
