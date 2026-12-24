/* Database en inloggen via Supabase */

const cfg = window.THUIS_CONFIG || {};

const sb =
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url || "") &&
  typeof cfg.key === "string" &&
  cfg.key.length > 0 &&
  window.supabase
    ? window.supabase.createClient(cfg.url, cfg.key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: "pkce"
        }
      })
    : null;

const oops = (e, m = "Er ging iets mis. Probeer het opnieuw.") => {
  console.error(e);
  toast(m);
  return false;
};

/* Meldingen die de database zelf geeft (raise exception) zijn bedoeld voor de gebruiker */
const dbMsg = e => e && e.code === "P0001" ? e.message : undefined;

const back = () => {
  const invite = new URLSearchParams(location.search).get("invite");

  return location.origin + location.pathname +
    (invite ? "?invite=" + encodeURIComponent(invite) : "");
};

const auth = {
  signUp: (email, password, captchaToken, data) =>
    sb.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: back(),
        captchaToken,
        data
      }
    }),

  signIn: (email, password, captchaToken) =>
    sb.auth.signInWithPassword({
      email,
      password,
      options: { captchaToken }
    }),

  signOut: () => sb.auth.signOut(),

  reset: (email, captchaToken) =>
    sb.auth.resetPasswordForEmail(email, {
      redirectTo: back(),
      captchaToken
    }),

  setPassword: password =>
    sb.auth.updateUser({ password })
};

/* Supabase geeft per verzoek een beperkt aantal rijen terug (standaard 1000).
   Haal daarom pagina's op totdat alle rijen binnen zijn. */
async function fetchAll(query) {
  const data = [];

  while (true) {
    const r = await query().range(data.length, data.length + 999);

    if (r.error) return r;

    data.push(...r.data);
    if (!r.data.length || data.length >= r.count) return { data, error: null };
  }
}

/* Kolommen uit 20261228_photos_and_reminders.sql. Bestaan ze nog niet, dan werkt de rest van de app gewoon door. */
const ITEM_COLUMNS = "id,name,quantity,qr,loaned_to,loan_date,expiry,location_id,description,category,brand,model,serial_number,ean,isbn,author,estimated_value";
const FILE_COLUMNS = "id,household_id,item_id,title,storage_path,file_name,mime_type,file_size,created_at";
let extras = false;
let trash = [];
let shopping = [];

async function withExtras(run) {
  const r = await run(true);
  return r.error && ["42703", "PGRST204"].includes(r.error.code) ? { ...await run(false), old: true } : r;
}

const amountOf = v => v === "" || v == null ? null : Math.round(Number(v) * 100) / 100;

const toItem = (x, location) => ({
    id: x.id,
    name: x.name,
    quantity: x.quantity,
    qr: x.qr,
    location: location || "",
    location_id: x.location_id,
    loanedTo: x.loaned_to || "",
    loanDate: x.loan_date ? x.loan_date.split("-").reverse().join("-") : "",
    loan_date: x.loan_date || "",
    expiry: x.expiry || "",
    description: x.description || "",
    category: x.category || "",
    brand: x.brand || "",
    model: x.model || "",
    serial_number: x.serial_number || "",
    ean: x.ean || "",
    isbn: x.isbn || "",
    author: x.author || "",
    estimated_value: x.estimated_value === null ? null : Number(x.estimated_value),
    purchase_date: x.purchase_date || "",
    purchase_price: amountOf(x.purchase_price),
    warranty_until: x.warranty_until || "",
    deleted_at: x.deleted_at || ""
});

/* Wat iemand in het formulier invult, zoals de database het bewaart */
const itemRow = d => ({
    name: d.name,
    location_id: locId[d.location],
    quantity: d.quantity,
    expiry: d.expiry || null,
    description: d.description || null,
    category: d.category || null,
    brand: d.brand || null,
    model: d.model || null,
    serial_number: d.serial_number || null,
    ean: d.ean || null,
    isbn: d.isbn || null,
    author: d.author || null,
    estimated_value: amountOf(d.estimated_value),
    ...(extras ? {
      purchase_date: d.purchase_date || null,
      purchase_price: amountOf(d.purchase_price),
      warranty_until: d.warranty_until || null
    } : {})
});

/* Alles van één huishouden, in één keer tegelijk opgevraagd. */
function askAll(home) {
  return Promise.all([
    fetchAll(() => sb.from("locations").select("id,name", { count: "exact" }).eq("household_id", home).order("name").order("id")),
    withExtras(more => fetchAll(() => sb.from("items").select(ITEM_COLUMNS + (more ? ",purchase_date,purchase_price,warranty_until,deleted_at" : ""), { count: "exact" }).eq("household_id", home).order("created_at").order("id"))),
    sb.from("profiles").select("*").eq("user_id", uid).maybeSingle(),
    sb.from("invitations").select("id,email,expires_at,used_at").eq("household_id", home).order("created_at"),
    withExtras(more => fetchAll(() => sb.from("manuals").select(FILE_COLUMNS + (more ? ",kind,thumb" : ""), { count: "exact" }).eq("household_id", home).order("created_at", { ascending: false }).order("id"))),
    loadEstate(home), loadBoxes(home), askShopping(home)
  ]);
}

/* Het huishouden van de vorige keer. Daarmee hoeft de app niet eerst te vragen bij welke familie je hoort.
   De database controleert altijd zelf of je er nog bij hoort; klopt het niet meer, dan laadt de app opnieuw. */
const HOME_KEY = "thuisinventaris-huishouden";
const lastHome = () => { try { const [who, home] = (localStorage.getItem(HOME_KEY) || "").split(":"); return who === uid && home ? home : ""; } catch { return ""; } };
const keepHome = home => { try { home ? localStorage.setItem(HOME_KEY, uid + ":" + home) : localStorage.removeItem(HOME_KEY); } catch {} };

async function loadAll() {
  if (!sb) throw new Error("Supabase is niet gekoppeld.");

  famMembers = null;
  const guess = lastHome();
  const early = guess ? askAll(guess).catch(error => ({ error })) : null;

  const memberResult = await sb
    .from("members")
    .select("household_id,role")
    .eq("user_id", uid)
    .maybeSingle();

  if (memberResult.error) throw memberResult.error;
  keepHome(memberResult.data && memberResult.data.household_id);
  // Eerst de oude aanvraag laten aflopen, zodat die niets meer kan overschrijven.
  const first = early && await early;

  if (!memberResult.data) {
    hh = null;
    hasFamily = false;
    familyRole = null;
    items = [];
    locs = [];
    locId = {};
    invs = [];
    manuals = [];
    trash = [];
    shopping = [];
    resetEstate();
    resetBoxes();
    return;
  }

  hh = memberResult.data.household_id;
  hasFamily = true;
  familyRole = memberResult.data.role || null;

  const answers = first && guess === hh ? first : await askAll(hh);
  if (answers.error) throw answers.error;
  const [l, i, p, v, manualResult, , , shop] = answers;

  for (const r of [l, i, p, v, manualResult]) {
    if (r.error) throw r.error;
  }

  locs = l.data.map(x => x.name);
  locId = Object.fromEntries(l.data.map(x => [x.name, x.id]));

  const nm = Object.fromEntries(l.data.map(x => [x.id, x.name]));

  extras = !i.old && !manualResult.old;
  const all = i.data.map(x => toItem(x, nm[x.location_id]));
  items = all.filter(x => !x.deleted_at);
  trash = all.filter(x => x.deleted_at);

  manuals = manualResult.data || [];

  const d = p.data || {};

  pf = {
    username: d.username || "",
    first_name: d.first_name || "",
    prefix: d.prefix || "",
    last_name: d.last_name || "",
    phone: d.phone || "",
    birthdate: d.birthdate || "",
    profile_picture: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.avatar || "") ? d.avatar : ""
  };

  invs = v.data;

  shopping = extras && !shop.error ? shop.data : [];
  if (extras && shop.error) console.warn("Boodschappenlijst laden lukt niet:", shop.error);
  emptyOldTrash();
}

async function dbAddLoc(name) {
  const r = await sb.from("locations")
    .insert({ household_id: hh, name })
    .select("id")
    .single();

  if (r.error) return r.error;

  locs.push(name);
  locId[name] = r.data.id;
  return null;
}

async function dbDelLoc(name) {
  const r = await sb.from("locations").delete().eq("id", locId[name]);

  if (r.error) return r.error;

  locs = locs.filter(l => l !== name);
  delete locId[name];
  return null;
}

const nextQr = rows => "QR" + (rows.reduce(
  (max, i) => Math.max(max, +String(i.qr).replace(/\D/g, "") || 0), 0
) + 1);

async function dbAddItem(d) {
  let qr = nextQr(items.concat(trash));

  const insert = () => sb.from("items").insert({ household_id: hh, qr, ...itemRow(d) }).select("id").single();

  let r = await insert();

  // Een ander gezinslid kan dit QR-nummer net hebben gebruikt: bepaal dan een nieuw nummer.
  for (let retry = 0; r.error && r.error.code === "23505" && retry < 3; retry += 1) {
    const used = await fetchAll(() =>
      sb.from("items").select("qr", { count: "exact" }).eq("household_id", hh).order("id")
    );
    if (used.error) return used.error;

    qr = nextQr(used.data);
    r = await insert();
  }

  if (r.error) return r.error;

  items.push(toItem({ ...itemRow(d), id: r.data.id, qr }, d.location));
  return null;
}

async function dbLoan(i, who) {
  const r = await sb.from("items").update({
    loaned_to: who || null,
    loan_date: who ? new Date().toISOString().slice(0, 10) : null
  }).eq("id", i.id);

  if (r.error) return r.error;

  i.loan_date = who ? new Date().toISOString().slice(0, 10) : "";
  i.loanedTo = who;
  i.loanDate = who ? new Date().toLocaleDateString(locale()) : "";
  return null;
}

/* ===== Verwijderen en prullenbak ===== */
const TRASH_DAYS = 30;

/* Definitief: eerst de bestanden, dan de rij. Mislukt het opruimen, dan blijft het voorwerp staan. */
async function dbPurgeItem(id) {
  if (extras) {
    // Een familielid kan het voorwerp intussen hebben teruggezet: dan mag het niet meer weg.
    const now = await sb.from("items").select("deleted_at").eq("id", id).eq("household_id", hh).maybeSingle();
    if (now.error) return now.error;
    if (now.data && !now.data.deleted_at) return { code: "P0001", message: "Dit voorwerp is intussen teruggezet. Ververs de pagina." };
  }
  const paths = manuals.filter(m => m.item_id === id).map(m => m.storage_path);

  if (paths.length) {
    const removed = await sb.storage.from("manuals").remove(paths);
    if (removed.error) return removed.error;
  }

  const r = await sb.from("items").delete().eq("id", id).eq("household_id", hh);
  if (r.error) return r.error;

  manuals = manuals.filter(m => m.item_id !== id);
  items = items.filter(x => x.id !== id);
  trash = trash.filter(x => x.id !== id);
  return null;
}

async function dbDelItem(id) {
  if (!extras) return dbPurgeItem(id);

  const deleted_at = new Date().toISOString();
  const r = await sb.from("items").update({ deleted_at }).eq("id", id).eq("household_id", hh);
  if (r.error) return r.error;

  const item = items.find(x => x.id === id);
  items = items.filter(x => x.id !== id);
  if (item) trash.push({ ...item, deleted_at });
  return null;
}

async function dbRestoreItem(id) {
  const r = await sb.from("items").update({ deleted_at: null }).eq("id", id).eq("household_id", hh).select("id");
  if (r.error) return r.error;

  const item = trash.find(x => x.id === id);
  trash = trash.filter(x => x.id !== id);
  // Een familielid kan het voorwerp intussen definitief hebben verwijderd.
  if (!r.data.length) return new Error("Voorwerp bestaat niet meer.");
  if (item) items.push({ ...item, deleted_at: "" });
  return null;
}

/* Op de achtergrond: wat langer dan 30 dagen in de prullenbak ligt, verdwijnt definitief. */
async function emptyOldTrash() {
  const limit = Date.now() - TRASH_DAYS * 864e5;
  try {
    for (const x of trash.filter(x => Date.parse(x.deleted_at) < limit)) {
      const error = await dbPurgeItem(x.id);
      if (error) return console.warn("Prullenbak opruimen lukt niet:", error);
    }
  } catch (error) {
    console.warn("Prullenbak opruimen lukt niet:", error);
  }
}

/* ===== Boodschappenlijst ===== */
const askShopping = home =>
  fetchAll(() => sb.from("shopping_items").select("id,name,done", { count: "exact" }).eq("household_id", home).order("created_at").order("id"));

async function loadShopping() {
  if (!extras) { shopping = []; return null; }
  const home = hh;
  const r = await askShopping(home);
  if (r.error) { console.warn("Boodschappenlijst laden lukt niet:", r.error); return r.error; }
  if (hh === home) shopping = r.data;
  return null;
}

async function dbAddShopping(name) {
  const r = await sb.from("shopping_items").insert({ household_id: hh, name }).select("id,name,done").single();
  // De lijst kan intussen al zijn ververst.
  if (!r.error && !shopping.some(s => s.id === r.data.id)) shopping.push(r.data);
  return r.error;
}

async function dbCheckShopping(id, isDone) {
  const r = await sb.from("shopping_items").update({ done: isDone }).eq("id", id);
  const x = shopping.find(s => s.id === id);
  if (!r.error && x) x.done = isDone;
  return r.error;
}

async function dbDelShopping(ids) {
  const r = await sb.from("shopping_items").delete().in("id", ids);
  if (!r.error) shopping = shopping.filter(s => !ids.includes(s.id));
  return r.error;
}

async function dbSaveProfile(o) {
  const r = await sb.from("profiles").upsert({
    user_id: uid,
    username: o.username || null,
    first_name: o.first_name || null,
    prefix: o.prefix || null,
    last_name: o.last_name || null,
    phone: o.phone || null,
    birthdate: o.birthdate || null,
    avatar: o.profile_picture || null,
    updated_at: new Date().toISOString()
  });

  return r.error;
}

async function dbCreateInviteLink() {
  const r = await sb.rpc("create_invitation_link", {
    p_household_id: hh
  });

  if (r.error) return { error: r.error };

  await loadAll();

  return {
    token: r.data,
    error: null
  };
}

async function dbDelInvite(id) {
  const r = await sb.from("invitations").delete().eq("id", id);

  if (r.error) return r.error;

  invs = invs.filter(v => v.id !== id);
  return null;
}
async function dbCreateHousehold() {
  const r = await sb.rpc("create_household");

  if (r.error) return r.error;

  await loadAll();
  return null;
}

async function dbAcceptInvite(token) {
  const r = await sb.rpc("accept_invitation_link", {
    p_token: token
  });

  if (r.error) return r.error;

  await loadAll();
  return null;
}

async function dbLeaveHousehold() {
  const r = await sb.rpc("leave_household");

  if (r.error) return r.error;

  await loadAll();
  return null;
}


/* Leden zien en verwijderen: alleen voor de eigenaar. De database controleert dat zelf (20270101_security.sql). */
let famMembers = null;

async function dbRemoveMember(id) {
  const r = await sb.rpc("remove_member", { p_user: id });
  if (r.error) return r.error;

  await loadAll();
  return null;
}

/* Wat gebeurt er als je deze uitnodiging accepteert? */
async function dbInvitePreview(token) {
  const r = await sb.rpc("invitation_preview", { p_token: token });
  // Zonder 20270101_security.sql weten we het niet: dan de strengste waarschuwing laten zien.
  if (r.error && r.error.code === "PGRST202") return { data: { van: "", lid: true, verhuist: true }, error: null };
  return { data: r.data, error: r.error };
}

async function dbTransferCandidates() {
  const r = await sb.rpc("list_transfer_candidates");
  return { data: r.data || [], error: r.error };
}

async function dbTransferOwnership(newOwner) {
  const r = await sb.rpc("transfer_household_ownership", { p_new_owner: newOwner });

  if (r.error) return r.error;

  await loadAll();
  return null;
}

async function dbDeleteAccount() {
  if (hh) {
    // Het laatste gezinslid ruimt ook de bestanden op; anders blijven die voor de rest bewaard.
    const members = await fetchAll(() =>
      sb.from("members").select("user_id", { count: "exact" }).eq("household_id", hh).order("user_id")
    );
    if (members.error) return members.error;

    if (members.data.length === 1) {
      const files = await fetchAll(() =>
        sb.from("manuals").select("storage_path", { count: "exact" }).eq("household_id", hh).order("id")
      );
      if (files.error) return files.error;

      const paths = files.data.map(x => x.storage_path);
      for (let n = 0; n < paths.length; n += 100) {
        const removed = await sb.storage.from("manuals").remove(paths.slice(n, n + 100));
        if (removed.error) return removed.error;
      }
    }
  }

  const r = await sb.rpc("delete_my_account");
  return r.error;
}

async function dbUpdateItem(id, d) {
  const values = itemRow(d);
  const r = await sb.from("items").update(values).eq("id", id).eq("household_id", hh);
  if (r.error) return r.error;

  const item = items.find(x => x.id === id);
  if (item) Object.assign(item, {
    ...d,
    location_id: values.location_id,
    estimated_value: values.estimated_value,
    ...(extras ? { purchase_price: values.purchase_price } : {})
  });
  leaveBoxAfterMove(id, values.location_id);
  return null;
}

const filesOf = (itemId, kind) => manuals.filter(m => m.item_id === itemId && (m.kind || "manual") === kind);
/* De foto die het eerst is toegevoegd, staat in de lijst. */
const photosOf = itemId => filesOf(itemId, "photo").reverse();

/* Vult een gevonden waarde alleen in als er intussen niets anders is ingevuld. */
async function dbFillValue(id, value) {
  const r = await sb.from("items").update({ estimated_value: value }).eq("id", id).eq("household_id", hh).is("estimated_value", null).select("id");
  if (r.error) return { error: r.error };
  const item = items.find(x => x.id === id);
  if (!r.data.length || !item) return { done: false };
  item.estimated_value = value;
  return { done: true };
}

/* kind: "manual", "photo" of "receipt"; thumb is een klein voorbeeld voor in de lijst */
async function dbAddManual(file, itemId, title, kind = "manual", thumb = null) {
  if (!file || !itemId) return new Error("Kies een voorwerp en een bestand.");
  if (file.size > 20 * 1024 * 1024) return new Error("Het bestand mag maximaal 20 MB zijn.");

  const allowed = [
    "application/pdf", "image/jpeg", "image/png", "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];
  if (!allowed.includes(file.type)) return new Error("Gebruik een PDF, afbeelding of Word-document.");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "handleiding";
  const path = hh + "/" + itemId + "/" + crypto.randomUUID() + "-" + safeName;

  const upload = await sb.storage.from("manuals").upload(path, file, {
    contentType: file.type,
    upsert: false
  });
  if (upload.error) return upload.error;

  const row = await sb.from("manuals").insert({
    household_id: hh,
    item_id: itemId,
    title: (title || file.name).trim().slice(0, 120),
    storage_path: path,
    file_name: file.name.slice(0, 180),
    mime_type: file.type,
    file_size: file.size,
    uploaded_by: uid,
    ...(extras ? { kind, thumb } : {})
  }).select(FILE_COLUMNS + (extras ? ",kind,thumb" : "")).single();

  if (row.error) {
    await sb.storage.from("manuals").remove([path]);
    return row.error;
  }

  manuals.unshift(row.data);
  return null;
}

async function dbDeleteManual(id) {
  const manual = manuals.find(x => x.id === id);
  if (!manual) return new Error("Handleiding niet gevonden.");

  const removed = await sb.storage.from("manuals").remove([manual.storage_path]);
  if (removed.error) return removed.error;

  const deleted = await sb.from("manuals").delete().eq("id", id).eq("household_id", hh);
  if (deleted.error) return deleted.error;

  manuals = manuals.filter(x => x.id !== id);
  return null;
}

async function dbManualUrl(id) {
  const manual = manuals.find(x => x.id === id);
  if (!manual) return { error: new Error("Handleiding niet gevonden.") };

  const result = await sb.storage.from("manuals").createSignedUrl(manual.storage_path, 60);
  return { url: result.data && result.data.signedUrl, error: result.error };
}

/* ===== Boedelverdeling =====
   estateState: "ok", "missing" (tabellen bestaan nog niet) of "error". De rest van de app werkt dan gewoon door. */
let estateParties = [];
let estateAlloc = {};
let estateState = "missing";

function resetEstate() {
  estateParties = [];
  estateAlloc = {};
  estateState = "missing";
}

async function loadEstate(home = hh) {
  resetEstate();

  try {
    const [p, a] = await Promise.all([
      fetchAll(() => sb.from("estate_parties").select("id,name,share", { count: "exact" }).eq("household_id", home).order("created_at").order("id")),
      fetchAll(() => sb.from("estate_allocations").select("item_id,party_id", { count: "exact" }).order("item_id"))
    ]);

    const error = p.error || a.error;
    if (error) {
      estateState = ["PGRST205", "42P01"].includes(error.code) ? "missing" : "error";
      if (estateState === "error") console.error(error);
      return;
    }

    estateParties = p.data;
    estateAlloc = Object.fromEntries(a.data.map(x => [x.item_id, x.party_id]));
    estateState = "ok";
  } catch (error) {
    console.error(error);
    estateState = "error";
  }
}

async function dbSaveParty(id, name, share) {
  const table = sb.from("estate_parties");
  const r = await (id
    ? table.update({ name, share }).eq("id", id)
    : table.insert({ household_id: hh, name, share })
  ).select("id,name,share").single();

  if (r.error) return r.error;

  if (id) estateParties = estateParties.map(p => p.id === id ? r.data : p);
  else estateParties.push(r.data);
  return null;
}

async function dbDelParty(id) {
  const r = await sb.from("estate_parties").delete().eq("id", id);
  if (r.error) return r.error;

  estateParties = estateParties.filter(p => p.id !== id);
  Object.keys(estateAlloc).forEach(k => { if (estateAlloc[k] === id) delete estateAlloc[k]; });
  return null;
}

async function dbAllocate(itemId, partyId) {
  const table = sb.from("estate_allocations");
  const r = await (partyId
    ? table.upsert({ item_id: itemId, party_id: partyId }, { onConflict: "item_id" })
    : table.delete().eq("item_id", itemId));

  if (r.error) return r.error;

  if (partyId) estateAlloc[itemId] = partyId;
  else delete estateAlloc[itemId];
  return null;
}

/* ===== Dozen ===== boxState werkt net als estateState hierboven. */
let boxes = [];
let boxItems = {};
let boxState = "missing";

function resetBoxes() {
  boxes = [];
  boxItems = {};
  boxState = "missing";
}

async function loadBoxes(home = hh) {
  try {
    const [b, c] = await Promise.all([
      fetchAll(() => sb.from("boxes").select("id,code,name,location_id,notes", { count: "exact" }).eq("household_id", home).order("name").order("id")),
      fetchAll(() => sb.from("box_items").select("item_id,box_id", { count: "exact" }).order("item_id"))
    ]);

    const error = b.error || c.error;
    resetBoxes();
    if (error) {
      boxState = ["PGRST205", "42P01"].includes(error.code) ? "missing" : "error";
      if (boxState === "error") console.error(error);
      return;
    }

    boxes = b.data;
    boxItems = Object.fromEntries(c.data.map(x => [x.item_id, x.box_id]));
    boxState = "ok";
  } catch (error) {
    console.error(error);
    resetBoxes();
    boxState = "error";
  }
}

async function dbSaveBox(id, d) {
  const r = await sb.rpc("save_box", {
    p_id: id, p_name: d.name, p_location_id: locId[d.location], p_notes: d.notes || null, p_item_ids: d.items
  });
  if (r.error) return { error: r.error };

  items.forEach(i => {
    if (d.items.includes(i.id)) {
      i.location = d.location;
      i.location_id = locId[d.location];
    }
  });
  await loadBoxes();
  return { id: r.data };
}

async function dbDelBox(id) {
  const r = await sb.from("boxes").delete().eq("id", id);
  if (r.error) return r.error;

  boxes = boxes.filter(b => b.id !== id);
  Object.keys(boxItems).forEach(k => { if (boxItems[k] === id) delete boxItems[k]; });
  return null;
}

/* De database haalt een voorwerp uit zijn doos zodra het ergens anders ligt; hier hetzelfde in het geheugen. */
function leaveBoxAfterMove(itemId, locationId) {
  const box = boxes.find(b => b.id === boxItems[itemId]);
  if (box && box.location_id !== locationId) delete boxItems[itemId];
}

async function dbSaveFirstName(name) {
  const r = await sb.from("profiles").upsert({ user_id: uid, first_name: name });
  if (!r.error) pf.first_name = name;
  return r.error;
}
