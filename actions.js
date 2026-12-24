/* Knoppen: toevoegen, uitlenen, verwijderen, profiel, wachtwoord, familie en uitloggen */
const done = msg => e => e ? oops(e) : (render(), toast(msg));

function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";

  try {
    localStorage.setItem("thuisinventaris-theme", dark ? "dark" : "light");
  } catch {}
}

/* Het te typen woord mag in de gekozen taal of in het Nederlands. */
const confirms = (typed, word) => [word, t(word)].includes(typed.trim().toUpperCase());

const A = {
  sw() { reg = !reg; render(); },

  theme() {
    applyTheme(document.documentElement.dataset.theme !== "dark");
    render();
  },

  forgot() {
    sheet(
      "Wachtwoord vergeten",
      "Vul je e-mailadres in. Als het adres bij een account hoort, ontvang je een herstel-link.",
      [{ n: "e", l: "E-mailadres", t: "email", r: 1 }],
      "Link versturen",
      d => {
        const token = turnstileToken;
        if (!token) {
          toast("Voltooi eerst de Cloudflare-controle.");
          return false;
        }

        const button = document.querySelector("#shw .b1");
        if (button) button.disabled = true;

        auth.reset(d.e.trim().toLowerCase(), token).then(result => {
          resetTurnstile();

          if (result.error) {
            if (button) button.disabled = false;
            const limited = result.error.status === 429 ||
              /rate.?limit|too many requests/i.test(
                String(result.error.code || "") + " " + String(result.error.message || "")
              );
            toast(limited
              ? "Te veel verzoeken. Wacht enkele minuten en probeer opnieuw."
              : "De herstel-aanvraag kon niet worden verwerkt. Probeer het later opnieuw.");
            return;
          }

          closeSheet();
          toast("Als dit e-mailadres bekend is, is er een herstel-link verstuurd.");
        }).catch(() => {
          resetTurnstile();
          if (button) button.disabled = false;
          toast("De herstel-aanvraag kon niet worden verwerkt. Probeer het later opnieuw.");
        });

        return false;
      },
      '<div id="forgot-turnstile-container" style="margin:14px 0"></div>'
    );

    mountTurnstile("forgot-turnstile-container");
  },

  out() {
    sheet("Uitloggen?", "Weet je zeker dat je wilt uitloggen?", [],
      "Uitloggen", async () => {
        // Eerst dit apparaat afmelden: daarna mag dat niet meer.
        await Promise.race([pushOff(), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
        auth.signOut();
      }
    );
  },

  pw() {
    sheet("Wachtwoord wijzigen", "Kies een nieuw wachtwoord van minimaal 10 tekens.",
      [{ n: "p", l: "Nieuw wachtwoord", t: "password", r: 1 }],
      "Opslaan",
      d => {
        if (d.p.length < 10) {
          toast("Minimaal 10 tekens.");
          return false;
        }
        auth.setPassword(d.p).then(r =>
          toast(r.error
            ? "Wijzigen lukt niet. Log opnieuw in en probeer het nog eens."
            : "Wachtwoord gewijzigd.")
        );
      }
    );
  },

  delacc() {
    sheet("Account verwijderen?",
      "Je account, profiel en chatberichten worden definitief verwijderd. Ben je de laatste in dit huishouden, dan verdwijnen ook alle spullen, foto's en andere bestanden. Ben je eigenaar en zijn er nog andere leden, dan wordt het langst aangesloten lid eigenaar. Typ VERWIJDER om te bevestigen.",
      [{ n: "c", l: "Bevestiging", r: 1 }],
      "Definitief verwijderen",
      d => {
        if (!confirms(d.c, "VERWIJDER")) {
          toast("Typ VERWIJDER om door te gaan.");
          return false;
        }
        dbDeleteAccount().then(async error => {
          if (error) return oops(error);
          await auth.signOut();
          toast("Je account is verwijderd.");
        }).catch(error => oops(error));
      }
    );
  },

  async createfam() {
    const b = document.querySelector('[data-a="createfam"]');
    if (b) b.disabled = true;

    try {
      const error = await dbCreateHousehold();

      if (error) {
        oops(error);
        render();
        return;
      }

      location.hash = "#spullen";
      render();
      toast("Je familie is aangemaakt.");
    } catch (error) {
      oops(error);
      render();
    }
  },

  async joinfam() {
    const token = new URLSearchParams(location.search).get("invite");

    if (!token) {
      toast("Geen geldige uitnodigingslink gevonden.");
      return;
    }

    const b = document.querySelector('[data-a="joinfam"]');
    if (b) b.disabled = true;

    const join = async () => {
      if (b) b.disabled = true;
      try {
        const error = await dbAcceptInvite(token);

        if (error) {
          oops(error, dbMsg(error));
          render();
          return;
        }

        history.replaceState(null, "", location.pathname + location.hash);
        location.hash = "#spullen";
        render();
        toast("Je bent lid geworden van de familie.");
      } catch (error) {
        oops(error);
        render();
      }
    };

    try {
      const { data, error } = await dbInvitePreview(token);
      if (error) return oops(error, dbMsg(error));

      const from = data.van ? "De uitnodiging komt van " + data.van + "." : "Controleer of je de afzender kent.";
      const enter = "Alle leden van die familie zien daarna jouw naam, en jij ziet hun spullen.";

      if (!data.verhuist) {
        sheet("Lid worden van deze familie?", `<span translate="no">${E(t(from))}</span> ${data.lid ? "<span>Je verlaat dan je huidige familie en verliest daar de toegang.</span> " : ""}<span>${enter}</span>`, [], "Lid worden", () => { join(); });
        return;
      }

      // Je bent alleen in je eigen familie: dan gaat alles mee. Dat kan niet worden teruggedraaid.
      sheet(
        "Let op: je spullen verhuizen mee",
        `<span translate="no">${E(t(from))}</span> <span>Ken je deze persoon niet? Stop dan hier.</span><br><br><strong>Al je spullen, locaties, dozen en bestanden gaan naar die familie.</strong> <span>Je eigen familie wordt opgeheven. Alle leden kunnen je spullen dan zien, wijzigen en verwijderen. Dit kan niet ongedaan worden gemaakt.</span>`,
        [{ n: "c", l: "Typ VERHUIZEN om te bevestigen", r: 1 }],
        "Spullen verhuizen",
        d => {
          if (!confirms(d.c, "VERHUIZEN")) {
            toast("Typ VERHUIZEN om door te gaan.");
            return false;
          }
          join();
        }
      );
    } catch (error) {
      oops(error);
    } finally {
      if (b) b.disabled = false;
    }
  },

  rmmember(id) {
    const m = Array.isArray(famMembers) && famMembers.find(x => x.user_id === id);
    if (!m) return;

    sheet(
      "Lid verwijderen?",
      `<strong translate="no">${E(m.name)}</strong> <span>verliest meteen de toegang tot de spullen, bestanden en chat van je familie. De spullen zelf blijven. Uitnodigingslinks die nog openstaan, werken daarna niet meer.</span>`,
      [],
      "Verwijderen",
      () => {
        dbRemoveMember(id).then(error => {
          if (error) oops(error, dbMsg(error));
          else toast("Het lid is verwijderd.");
          render();
        }).catch(error => oops(error));
      }
    );
  },

  async invite() {
    const b = document.querySelector('[data-a="invite"]');
    if (b) b.disabled = true;

    try {
      const result = await dbCreateInviteLink();

      if (result.error) {
        oops(result.error);
        return;
      }

      const link = location.origin + location.pathname +
        "?invite=" + encodeURIComponent(result.token);

      try {
        await navigator.clipboard.writeText(link);
        toast("Uitnodigingslink gekopieerd.");
      } catch {
        window.prompt(t("Kopieer deze uitnodigingslink:"), link);
      }
    } catch (error) {
      oops(error);
    } finally {
      render();
    }
  },

  async transferfam() {
    const b = document.querySelector('[data-a="transferfam"]');
    if (b) b.disabled = true;

    try {
      const { data, error } = await dbTransferCandidates();

      if (error) return oops(error, dbMsg(error));
      if (!data.length) return toast("Er zijn nog geen andere leden om het eigenaarschap aan over te dragen.");

      sheet(
        "Eigenaarschap overdragen",
        "De nieuwe eigenaar beheert de uitnodigingen. Jij blijft lid en kunt de familie daarna verlaten. Alleen de nieuwe eigenaar kan dit terugdraaien.",
        [],
        "Overdragen",
        d => {
          dbTransferOwnership(d.owner).then(failed => {
            if (failed) return oops(failed, dbMsg(failed));
            render();
            toast("Het eigenaarschap is overgedragen.");
          }).catch(failed => oops(failed));
        },
        `<label>Nieuwe eigenaar<select name="owner">${data.map(m => `<option value="${E(m.user_id)}" translate="no">${E(m.name)}</option>`).join("")}</select></label>`
      );
    } catch (error) {
      oops(error);
    } finally {
      if (b) b.disabled = false;
    }
  },

  leavefam() {
    sheet(
      "Familie verlaten?",
      "Je verliest direct toegang tot deze familie en de bijbehorende inventaris. De familie, spullen en locaties blijven bestaan voor de andere leden. Dit kan niet ongedaan worden gemaakt vanuit de app.",
      [{ n: "c", l: "Typ VERLATEN om te bevestigen", r: 1 }],
      "Familie verlaten",
      d => {
        // Niet async: sheet() houdt het venster alleen open bij een directe false.
        if (!confirms(d.c, "VERLATEN")) {
          toast("Typ VERLATEN om door te gaan.");
          return false;
        }

        dbLeaveHousehold().then(error => {
          if (error) return oops(error, dbMsg(error));

          location.hash = "#familie";
          render();
          toast("Je hebt de familie verlaten.");
        }).catch(error => oops(error));
      }
    );
  },

  add() {
    if (!locs.length) {
      toast("Maak eerst een locatie aan.");
      location.hash = "#locaties";
      return;
    }

    sheet("Nieuw voorwerp", "Vul de gegevens in.",
      [
        { n: "name", l: "Naam", r: 1 },
        { n: "location", l: "Locatie", o: locs },
        { n: "quantity", l: "Aantal", t: "number", v: 1, r: 1 },
        { n: "expiry", l: "Houdbaar tot (optioneel)", t: "date" }
      ],
      "Toevoegen",
      d => {
        const n = d.name.trim().slice(0, 120);
        if (!n) return false;

        dbAddItem({
          name: n,
          location: d.location,
          quantity: Math.min(9999, Math.max(1, Math.floor(+d.quantity) || 1)),
          expiry: d.expiry
        }).then(done("Voorwerp opgeslagen."));
      }
    );
  },

  loan(id) {
    const i = items.find(x => x.id === id);
    if (!i) return;

    if (i.loanedTo) {
      dbLoan(i, "").then(done("Voorwerp is terug."));
      return;
    }

    sheet("Uitlenen", "Aan wie leen je " + E(i.name) + " uit?",
      [{ n: "w", l: "Naam", r: 1 }],
      "Uitlenen",
      d => {
        const w = d.w.trim().slice(0, 80);
        if (!w) return false;
        dbLoan(i, w).then(done("Uitgeleend."));
      }
    );
  },

  del(id) {
    const i = items.find(x => x.id === id);
    if (!i) return;

    sheet("Voorwerp verwijderen?",
      extras
        ? E(i.name) + " gaat naar de prullenbak. Je kunt het 30 dagen lang terugzetten."
        : E(i.name) + " wordt uit je inventaris gehaald, met de bijbehorende bestanden.",
      [],
      "Verwijderen",
      () => {
        dbDelItem(id).then(done(extras ? "Voorwerp naar de prullenbak verplaatst." : "Voorwerp verwijderd."));
      }
    );
  },

  addloc() {
    sheet("Nieuwe locatie", "Bijvoorbeeld Garage – Kast 1.",
      [{ n: "n", l: "Naam", r: 1 }],
      "Toevoegen",
      d => {
        const n = d.n.trim().slice(0, 80);
        if (!n) return false;

        if (locs.some(l => l.toLowerCase() === n.toLowerCase())) {
          toast("Deze locatie bestaat al.");
          return false;
        }

        dbAddLoc(n).then(done("Locatie toegevoegd."));
      }
    );
  },

  delloc(id, n) {
    const c = items.filter(i => i.location === n).length;

    if (c) {
      toast(c === 1
        ? "Er ligt nog 1 voorwerp op deze locatie."
        : "Er liggen nog " + c + " voorwerpen op deze locatie.");
      return;
    }

    if (boxes.some(b => b.location_id === locId[n])) {
      toast("Er staat nog een doos op deze locatie.");
      return;
    }

    if (trash.some(i => i.location === n)) {
      toast("In de prullenbak liggen nog voorwerpen van deze locatie. Zet ze terug of verwijder ze definitief.");
      return;
    }

    sheet("Locatie verwijderen?",
      E(n) + " wordt uit je lijst gehaald.",
      [],
      "Verwijderen",
      () => {
        dbDelLoc(n).then(done("Locatie verwijderd."));
      }
    );
  },

  rminv(id) {
    dbDelInvite(id).then(done("Uitnodiging ingetrokken."));
  },

  pedit() {
    pe = true;
    render();
    pageTop();
  },

  pcancel() {
    pe = false;
    render();
  },

  go(id, n) {
    // Vanaf een andere pagina wil je alles op die plek zien, zonder een eerder gekozen filter.
    if (location.hash !== "#spullen") filterBy = "";
    q = n;
    if (location.hash === "#spullen") {
      render();
      const street = document.querySelector('.streets [aria-pressed="true"]');
      if (street) {
        street.focus({ preventScroll: true });
        street.scrollIntoView({ block: "nearest", inline: "center" });
      }
    }
    else location.hash = "#spullen";
  }
};

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]");
  if (!b) return;

  e.stopPropagation();

  const f = A[b.dataset.a];
  f && f(b.dataset.id, b.dataset.n);
});

/* Kaarten met role="button" ook met Enter en spatie bedienen */
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  if (!e.target.matches('[role="button"][data-a]')) return;

  e.preventDefault();
  e.target.click();
});
