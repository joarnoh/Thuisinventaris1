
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

const back = () => location.origin + location.pathname;

const auth = {
  signUp: (email, password, captchaToken) =>
    sb.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: back(),
        captchaToken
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

  setPassword: password => sb.auth.updateUser({ password })
};

const auth = {
  signUp: (email, password) => sb.auth.signUp({ email, password, options: { emailRedirectTo: back() } }),
  signIn: (email, password) => sb.auth.signInWithPassword({ email, password }),
  signOut: () => sb.auth.signOut(),
  reset: email => sb.auth.resetPasswordForEmail(email, { redirectTo: back() }),
  setPassword: password => sb.auth.updateUser({ password })
};

async function loadAll() {
  await sb.rpc("accept_invites");
  const m = await sb.from("members").select("household_id").order("joined_at", { ascending: false }).limit(1);
  if (m.error || !m.data.length) throw m.error || new Error("Geen huishouden gevonden");
  hh = m.data[0].household_id;
  const [l, i, p, v] = await Promise.all([
    sb.from("locations").select("id,name").eq("household_id", hh).order("name"),
    sb.from("items").select("id,name,quantity,qr,loaned_to,loan_date,expiry,location_id").eq("household_id", hh).order("created_at"),
    sb.from("profiles").select("*").maybeSingle(),
    sb.from("invitations").select("id,email").eq("household_id", hh).order("created_at")
  ]);
  for (const r of [l, i, p, v]) if (r.error) throw r.error;
  locs = l.data.map(x => x.name);
  locId = Object.fromEntries(l.data.map(x => [x.name, x.id]));
  const nm = Object.fromEntries(l.data.map(x => [x.id, x.name]));
  items = i.data.map(x => ({ id: x.id, name: x.name, quantity: x.quantity, qr: x.qr, location: nm[x.location_id] || "", location_id: x.location_id,
    loanedTo: x.loaned_to || "", loanDate: x.loan_date ? x.loan_date.split("-").reverse().join("-") : "", expiry: x.expiry || "" }));
  const d = p.data || {};
  pf = { username: d.username || "", first_name: d.first_name || "", prefix: d.prefix || "", last_name: d.last_name || "", phone: d.phone || "", birthdate: d.birthdate || "",
    profile_picture: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.avatar || "") ? d.avatar : "" };
  invs = v.data;
}

async function dbAddLoc(name) {
  const r = await sb.from("locations").insert({ household_id: hh, name }).select("id").single();
  if (r.error) return r.error;
  locs.push(name); locId[name] = r.data.id; return null;
}
async function dbDelLoc(name) {
  const r = await sb.from("locations").delete().eq("id", locId[name]);
  if (r.error) return r.error;
  locs = locs.filter(l => l !== name); delete locId[name]; return null;
}
async function dbAddItem(d) {
  const nr = Math.max(0, ...items.map(i => +String(i.qr).replace(/\D/g, "") || 0)) + 1, qr = "QR" + nr;
  const r = await sb.from("items").insert({ household_id: hh, name: d.name, location_id: locId[d.location], quantity: d.quantity, qr, expiry: d.expiry || null }).select("id").single();
  if (r.error) return r.error;
  items.push({ id: r.data.id, name: d.name, quantity: d.quantity, qr, location: d.location, location_id: locId[d.location], loanedTo: "", loanDate: "", expiry: d.expiry || "" });
  return null;
}
async function dbLoan(i, who) {
  const r = await sb.from("items").update({ loaned_to: who || null, loan_date: who ? new Date().toISOString().slice(0, 10) : null }).eq("id", i.id);
  if (r.error) return r.error;
  i.loanedTo = who; i.loanDate = who ? new Date().toLocaleDateString("nl-NL") : ""; return null;
}
async function dbDelItem(id) {
  const r = await sb.from("items").delete().eq("id", id);
  if (r.error) return r.error;
  items = items.filter(x => x.id !== id); return null;
}
async function dbSaveProfile(o) {
  const r = await sb.from("profiles").upsert({ user_id: uid, username: o.username || null, first_name: o.first_name || null, prefix: o.prefix || null,
    last_name: o.last_name || null, phone: o.phone || null, birthdate: o.birthdate || null, avatar: o.profile_picture || null, updated_at: new Date().toISOString() });
  return r.error;
}
async function dbInvite(email) {
  const r = await sb.from("invitations").insert({ household_id: hh, email }).select("id,email").single();
  if (r.error) return r.error;
  invs.push(r.data); return null;
}
async function dbDelInvite(id) {
  const r = await sb.from("invitations").delete().eq("id", id);
  if (r.error) return r.error;
  invs = invs.filter(v => v.id !== id); return null;
}




async function loadAll() {
  await sb.rpc("accept_invites");
  const m = await sb.from("members").select("household_id").order("joined_at", { ascending: false }).limit(1);
  if (m.error || !m.data.length) throw m.error || new Error("Geen huishouden gevonden");
  hh = m.data[0].household_id;
  const [l, i, p, v] = await Promise.all([
    sb.from("locations").select("id,name").eq("household_id", hh).order("name"),
    sb.from("items").select("id,name,quantity,qr,loaned_to,loan_date,expiry,location_id").eq("household_id", hh).order("created_at"),
    sb.from("profiles").select("*").maybeSingle(),
    sb.from("invitations").select("id,email").eq("household_id", hh).order("created_at")
  ]);
  for (const r of [l, i, p, v]) if (r.error) throw r.error;
  locs = l.data.map(x => x.name);
  locId = Object.fromEntries(l.data.map(x => [x.name, x.id]));
  const nm = Object.fromEntries(l.data.map(x => [x.id, x.name]));
  items = i.data.map(x => ({ id: x.id, name: x.name, quantity: x.quantity, qr: x.qr, location: nm[x.location_id] || "", location_id: x.location_id,
    loanedTo: x.loaned_to || "", loanDate: x.loan_date ? x.loan_date.split("-").reverse().join("-") : "", expiry: x.expiry || "" }));
  const d = p.data || {};
  pf = { username: d.username || "", first_name: d.first_name || "", prefix: d.prefix || "", last_name: d.last_name || "", phone: d.phone || "", birthdate: d.birthdate || "",
    profile_picture: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.avatar || "") ? d.avatar : "" };
  invs = v.data;
}

async function dbAddLoc(name) {
  const r = await sb.from("locations").insert({ household_id: hh, name }).select("id").single();
  if (r.error) return r.error;
  locs.push(name); locId[name] = r.data.id; return null;
}
async function dbDelLoc(name) {
  const r = await sb.from("locations").delete().eq("id", locId[name]);
  if (r.error) return r.error;
  locs = locs.filter(l => l !== name); delete locId[name]; return null;
}
async function dbAddItem(d) {
  const nr = Math.max(0, ...items.map(i => +String(i.qr).replace(/\D/g, "") || 0)) + 1, qr = "QR" + nr;
  const r = await sb.from("items").insert({ household_id: hh, name: d.name, location_id: locId[d.location], quantity: d.quantity, qr, expiry: d.expiry || null }).select("id").single();
  if (r.error) return r.error;
  items.push({ id: r.data.id, name: d.name, quantity: d.quantity, qr, location: d.location, location_id: locId[d.location], loanedTo: "", loanDate: "", expiry: d.expiry || "" });
  return null;
}
async function dbLoan(i, who) {
  const r = await sb.from("items").update({ loaned_to: who || null, loan_date: who ? new Date().toISOString().slice(0, 10) : null }).eq("id", i.id);
  if (r.error) return r.error;
  i.loanedTo = who; i.loanDate = who ? new Date().toLocaleDateString("nl-NL") : ""; return null;
}
async function dbDelItem(id) {
  const r = await sb.from("items").delete().eq("id", id);
  if (r.error) return r.error;
  items = items.filter(x => x.id !== id); return null;
}
async function dbSaveProfile(o) {
  const r = await sb.from("profiles").upsert({ user_id: uid, username: o.username || null, first_name: o.first_name || null, prefix: o.prefix || null,
    last_name: o.last_name || null, phone: o.phone || null, birthdate: o.birthdate || null, avatar: o.profile_picture || null, updated_at: new Date().toISOString() });
  return r.error;
}
async function dbInvite(email) {
  const r = await sb.from("invitations").insert({ household_id: hh, email }).select("id,email").single();
  if (r.error) return r.error;
  invs.push(r.data); return null;
}
async function dbDelInvite(id) {
  const r = await sb.from("invitations").delete().eq("id", id);
  if (r.error) return r.error;
  invs = invs.filter(v => v.id !== id); return null;
}
