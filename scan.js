/* Native-first barcode scanner with ZXing browser fallback. */
let qrSession = null;
let qrStarting = false;
let qrStartVersion = 0;
let qrCameraBusy = false;
let qrFacingMode = "environment";
let qrZxingPromise = null;
let qrLastNoCodeNotice = 0;
let qrZoomRange = null;

const QR_NATIVE_FORMATS = [
  "qr_code", "ean_13", "ean_8", "upc_a", "upc_e",
  "code_128", "code_39", "code_93", "codabar",
  "itf", "data_matrix", "aztec", "pdf417"
];

function ensureZXing() {
  if (window.ZXingBrowser && window.ZXingBrowser.BrowserMultiFormatReader) {
    return Promise.resolve(window.ZXingBrowser);
  }
  if (qrZxingPromise) return qrZxingPromise;

  qrZxingPromise = new Promise(function (resolve, reject) {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@zxing/browser@0.2.1/umd/zxing-browser.min.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = function () {
      if (window.ZXingBrowser && window.ZXingBrowser.BrowserMultiFormatReader) {
        resolve(window.ZXingBrowser);
      } else {
        qrZxingPromise = null;
        reject(new Error("De ZXing-scanner is geladen, maar niet beschikbaar."));
      }
    };
    script.onerror = function () {
      qrZxingPromise = null;
      reject(new Error("De compatibiliteitsscanner kon niet worden geladen. Controleer je internetverbinding."));
    };
    document.head.appendChild(script);
  });

  return qrZxingPromise;
}

async function createNativeDetector() {
  if (!("BarcodeDetector" in window) ||
      typeof window.BarcodeDetector.getSupportedFormats !== "function") {
    return null;
  }

  try {
    const supported = await window.BarcodeDetector.getSupportedFormats();
    const formats = QR_NATIVE_FORMATS.filter(function (format) {
      return supported.includes(format);
    });

    // A native engine is only selected when it can read both QR and retail EAN-13.
    if (!formats.includes("qr_code") || !formats.includes("ean_13")) return null;

    return new window.BarcodeDetector({ formats: formats });
  } catch (error) {
    console.warn("Native BarcodeDetector niet beschikbaar:", error);
    return null;
  }
}

V.scan = function () {
  return [
    '<div class="top"><h1>Scannen</h1><p>Scan QR-codes, productbarcodes en boeken rechtstreeks met je camera.</p></div>',
    '<section class="card scan-panel">',
      '<div class="scan-heading"><span class="scan-live-dot" data-state="idle"></span><strong>Thuisinventaris scanner</strong><span class="scan-heading-note">QR · EAN · ISBN</span></div>',
      '<div class="scan-viewport">',
        '<video id="qr-video" autoplay muted playsinline disablepictureinpicture></video>',
        '<div class="scan-overlay" aria-hidden="true"><div class="scan-frame"><i></i><b></b></div></div>',
        '<div class="scan-camera-placeholder" id="qr-camera-placeholder"><span>Camera staat uit</span><small>Druk op Camera starten om een barcode te scannen.</small></div>',
      '</div>',
      '<p id="qr-camera-message" class="scan-status" data-state="info" role="status" aria-live="polite">De scanner gebruikt waar mogelijk de ingebouwde scanner van je browser en anders ZXing.</p>',
      '<div class="scan-controls">',
        '<button type="button" class="b1" id="qr-camera-start">Camera starten</button>',
        '<button type="button" class="b2" id="qr-camera-stop" hidden>Stoppen</button>',
        '<button type="button" class="b2" id="qr-camera-flash" hidden aria-pressed="false">Zaklamp aan</button>',
        '<button type="button" class="b2" id="qr-camera-switch" hidden>Camera wisselen</button>',
      '</div>',
      '<label class="scan-zoom" id="qr-camera-zoom-wrap" hidden><span>Camera-zoom <output id="qr-camera-zoom-value">1×</output></span><input id="qr-camera-zoom" type="range" min="1" max="1" step="0.1" value="1"></label>',
      '<div id="res" class="scan-result-area" aria-live="polite"></div>',
      '<div class="scan-divider"><span>Of scan een foto</span></div>',
      '<label class="scan-upload">Kies een foto van een barcode<input id="scan-image" type="file" accept="image/*"></label>',
      '<div class="scan-divider"><span>Of voer de code handmatig in</span></div>',
      '<form id="scn" class="scan-manual">',
        '<label for="qr">QR-code, EAN of ISBN</label>',
        '<input id="qr" name="code" placeholder="Bijvoorbeeld 8712345678901" autocomplete="off" autocapitalize="characters" required>',
        '<button class="b2 full" type="submit">Code verwerken</button>',
      '</form>',
      '<p class="scan-footnote">Houd de volledige barcode in beeld, recht voor de camera en met voldoende licht. De scanner probeert automatisch opnieuw scherp te stellen.</p>',
    '</section>',
    '<style>',
      '.scan-panel{max-width:680px;margin:22px auto 0;padding:18px;overflow:hidden}',
      '.scan-heading{display:flex;align-items:center;gap:9px;margin:0 2px 14px;font-size:15px}',
      '.scan-live-dot{width:9px;height:9px;border-radius:50%;background:#8b929b;display:inline-block;flex:none}',
      '.scan-live-dot[data-state="active"]{background:#20a15a}',
      '.scan-live-dot[data-state="error"]{background:#d64b45}',
      '.scan-heading-note{margin-left:auto;color:var(--muted);font-size:12px}',
      '.scan-viewport{position:relative;overflow:hidden;border-radius:20px;background:#090a0d;min-height:260px;display:grid;place-items:center}',
      '#qr-video{display:block;width:100%;height:min(56vh,520px);height:min(56dvh,520px);min-height:260px;object-fit:contain;background:#090a0d}',
      '.scan-camera-placeholder[hidden]{display:none!important}',
      '.scan-camera-placeholder{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;padding:24px;text-align:center;color:#fff;pointer-events:none}',
      '.scan-camera-placeholder span{font-size:16px;font-weight:650}',
      '.scan-camera-placeholder small{max-width:28ch;color:rgba(255,255,255,.72);font-size:13px}',
      '.scan-overlay{position:absolute;inset:0;pointer-events:none;display:flex;align-items:center;justify-content:center}',
      '.scan-frame{position:relative;width:86%;height:34%;min-height:92px;max-height:180px;border:1.5px solid rgba(255,255,255,.78);border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.10),0 0 24px rgba(0,0,0,.12) inset}',
      '.scan-frame:before,.scan-frame:after,.scan-frame i:before,.scan-frame i:after{content:"";position:absolute;width:22px;height:22px;border-color:#fff;border-style:solid}',
      '.scan-frame:before{top:-2px;left:-2px;border-width:3px 0 0 3px;border-radius:9px 0 0 0}',
      '.scan-frame:after{top:-2px;right:-2px;border-width:3px 3px 0 0;border-radius:0 9px 0 0}',
      '.scan-frame i:before{bottom:-2px;left:-2px;border-width:0 0 3px 3px;border-radius:0 0 0 9px}',
      '.scan-frame i:after{bottom:-2px;right:-2px;border-width:0 3px 3px 0;border-radius:0 0 9px 0}',
      '.scan-frame b{position:absolute;left:4%;right:4%;height:2px;top:50%;background:#63d8ff;box-shadow:0 0 9px #63d8ff;animation:scanline 2.2s ease-in-out infinite}',
      '@keyframes scanline{0%,100%{transform:translateY(-34px);opacity:.35}50%{transform:translateY(34px);opacity:1}}',
      '.scan-status{margin:13px 2px 10px;padding:11px 13px;border-radius:13px;background:var(--bg);color:var(--muted);font-size:13px;line-height:1.45;overflow-wrap:anywhere}',
      '.scan-status[data-state="success"]{color:#16834a;background:rgba(22,131,74,.09)}',
      '.scan-status[data-state="warning"]{color:#9a6500;background:rgba(201,145,24,.12)}',
      '.scan-status[data-state="error"]{color:#b42318;background:rgba(180,35,24,.09)}',
      '.scan-controls{display:flex;gap:8px;flex-wrap:wrap}',
      '.scan-controls button{flex:1;min-width:120px;min-height:46px}',
      '.scan-controls button[hidden],.scan-zoom[hidden]{display:none!important}',
      '.scan-result-area:empty{display:none}',
      '.scan-result-card{margin-top:12px;padding:14px 15px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}',
      '.scan-result-card strong{display:block;font-size:15px}',
      '.scan-result-card p{margin:5px 0 0;color:var(--muted);font-size:13px;overflow-wrap:anywhere}',
      '.scan-result-card code{display:inline-block;margin-top:8px;font-size:12px;color:var(--muted);overflow-wrap:anywhere}',
      '.scan-divider{display:flex;align-items:center;gap:12px;margin:19px 0 12px;color:var(--muted);font-size:12px}',
      '.scan-divider:before,.scan-divider:after{content:"";height:1px;background:var(--line);flex:1}',
      '.scan-upload{display:block;padding:13px 15px;border:1px solid var(--line);border-radius:14px;color:var(--text);font-size:14px}',
      '.scan-upload input{display:block;width:100%;margin-top:8px;font-size:13px}',
      '.scan-manual label{font-size:13px}',
      '.scan-manual input{display:block;width:100%;margin:6px 0 10px;padding:13px 14px;border:1px solid var(--line);border-radius:13px;background:var(--bg);font-size:16px}',
      '.scan-zoom{display:block;padding:12px 2px 2px;color:var(--muted);font-size:13px}',
      '.scan-zoom span{display:flex;justify-content:space-between;margin-bottom:5px}',
      '.scan-zoom input{display:block;width:100%;accent-color:var(--text)}',
      '.scan-footnote{margin:14px 2px 0;color:var(--muted);font-size:12px;line-height:1.45}',
      '@media(max-width:700px){.scan-panel{padding:12px;border-radius:20px}.scan-viewport{min-height:230px}.scan-frame{width:90%}.scan-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.scan-controls button{min-width:0;width:100%;padding-left:8px;padding-right:8px}#qr-video{height:min(52vh,440px);height:min(52dvh,440px);min-height:230px}}',
    '</style>'
  ].join('');
};

function setScanStatus(message, state) {
  const el = document.querySelector("#qr-camera-message");
  if (el) {
    el.textContent = message;
    el.dataset.state = state || "info";
  }
  const dot = document.querySelector(".scan-live-dot");
  if (dot) dot.dataset.state = state === "error" ? "error" : (state === "success" ? "active" : "idle");
}

function showScanResult(title, message, state, code) {
  const el = document.querySelector("#res");
  if (!el) return;
  if (!title) {
    el.innerHTML = "";
    return;
  }
  el.innerHTML =
    '<div class="scan-result-card" data-state="' + E(state || "info") + '">' +
      "<strong>" + E(title) + "</strong>" +
      "<p>" + E(message || "") + "</p>" +
      (code ? "<code>" + E(code) + "</code>" : "") +
    "</div>";
}

function normalizeScanCode(value) {
  return String(value || "").trim().replace(/[\s-]/g, "").toUpperCase();
}

function classifyScanCode(value) {
  const code = normalizeScanCode(value);
  if (/^(978|979)\d{10}$/.test(code)) return { type: "ISBN-13", code: code, book: true };
  if (/^\d{9}[\dX]$/.test(code)) return { type: "ISBN-10", code: code, book: true };
  if (/^(?:\d{8}|\d{12,14})$/.test(code)) return { type: "EAN / UPC", code: code, product: true };
  return { type: "QR-code", code: String(value || "").trim(), qr: true };
}

async function handleInventoryScan(rawValue) {
  const raw = String(rawValue || "").trim();
  const detected = classifyScanCode(raw);
  if (!raw) {
    showScanResult("Geen code ingevoerd", "Vul een QR-code, EAN of ISBN in.", "warning");
    setScanStatus("Wacht op een code.", "warning");
    return;
  }

  if (detected.book) {
    setScanStatus(detected.type + " gelezen. Boekgegevens zoeken…", "success");
    const existing = items.find(function (item) {
      return normalizeScanCode(item.isbn || "") === detected.code ||
        normalizeScanCode(item.ean || "") === detected.code;
    });
    if (existing) {
      showScanResult("Boek al in je inventaris", existing.name + " · " + (existing.location || "Locatie onbekend"), "success", detected.code);
      openItemDetails(existing.id);
      return;
    }
    if (typeof openItemEditor !== "function" || typeof lookupIsbn !== "function") {
      showScanResult("Boekscanner niet beschikbaar", "Vernieuw de pagina en probeer opnieuw.", "error", detected.code);
      setScanStatus("De boekfunctie kon niet worden geladen.", "error");
      return;
    }
    openItemEditor(null);
    const editor = document.querySelector("#item-editor");
    if (!editor) {
      showScanResult("Boekformulier niet geopend", "Maak eerst een opslaglocatie aan en probeer opnieuw.", "warning", detected.code);
      return;
    }
    editor.elements.isbn.value = detected.code;
    if (detected.code.length === 13) editor.elements.ean.value = detected.code;
    await lookupIsbn(editor);
    const lookupStatus = editor.querySelector("#lookup-status");
    const message = lookupStatus ? lookupStatus.textContent : "Controleer de boekgegevens en vul ontbrekende gegevens aan.";
    const found = /gevonden via/i.test(message);
    showScanResult(found ? "Boek herkend" : "ISBN gelezen, boek niet gevonden", message, found ? "success" : "warning", detected.code);
    setScanStatus(found ? "Boek herkend. Controleer de gegevens in het formulier." : "ISBN gelezen, maar geen boekrecord gevonden.", found ? "success" : "warning");
    return;
  }

  if (detected.product) {
    setScanStatus(detected.type + " gelezen. Productgegevens zoeken…", "success");
    const existing = items.find(function (item) {
      return normalizeScanCode(item.ean || "") === detected.code;
    });
    if (existing) {
      showScanResult("Product al in je inventaris", existing.name + " · " + (existing.location || "Locatie onbekend"), "success", detected.code);
      openItemDetails(existing.id);
      return;
    }
    if (typeof openItemEditor !== "function" || typeof lookupEan !== "function") {
      showScanResult("Productscanner niet beschikbaar", "Vernieuw de pagina en probeer opnieuw.", "error", detected.code);
      setScanStatus("De productfunctie kon niet worden geladen.", "error");
      return;
    }
    openItemEditor(null);
    const editor = document.querySelector("#item-editor");
    if (!editor) {
      showScanResult("Productformulier niet geopend", "Maak eerst een opslaglocatie aan en probeer opnieuw.", "warning", detected.code);
      return;
    }
    editor.elements.ean.value = detected.code;
    await lookupEan(editor);
    const lookupStatus = editor.querySelector("#lookup-status");
    const message = lookupStatus ? lookupStatus.textContent : "Vul de productgegevens handmatig in.";
    const found = /gegevens gevonden/i.test(message);
    showScanResult(found ? "Product herkend" : "Barcode gelezen, product niet gevonden", message, found ? "success" : "warning", detected.code);
    setScanStatus(found ? "Product herkend. Controleer de gegevens in het formulier." : "Barcode gelezen, maar geen productrecord gevonden. Je kunt het product zelf invoeren.", found ? "success" : "warning");
    return;
  }

  const item = items.find(function (entry) {
    return String(entry.qr || "").trim().toLowerCase() === raw.toLowerCase();
  });
  if (item) {
    showScanResult("Voorwerp gevonden", item.name + " · " + (item.location || "Locatie onbekend"), "success", raw);
    setScanStatus("Eigen QR-code herkend.", "success");
    openItemDetails(item.id);
  } else {
    showScanResult("QR-code gelezen, maar niet bekend", "Deze code hoort nog niet bij een voorwerp in jouw inventaris. Voeg eerst een voorwerp toe of controleer de code.", "warning", raw);
    setScanStatus("QR-code gelezen, maar niet gekoppeld aan je inventaris.", "warning");
  }
}

function getCameraTrack(session) {
  return session && session.stream && session.stream.getVideoTracks
    ? session.stream.getVideoTracks()[0] || null
    : null;
}

function stopMediaStream(stream) {
  if (!stream || !stream.getTracks) return;
  stream.getTracks().forEach(function (track) {
    try { track.stop(); } catch (error) {}
  });
}

function updateScannerButtons(active) {
  const start = document.querySelector("#qr-camera-start");
  const stop = document.querySelector("#qr-camera-stop");
  const flash = document.querySelector("#qr-camera-flash");
  const change = document.querySelector("#qr-camera-switch");
  const placeholder = document.querySelector("#qr-camera-placeholder");
  const zoomWrap = document.querySelector("#qr-camera-zoom-wrap");

  if (start) {
    start.hidden = !!active;
    start.disabled = false;
    start.textContent = "Camera starten";
  }
  if (stop) stop.hidden = !active;
  if (flash && !active) {
    flash.hidden = true;
    flash.textContent = "Zaklamp aan";
    flash.setAttribute("aria-pressed", "false");
  }
  if (change && !active) change.hidden = true;
  if (placeholder) placeholder.hidden = !!active;
  if (zoomWrap && !active) zoomWrap.hidden = true;
}

async function stopQrCamera() {
  qrStartVersion += 1;
  qrStarting = false;
  qrCameraBusy = false;

  const session = qrSession;
  qrSession = null;

  if (session) {
    session.active = false;
    if (session.raf) cancelAnimationFrame(session.raf);
    if (session.controls && typeof session.controls.stop === "function") {
      try { await Promise.resolve(session.controls.stop()); } catch (error) {}
    }
    stopMediaStream(session.stream);
  }

  const video = document.querySelector("#qr-video");
  if (video) {
    try { video.pause(); } catch (error) {}
    video.srcObject = null;
  }

  updateScannerButtons(false);
  return true;
}

function getCameraConstraints() {
  return {
    audio: false,
    video: {
      facingMode: { ideal: qrFacingMode },
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: { ideal: 30, max: 30 }
    }
  };
}

async function requestCameraStream() {
  const attempts = [
    getCameraConstraints(),
    { audio: false, video: { facingMode: { ideal: qrFacingMode } } },
    { audio: false, video: true }
  ];
  let lastError = null;

  for (let index = 0; index < attempts.length; index += 1) {
    try {
      return await navigator.mediaDevices.getUserMedia(attempts[index]);
    } catch (error) {
      lastError = error;
      if (error && (error.name === "NotAllowedError" ||
                    error.name === "SecurityError" ||
                    error.name === "NotReadableError" ||
                    error.name === "AbortError")) {
        throw error;
      }
    }
  }
  throw lastError || new Error("Geen camera beschikbaar.");
}

async function waitForVideo(video) {
  if (video.readyState >= 1 && video.videoWidth > 0) return;
  await new Promise(function (resolve, reject) {
    let timer = setTimeout(function () {
      cleanup();
      reject(new Error("De camera geeft geen beeld. Controleer of een andere app de camera gebruikt."));
    }, 9000);
    function done() {
      if (!video.videoWidth) return;
      cleanup();
      resolve();
    }
    function cleanup() {
      clearTimeout(timer);
      video.removeEventListener("loadedmetadata", done);
      video.removeEventListener("resize", done);
    }
    video.addEventListener("loadedmetadata", done);
    video.addEventListener("resize", done);
    done();
  });
}

async function prepareCameraFeatures(session) {
  const track = getCameraTrack(session);
  if (!track) return;

  let capabilities = null;
  try {
    capabilities = track.getCapabilities ? track.getCapabilities() : null;
  } catch (error) {}

  const flash = document.querySelector("#qr-camera-flash");
  if (flash && capabilities && capabilities.torch) {
    flash.hidden = false;
    session.torchSupported = true;
  }

  // Ask for continuous autofocus where the device/browser exposes it.
  try {
    if (capabilities && Array.isArray(capabilities.focusMode) &&
        capabilities.focusMode.includes("continuous")) {
      await track.applyConstraints({ advanced: [{ focusMode: "continuous" }] });
    }
  } catch (error) {
    console.debug("Continue autofocus niet instelbaar:", error);
  }

  const zoomWrap = document.querySelector("#qr-camera-zoom-wrap");
  const zoomInput = document.querySelector("#qr-camera-zoom");
  const zoomOutput = document.querySelector("#qr-camera-zoom-value");
  if (zoomWrap && zoomInput && capabilities && capabilities.zoom &&
      Number(capabilities.zoom.max) > Number(capabilities.zoom.min)) {
    qrZoomRange = capabilities.zoom;
    zoomInput.min = String(capabilities.zoom.min);
    zoomInput.max = String(capabilities.zoom.max);
    zoomInput.step = String(capabilities.zoom.step || 0.1);
    let current = Number(capabilities.zoom.min);
    try {
      const settings = track.getSettings && track.getSettings();
      if (settings && Number.isFinite(settings.zoom)) current = settings.zoom;
    } catch (error) {}
    zoomInput.value = String(current);
    if (zoomOutput) zoomOutput.textContent = current.toFixed(1) + "×";
    zoomWrap.hidden = false;
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter(function (device) { return device.kind === "videoinput"; });
    const switchButton = document.querySelector("#qr-camera-switch");
    if (switchButton && videoInputs.length > 1) switchButton.hidden = false;
  } catch (error) {}
}

async function handleDecodedValue(value, source) {
  const text = String(value || "").trim();
  if (!text || qrCameraBusy) return;
  qrCameraBusy = true;
  showScanResult("Code gelezen", "De code is gevonden via " + source + ". Gegevens worden verwerkt…", "success", text);
  setScanStatus("Code gelezen. Herkenning wordt verwerkt…", "success");
  await stopQrCamera();
  qrCameraBusy = true;

  try {
    await handleInventoryScan(text);
  } catch (error) {
    console.error("Verwerken van de gescande code is mislukt:", error);
    showScanResult("Code gelezen, verwerken mislukt", "De code is wel gelezen, maar kon niet worden verwerkt. Probeer het opnieuw of voer de code handmatig in.", "error", text);
    setScanStatus("De code is gelezen, maar verwerken is niet gelukt.", "error");
  } finally {
    qrCameraBusy = false;
  }
}

function notifyNoCode(session, message) {
  const now = Date.now();
  if (now - qrLastNoCodeNotice < 7000 || qrSession !== session || !session.active) return;
  qrLastNoCodeNotice = now;
  setScanStatus(message || "Aan het scannen… houd de volledige barcode in beeld en beweeg rustig tot hij scherp is.", "info");
}

async function startZXingOnVideo(session, reason) {
  if (!session || qrSession !== session || !session.active || session.zxingStarting) return;
  session.zxingStarting = true;
  if (session.raf) {
    cancelAnimationFrame(session.raf);
    session.raf = null;
  }

  try {
    const ZXingBrowser = await ensureZXing();
    if (qrSession !== session || !session.active) return;

    session.mode = "zxing";
    session.reader = new ZXingBrowser.BrowserMultiFormatReader();
    setScanStatus(reason || "De compatibiliteitsscanner wordt gestart…", "info");

    const controls = await session.reader.decodeFromVideoElement(
      session.video,
      function (result, error) {
        if (qrSession !== session || !session.active) return;
        if (result) {
          const value = typeof result.getText === "function" ? result.getText() : result.text;
          handleDecodedValue(value, "ZXing");
        } else {
          notifyNoCode(session);
        }
      }
    );

    if (qrSession !== session || !session.active) {
      try { controls.stop(); } catch (error) {}
      return;
    }
    session.controls = controls;
    session.detector = null;
    session.stream = session.video.srcObject || session.stream;
    setScanStatus("Scanner actief · ZXing compatibiliteitsscanner. Richt de camera op een barcode.", "info");
  } catch (error) {
    console.error("ZXing kon niet starten:", error);
    if (qrSession === session && session.active && session.detector && session.detectionErrors < 3) {
      // De tweede scanner is niet beschikbaar: ga door met de ingebouwde scanner.
      session.mode = "native";
      setScanStatus("Scanner actief · ingebouwde scanner. Houd de volledige barcode scherp in beeld.", "info");
      startNativeDetection(session);
    } else if (qrSession === session && session.active) {
      setScanStatus(error && error.message ? error.message : "De compatibiliteitsscanner kon niet starten.", "error");
    }
  } finally {
    session.zxingStarting = false;
  }
}

function startNativeDetection(session) {
  async function frame(timestamp) {
    if (qrSession !== session || !session.active) return;
    session.raf = requestAnimationFrame(frame);

    if (timestamp - session.lastFrame < 110 || session.processing ||
        session.video.readyState < 2 || !session.detector) {
      return;
    }

    session.lastFrame = timestamp;
    session.processing = true;

    try {
      const results = await session.detector.detect(session.video);
      session.detectionErrors = 0;
      if (results && results.length) {
        const first = results.find(function (item) { return item.rawValue; });
        if (first) {
          await handleDecodedValue(first.rawValue, "de ingebouwde scanner");
          return;
        }
      }
    } catch (error) {
      session.detectionErrors = (session.detectionErrors || 0) + 1;
      console.warn("Native barcode detectie mislukt:", error);
      if (session.detectionErrors >= 3) {
        await startZXingOnVideo(session, "De ingebouwde scanner gaf geen bruikbaar beeld. Er wordt automatisch overgeschakeld naar ZXing…");
        return;
      }
    } finally {
      session.processing = false;
    }

    if (qrSession !== session || !session.active || session.mode !== "native") return;

    // Some browsers expose BarcodeDetector but do not decode reliably on every camera.
    // Automatically switch to the multi-format ZXing decoder after a short native attempt.
    if (!session.fallbackAttempted && Date.now() - session.startedAt > 7000) {
      session.fallbackAttempted = true;
      await startZXingOnVideo(session, "Nog geen code herkend. De tweede scanner probeert het nu…");
      return;
    }

    notifyNoCode(session);
  }

  session.raf = requestAnimationFrame(frame);
}

function cameraErrorMessage(error) {
  if (!window.isSecureContext) {
    return "Camera scannen werkt alleen via een beveiligde HTTPS-verbinding. Open de officiële website en probeer opnieuw.";
  }
  if (!error) return "De camera kon niet starten. Controleer de cameratoestemming.";
  if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
    return "Geen cameratoegang. Sta cameragebruik toe voor Thuisinventaris in de browserinstellingen en probeer opnieuw.";
  }
  if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
    return "Er is geen camera gevonden op dit apparaat.";
  }
  if (error.name === "NotReadableError" || error.name === "TrackStartError") {
    return "De camera is al in gebruik door een andere app of browserpagina. Sluit die app en probeer opnieuw.";
  }
  if (error.name === "OverconstrainedError") {
    return "Deze camera ondersteunt de gevraagde instellingen niet. Probeer een andere camera.";
  }
  return error.message || "Camera starten lukt niet. Controleer de cameratoestemming en probeer opnieuw.";
}

async function startQrCamera() {
  if (qrStarting || qrSession) return;
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    setScanStatus("Deze browser biedt geen cameratoegang. Gebruik een recente browser via HTTPS.", "error");
    return;
  }

  const attempt = ++qrStartVersion;
  qrStarting = true;
  const startButton = document.querySelector("#qr-camera-start");
  if (startButton) {
    startButton.disabled = true;
    startButton.textContent = "Camera en scanner starten…";
  }
  setScanStatus("Camera openen en beste scanner kiezen…", "info");
  showScanResult("", "", "info");

  let stream = null;
  try {
    let detector = await createNativeDetector();
    let ZXingBrowser = null;

    if (!detector) {
      setScanStatus("Compatibiliteitsscanner laden…", "info");
      ZXingBrowser = await ensureZXing();
    }
    if (attempt !== qrStartVersion) return;

    stream = await requestCameraStream();
    if (attempt !== qrStartVersion) {
      stopMediaStream(stream);
      return;
    }

    const video = document.querySelector("#qr-video");
    if (!video) {
      stopMediaStream(stream);
      return;
    }

    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.srcObject = stream;
    await video.play();
    await waitForVideo(video);

    if (attempt !== qrStartVersion) {
      stopMediaStream(stream);
      video.srcObject = null;
      return;
    }

    const session = {
      active: true,
      stream: stream,
      video: video,
      mode: detector ? "native" : "zxing",
      detector: detector,
      reader: null,
      controls: null,
      raf: null,
      startedAt: Date.now(),
      lastFrame: 0,
      processing: false,
      detectionErrors: 0,
      fallbackAttempted: false,
      zxingStarting: false,
      torchSupported: false,
      torchOn: false
    };
    qrSession = session;
    updateScannerButtons(true);
    await prepareCameraFeatures(session);

    if (qrSession !== session || !session.active) return;

    if (detector) {
      setScanStatus("Scanner actief · ingebouwde scanner. Richt de camera op een QR-code of barcode.", "info");
      startNativeDetection(session);
    } else {
      await startZXingOnVideo(session, "Scanner actief · ZXing herkent QR, EAN, UPC en andere gangbare barcodes.");
    }
  } catch (error) {
    console.error("Barcode scanner kon niet starten:", error);
    if (stream) stopMediaStream(stream);
    if (attempt === qrStartVersion) {
      qrSession = null;
      const video = document.querySelector("#qr-video");
      if (video) {
        try { video.pause(); } catch (pauseError) {}
        video.srcObject = null;
      }
      setScanStatus(cameraErrorMessage(error), "error");
      updateScannerButtons(false);
      if (startButton) {
        startButton.hidden = false;
        startButton.disabled = false;
        startButton.textContent = "Opnieuw proberen";
      }
    }
  } finally {
    if (attempt === qrStartVersion) qrStarting = false;
  }
}

async function toggleQrTorch() {
  const session = qrSession;
  const button = document.querySelector("#qr-camera-flash");
  const track = getCameraTrack(session);
  if (!session || !track || !button) return;

  const next = !session.torchOn;
  try {
    await track.applyConstraints({ advanced: [{ torch: next }] });
    session.torchOn = next;
    button.textContent = next ? "Zaklamp uit" : "Zaklamp aan";
    button.setAttribute("aria-pressed", next ? "true" : "false");
  } catch (error) {
    console.warn("Zaklamp niet beschikbaar:", error);
    setScanStatus("De zaklamp wordt niet ondersteund door deze camera.", "warning");
    button.hidden = true;
  }
}

async function changeQrCamera() {
  qrFacingMode = qrFacingMode === "environment" ? "user" : "environment";
  await stopQrCamera();
  setScanStatus(qrFacingMode === "environment" ? "Achtercamera openen…" : "Camera aan de voorkant openen…", "info");
  await startQrCamera();
}

async function applyQrZoom() {
  const session = qrSession;
  const track = getCameraTrack(session);
  const input = document.querySelector("#qr-camera-zoom");
  const output = document.querySelector("#qr-camera-zoom-value");
  if (!session || !track || !input) return;

  const zoom = Number(input.value);
  if (output) output.textContent = zoom.toFixed(1) + "×";
  try {
    await track.applyConstraints({ advanced: [{ zoom: zoom }] });
  } catch (error) {
    console.warn("Camera-zoom niet beschikbaar:", error);
    setScanStatus("Inzoomen wordt niet ondersteund door deze camera.", "warning");
  }
}

async function imageFromFile(file) {
  const dataUrl = await new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () { resolve(reader.result); };
    reader.onerror = function () { reject(new Error("De gekozen foto kon niet worden gelezen.")); };
    reader.readAsDataURL(file);
  });

  const image = new Image();
  image.decoding = "async";
  image.src = dataUrl;
  if (typeof image.decode === "function") {
    await image.decode();
  } else {
    await new Promise(function (resolve, reject) {
      image.onload = resolve;
      image.onerror = function () { reject(new Error("De gekozen foto kon niet worden geopend.")); };
    });
  }
  return image;
}

async function scanBarcodeImage(file) {
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    showScanResult("Geen afbeelding gekozen", "Kies een foto waarop de QR-code of barcode zichtbaar is.", "warning");
    return;
  }

  await stopQrCamera();
  setScanStatus("Barcode in de foto zoeken…", "info");
  const picker = document.querySelector("#scan-image");

  try {
    const image = await imageFromFile(file);
    let value = "";

    const detector = await createNativeDetector();
    if (detector) {
      try {
        const results = await detector.detect(image);
        if (results && results.length) value = results[0].rawValue || "";
      } catch (error) {
        console.debug("Native fotoscan niet gelukt; ZXing proberen.", error);
      }
    }

    if (!value) {
      const ZXingBrowser = await ensureZXing();
      const reader = new ZXingBrowser.BrowserMultiFormatReader();
      const result = await reader.decodeFromImageElement(image);
      value = typeof result.getText === "function" ? result.getText() : result.text;
    }

    if (!value) throw new Error("Geen leesbare barcode gevonden.");
    showScanResult("Barcode op foto gelezen", "De code is gevonden. Gegevens worden opgezocht…", "success", value);
    await handleInventoryScan(value);
  } catch (error) {
    console.warn("Foto kon niet worden gescand:", error);
    const message = /ZXing|scanner kon niet|laden/i.test(error && error.message || "")
      ? error.message
      : "Maak een nieuwe foto waarop de volledige barcode scherp, recht en goed verlicht zichtbaar is.";
    showScanResult("Geen barcode gevonden op deze foto", message, "warning");
    setScanStatus(message, "warning");
  } finally {
    if (picker) picker.value = "";
  }
}

document.addEventListener("click", async function (event) {
  const target = event.target;
  if (!target || !target.closest) return;

  if (target.closest("#qr-camera-start")) {
    await startQrCamera();
    return;
  }
  if (target.closest("#qr-camera-stop")) {
    await stopQrCamera();
    setScanStatus("Camera gestopt.", "info");
    return;
  }
  if (target.closest("#qr-camera-flash")) {
    await toggleQrTorch();
    return;
  }
  if (target.closest("#qr-camera-switch")) {
    await changeQrCamera();
  }
});

document.addEventListener("change", async function (event) {
  if (event.target && event.target.id === "scan-image") {
    await scanBarcodeImage(event.target.files && event.target.files[0]);
  }
  if (event.target && event.target.id === "qr-camera-zoom") {
    await applyQrZoom();
  }
});

document.addEventListener("input", function (event) {
  if (event.target && event.target.id === "qr-camera-zoom") {
    const output = document.querySelector("#qr-camera-zoom-value");
    if (output) output.textContent = Number(event.target.value).toFixed(1) + "×";
  }
});

window.addEventListener("hashchange", function () {
  if (location.hash !== "#scan") stopQrCamera();
});
document.addEventListener("visibilitychange", function () {
  if (document.hidden) stopQrCamera();
});
window.addEventListener("pagehide", stopQrCamera);
