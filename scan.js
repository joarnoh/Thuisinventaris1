
/* Pagina: QR-, EAN- en ISBN-codes scannen */

let qrCameraScanner = null;
let qrCameraStarting = false;

V.scan = function () {
  return `
    <div class="top">
      <h1>Scannen</h1>
      <p>Scan een eigen QR-code, een productbarcode of de barcode van een boek.</p>
    </div>

    <div class="card panel" style="margin-top:24px">
      <div class="qr-camera-only">
        <p style="margin-top:0;color:var(--muted)">
          Gebruik de achtercamera. Houd de hele barcode in beeld, met wat ruimte links en rechts. Tik eventueel op de barcode om scherp te stellen.
        </p>

        <div id="qr-reader" style="width:100%;overflow:hidden;border-radius:16px"></div>

        <button type="button" class="b1 full" id="qr-camera-start">
          Camera starten
        </button>

        <button type="button" class="b2 full" id="qr-camera-stop" style="display:none;margin-top:8px">
          Camera stoppen
        </button>

        <p id="qr-camera-message" style="color:var(--muted);font-size:13px" role="status"></p>
      </div>

      <p style="color:var(--muted)">
        Of typ de QR-code, EAN of ISBN handmatig:
      </p>

      <form id="scn">
        <label>
          QR-code / EAN / ISBN
          <input id="qr" placeholder="Bijvoorbeeld QR2 of 978..." autocomplete="off" required>
        </label>
        <button class="b1 full">Code verwerken</button>
      </form>

      <div id="res"></div>
    </div>

    <style>
      .qr-camera-only { display:block; }
      #qr-reader { margin:12px 0; min-height:180px; }
      #qr-reader video { width:100%; border-radius:16px; object-fit:cover; }
      #qr-reader__dashboard_section_csr button { margin:6px; }
    </style>
  `;
};

/*
 * Verwerk automatisch het type code:
 * - Eigen QR-code: zoek het bestaande voorwerp.
 * - ISBN-13 (978/979) of ISBN-10: open een boekformulier en haal boekgegevens op.
 * - Overige EAN: open een voorwerpformulier en haal productgegevens op.
 */
async function handleInventoryScan(rawValue) {
  const raw = String(rawValue || "").trim();
  const compact = raw.replace(/[\s-]/g, "");
  const isIsbn13 = /^(978|979)\d{10}$/.test(compact);
  const isIsbn10 = /^\d{9}[\dX]$/i.test(compact);
  const isEan = /^(?:\d{8}|\d{12,14})$/.test(compact);

  if (isIsbn13 || isIsbn10) {
    const existing = items.find(function (item) {
      return String(item.isbn || "").replace(/[-\s]/g, "") === compact ||
        (isIsbn13 && String(item.ean || "").replace(/[-\s]/g, "") === compact);
    });

    if (existing) {
      openItemDetails(existing.id);
      toast("Dit boek staat al in je inventaris.");
      return;
    }

    if (typeof openItemEditor !== "function" || typeof lookupIsbn !== "function") {
      toast("De boekfunctie kon niet worden geladen. Vernieuw de pagina.");
      return;
    }

    openItemEditor(null);
    const editor = document.querySelector("#item-editor");
    if (!editor) return;

    editor.elements.isbn.value = compact.toUpperCase();
    if (isIsbn13) editor.elements.ean.value = compact;
    await lookupIsbn(editor);
    return;
  }

  if (isEan) {
    const existing = items.find(function (item) {
      return String(item.ean || "").replace(/[-\s]/g, "") === compact;
    });

    if (existing) {
      openItemDetails(existing.id);
      toast("Dit product staat al in je inventaris.");
      return;
    }

    if (typeof openItemEditor !== "function" || typeof lookupEan !== "function") {
      toast("De productfunctie kon niet worden geladen. Vernieuw de pagina.");
      return;
    }

    openItemEditor(null);
    const editor = document.querySelector("#item-editor");
    if (!editor) return;

    editor.elements.ean.value = compact;
    await lookupEan(editor);
    return;
  }

  const code = raw.toLowerCase();
  const item = items.find(function (entry) {
    return String(entry.qr || "").toLowerCase() === code;
  });

  const result = document.querySelector("#res");
  if (result) {
    result.innerHTML = item
      ? '<div class="note">Gevonden: <strong>' + E(item.name) + '</strong><br>' + E(item.location) + '</div><button class="b2" data-a="detail" data-id="' + E(item.id) + '">Bekijk voorwerp</button>'
      : '<div class="note">Geen voorwerp gevonden met deze QR-code. Controleer de code of voeg het voorwerp eerst toe.</div>';
  }
}

/* Camera netjes afsluiten */
async function stopQrCamera() {
  if (!qrCameraScanner) return;

  const scanner = qrCameraScanner;
  qrCameraScanner = null;

  try {
    await scanner.stop();
    scanner.clear();
  } catch (e) {
    // Camera was mogelijk al gestopt.
  }

  const stopButton = document.querySelector("#qr-camera-stop");
  const startButton = document.querySelector("#qr-camera-start");

  if (stopButton) stopButton.style.display = "none";
  if (startButton) startButton.style.display = "";
}

/* Camera starten met QR- en gangbare barcodeformaten */
document.addEventListener("click", async e => {
  const startButton = e.target.closest("#qr-camera-start");
  const stopButton = e.target.closest("#qr-camera-stop");

  if (stopButton) {
    await stopQrCamera();
    return;
  }

  if (!startButton || qrCameraStarting || qrCameraScanner) return;

  const message = document.querySelector("#qr-camera-message");

  if (!window.Html5Qrcode || !window.Html5QrcodeSupportedFormats) {
    message.textContent = "De scanner kon niet worden geladen. Vernieuw de pagina.";
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    message.textContent = "Camera niet beschikbaar. Gebruik HTTPS en controleer je browser.";
    return;
  }

  qrCameraStarting = true;
  startButton.disabled = true;
  message.textContent = "Camera wordt gestart...";

  try {
    const formats = window.Html5QrcodeSupportedFormats;
    const scanner = new Html5Qrcode("qr-reader", {
      formatsToSupport: [
        formats.QR_CODE,
        formats.EAN_13,
        formats.EAN_8,
        formats.UPC_A,
        formats.UPC_E,
        formats.CODE_128,
        formats.CODE_39,
        formats.ITF
      ].filter(function (format) { return format !== undefined; })
    });
    qrCameraScanner = scanner;

    await scanner.start(
      { facingMode: "environment" },
      {
        // Gebruik het volledige camerabeeld: lange 1D-streepjescodes
        // worden vaak niet herkend wanneer ze door een klein qrbox worden afgesneden.
        fps: 20,
        disableFlip: false,
        aspectRatio: 1.777778,
        videoConstraints: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      },
      async decodedText => {
        await stopQrCamera();
        const input = document.querySelector("#qr");
        if (input) input.value = decodedText.trim();
        await handleInventoryScan(decodedText);
      },
      () => {}
    );

    if (qrCameraScanner === scanner) {
      message.textContent = "Richt de camera op een QR-code of streepjescode.";
      startButton.style.display = "none";
      const stopButton = document.querySelector("#qr-camera-stop");
      if (stopButton) stopButton.style.display = "";
    }
  } catch (error) {
    await stopQrCamera();
    console.error("Barcode scanner kon niet starten:", error);
    message.textContent = error && error.name === "NotAllowedError"
      ? "Geen cameratoegang. Geef deze website toestemming voor de camera in je browser."
      : "Camera starten lukt niet. Controleer de cameratoestemming en probeer de camera opnieuw.";
  } finally {
    qrCameraStarting = false;

    if (startButton.isConnected) {
      startButton.disabled = false;
    }
  }
});

/* Camera stoppen als je de pagina verlaat of de app verbergt */
window.addEventListener("hashchange", stopQrCamera);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopQrCamera();
});
window.addEventListener("pagehide", stopQrCamera);
