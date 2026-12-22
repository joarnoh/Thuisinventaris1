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

async function loadAll() {
  if (!sb) throw new Error("Supabase is niet gekoppeld.");

  const memberResult = await sb
    .from("members")
    .select("household_id,role")
    .eq("user_id", uid)
    .maybeSingle();

  if (memberResult.error) throw memberResult.error;

  if (!memberResult.data) {
    hh = null;
    hasFamily = false;
    familyRole = null;
    items = [];
    locs = [];
    locId = {};
    invs = [];
    manuals = [];
    resetEstate();
    resetBoxes();
    return;
  }

  hh = memberResult.data.household_id;
  hasFamily = true;
  familyRole = memberResult.data.role || null;

  const [l, i, p, v, manualResult] = await Promise.all([
    fetchAll(() => sb.from("locations").select("id,name", { count: "exact" }).eq("household_id", hh).order("name").order("id")),
    fetchAll(() => sb.from("items").select("id,name,quantity,qr,loaned_to,loan_date,expiry,location_id,description,category,brand,model,serial_number,ean,isbn,author,estimated_value", { count: "exact" }).eq("household_id", hh).order("created_at").order("id")),
    sb.from("profiles").select("*").eq("user_id", uid).maybeSingle(),
    sb.from("invitations").select("id,email,expires_at,used_at").eq("household_id", hh).order("created_at"),
    fetchAll(() => sb.from("manuals").select("id,household_id,item_id,title,storage_path,file_name,mime_type,file_size,created_at", { count: "exact" }).eq("household_id", hh).order("created_at", { ascending: false }).order("id"))
  ]);

  for (const r of [l, i, p, v, manualResult]) {
    if (r.error) throw r.error;
  }

  locs = l.data.map(x => x.name);
  locId = Object.fromEntries(l.data.map(x => [x.name, x.id]));

  const nm = Object.fromEntries(l.data.map(x => [x.id, x.name]));

  items = i.data.map(x => ({
    id: x.id,
    name: x.name,
    quantity: x.quantity,
    qr: x.qr,
    location: nm[x.location_id] || "",
    location_id: x.location_id,
    loanedTo: x.loaned_to || "",
    loanDate: x.loan_date ? x.loan_date.split("-").reverse().join("-") : "",
    expiry: x.expiry || "",
    description: x.description || "",
    category: x.category || "",
    brand: x.brand || "",
    model: x.model || "",
    serial_number: x.serial_number || "",
    ean: x.ean || "",
    isbn: x.isbn || "",
    author: x.author || "",
    estimated_value: x.estimated_value === null ? null : Number(x.estimated_value)
  }));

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

  await Promise.all([loadEstate(), loadBoxes()]);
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
  let qr = nextQr(items);

  const insert = () => sb.from("items").insert({
    household_id: hh,
    name: d.name,
    location_id: locId[d.location],
    quantity: d.quantity,
    qr,
    expiry: d.expiry || null,
    description: d.description || null,
    category: d.category || null,
    brand: d.brand || null,
    model: d.model || null,
    serial_number: d.serial_number || null,
    ean: d.ean || null,
    isbn: d.isbn || null,
    author: d.author || null,
    estimated_value: d.estimated_value === "" || d.estimated_value == null ? null : Math.round(Number(d.estimated_value) * 100) / 100
  }).select("id").single();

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

  items.push({
    id: r.data.id,
    name: d.name,
    quantity: d.quantity,
    qr,
    location: d.location,
    location_id: locId[d.location],
    loanedTo: "",
    loanDate: "",
    expiry: d.expiry || "",
    description: d.description || "",
    category: d.category || "",
    brand: d.brand || "",
    model: d.model || "",
    serial_number: d.serial_number || "",
    ean: d.ean || "",
    isbn: d.isbn || "",
    author: d.author || "",
    estimated_value: d.estimated_value === "" || d.estimated_value == null ? null : Math.round(Number(d.estimated_value) * 100) / 100
  });

  return null;
}

async function dbLoan(i, who) {
  const r = await sb.from("items").update({
    loaned_to: who || null,
    loan_date: who ? new Date().toISOString().slice(0, 10) : null
  }).eq("id", i.id);

  if (r.error) return r.error;

  i.loanedTo = who;
  i.loanDate = who ? new Date().toLocaleDateString(locale()) : "";
  return null;
}

async function dbDelItem(id) {
  const r = await sb.from("items").delete().eq("id", id);

  if (r.error) return r.error;

  items = items.filter(x => x.id !== id);
  return null;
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
  const values = {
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
    estimated_value: d.estimated_value === "" || d.estimated_value == null ? null : Math.round(Number(d.estimated_value) * 100) / 100
  };

  const r = await sb.from("items").update(values).eq("id", id).eq("household_id", hh);
  if (r.error) return r.error;

  const item = items.find(x => x.id === id);
  if (item) Object.assign(item, {
    ...d,
    location_id: values.location_id,
    estimated_value: values.estimated_value
  });
  leaveBoxAfterMove(id, values.location_id);
  return null;
}

/* Vult een gevonden waarde alleen in als er intussen niets anders is ingevuld. */
async function dbFillValue(id, value) {
  const r = await sb.from("items").update({ estimated_value: value }).eq("id", id).eq("household_id", hh).is("estimated_value", null).select("id");
  if (r.error) return { error: r.error };
  const item = items.find(x => x.id === id);
  if (!r.data.length || !item) return { done: false };
  item.estimated_value = value;
  return { done: true };
}

async function dbAddManual(file, itemId, title) {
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
    uploaded_by: uid
  }).select("id,household_id,item_id,title,storage_path,file_name,mime_type,file_size,created_at").single();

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

async function loadEstate() {
  resetEstate();

  try {
    const [p, a] = await Promise.all([
      fetchAll(() => sb.from("estate_parties").select("id,name,share", { count: "exact" }).eq("household_id", hh).order("created_at").order("id")),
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

async function loadBoxes() {
  try {
    const [b, c] = await Promise.all([
      fetchAll(() => sb.from("boxes").select("id,code,name,location_id,notes", { count: "exact" }).eq("household_id", hh).order("name").order("id")),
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
