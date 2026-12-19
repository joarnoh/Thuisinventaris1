
/* Pagina: QR-code scannen */

let qrCameraScanner = null;
let qrCameraStarting = false;

V.scan = function () {
  return `
    <div class="top">
      <h1>Scan QR</h1>
      <p>Vind een voorwerp via de QR-code.</p>
    </div>

    <div class="card panel" style="margin-top:24px">
      <div class="qr-camera-only">
        <p style="margin-top:0;color:var(--muted)">
          Richt de camera op de QR-code van een voorwerp.
        </p>

        <div id="qr-reader" style="width:100%;overflow:hidden;border-radius:16px"></div>

        <button type="button" class="b1 full" id="qr-camera-start">
          Camera starten
        </button>

        <button type="button" class="b2 full" id="qr-camera-stop" style="display:none;margin-top:8px">
          Camera stoppen
        </button>

        <p id="qr-camera-message" style="color:var(--muted);font-size:13px"></p>
      </div>

      <p style="color:var(--muted)">
        Of typ de code handmatig:
      </p>

      <form id="scn">
        <label>
          QR-code
          <input id="qr" placeholder="Bijvoorbeeld QR2" required>
        </label>
        <button class="b1 full">Zoeken</button>
      </form>

      <div id="res"></div>
    </div>

    <style>
      .qr-camera-only { display:none; }

      @media (max-width:700px) {
        .qr-camera-only { display:block; }
        #qr-reader { margin:12px 0; }
        #qr-reader video { border-radius:16px; }
      }
    </style>
  `;
};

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

/* Camera starten en QR-code uitlezen */
document.addEventListener("click", async e => {
  const startButton = e.target.closest("#qr-camera-start");
  const stopButton = e.target.closest("#qr-camera-stop");

  if (stopButton) {
    await stopQrCamera();
    return;
  }

  if (!startButton || qrCameraStarting || qrCameraScanner) return;

  const message = document.querySelector("#qr-camera-message");
  const reader = document.querySelector("#qr-reader");

  if (!window.Html5Qrcode) {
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
    const scanner = new Html5Qrcode("qr-reader");
    qrCameraScanner = scanner;

    await scanner.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 240, height: 240 }
      },
      async decodedText => {
        const input = document.querySelector("#qr");

        if (input) {
          input.value = decodedText.trim();
          await stopQrCamera();

          const form = document.querySelector("#scn");
          if (form) form.requestSubmit();
        }
      },
      () => {}
    );

    if (qrCameraScanner === scanner) {
      message.textContent = "Richt je camera op een QR-code.";
      startButton.style.display = "none";
      document.querySelector("#qr-camera-stop").style.display = "";
    }
  } catch (error) {
    await stopQrCamera();
    message.textContent = "Camera starten lukt niet. Controleer de cameratoestemming van je browser.";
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
