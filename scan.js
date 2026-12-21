/* Pagina: QR-, EAN- en ISBN-scanner */

let qrCameraScanner = null;
let qrCameraStarting = false;
let qrCameraBusy = false;
let qrCameraTorchOn = false;
let qrLastNoCodeNotice = 0;
let qrLibraryPromise = null;

function ensureQrLibrary() {
  if (window.Html5Qrcode && window.Html5QrcodeSupportedFormats) return Promise.resolve();
  if (qrLibraryPromise) return qrLibraryPromise;

  qrLibraryPromise = new Promise(function (resolve, reject) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js';
    script.async = true;
    script.onload = function () {
      if (window.Html5Qrcode && window.Html5QrcodeSupportedFormats) resolve();
      else {
        qrLibraryPromise = null;
        reject(new Error('De scannerbibliotheek is niet volledig geladen. Vernieuw de pagina en probeer opnieuw.'));
      }
    };
    script.onerror = function () {
      qrLibraryPromise = null;
      reject(new Error('De scannerbibliotheek kon niet worden geladen. Controleer je internetverbinding en probeer opnieuw.'));
    };
    document.head.appendChild(script);
  });

  return qrLibraryPromise;
}

V.scan = function () {
  return [
    '<div class="top"><h1>Scannen</h1><p>Richt je camera op een QR-code of productbarcode.</p></div>',
    '<section class="card scan-panel">',
      '<div class="scan-heading"><span class="scan-live-dot"></span><strong>Products scanner</strong><span class="scan-heading-note">QR · EAN · ISBN</span></div>',
      '<div class="scan-viewport"><div id="qr-reader"></div>',
        '<div class="scan-overlay" aria-hidden="true"><div class="scan-frame"><i></i><b></b></div></div>',
      '</div>',
      '<p id="qr-camera-message" class="scan-status" data-state="info" role="status" aria-live="polite">Druk op Camera starten om te beginnen.</p>',
      '<div class="scan-controls">',
        '<button type="button" class="b1" id="qr-camera-start">Camera starten</button>',
        '<button type="button" class="b2" id="qr-camera-stop" hidden>Stoppen</button>',
        '<button type="button" class="b2" id="qr-camera-flash" hidden aria-pressed="false">Zaklamp aan</button>',
      '</div>',
      '<div id="res" class="scan-result-area" aria-live="polite"></div>',
      '<div class="scan-divider"><span>Of scan een foto</span></div>',
      '<label class="scan-upload">Kies een foto van een barcode<input id="scan-image" type="file" accept="image/*"></label>',
      '<div class="scan-divider"><span>Of voer de code handmatig in</span></div>',
      '<form id="scn" class="scan-manual">',
        '<label for="qr">QR-code, EAN of ISBN</label>',
        '<input id="qr" name="code" placeholder="Bijvoorbeeld 8712345678901" autocomplete="off" required>',
        '<button class="b2 full" type="submit">Code verwerken</button>',
      '</form>',
      '<p class="scan-footnote">Tip: houd de barcode recht, zorg voor voldoende licht en beweeg rustig tot de streepjes scherp zijn.</p>',
    '</section>',
    '<style>',
      '.scan-panel{max-width:560px;margin:22px auto 0;padding:18px;overflow:hidden}',
      '.scan-heading{display:flex;align-items:center;gap:9px;margin:0 2px 14px;font-size:15px}',
      '.scan-live-dot{width:9px;height:9px;border-radius:50%;background:#8b929b;display:inline-block}',
      '.scan-heading-note{margin-left:auto;color:var(--muted);font-size:12px}',
      '.scan-viewport{position:relative;overflow:hidden;border-radius:20px;background:#101114;min-height:230px}',
      '#qr-reader{width:100%;min-height:230px;border:0!important}',
      '#qr-reader video{width:100%!important;height:auto!important;max-height:62vh;object-fit:cover;border-radius:20px}',
      '#qr-reader img,#qr-reader canvas{max-width:100%}',
      '#qr-reader__dashboard,#qr-reader__header_message{display:none!important}',
      '#qr-reader__scan_region{min-height:230px!important;border:0!important}',
      '.scan-overlay{position:absolute;inset:0;pointer-events:none;display:flex;align-items:center;justify-content:center}',
      '.scan-frame{position:relative;width:84%;height:34%;min-height:92px;max-height:180px;border:1.5px solid rgba(255,255,255,.82);border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.13),0 0 24px rgba(0,0,0,.16) inset}',
      '.scan-frame:before,.scan-frame:after,.scan-frame i:before,.scan-frame i:after{content:"";position:absolute;width:22px;height:22px;border-color:#fff;border-style:solid}',
      '.scan-frame:before{top:-2px;left:-2px;border-width:3px 0 0 3px;border-radius:9px 0 0 0}',
      '.scan-frame:after{top:-2px;right:-2px;border-width:3px 3px 0 0;border-radius:0 9px 0 0}',
      '.scan-frame i:before{bottom:-2px;left:-2px;border-width:0 0 3px 3px;border-radius:0 0 0 9px}',
      '.scan-frame i:after{bottom:-2px;right:-2px;border-width:0 3px 3px 0;border-radius:0 0 9px 0}',
      '.scan-frame b{position:absolute;left:4%;right:4%;height:2px;top:50%;background:#63d8ff;box-shadow:0 0 9px #63d8ff;animation:scanline 2.2s ease-in-out infinite}',
      '@keyframes scanline{0%,100%{transform:translateY(-34px);opacity:.45}50%{transform:translateY(34px);opacity:1}}',
      '.scan-status{margin:13px 2px 10px;padding:11px 13px;border-radius:13px;background:var(--bg);color:var(--muted);font-size:13px}',
      '.scan-status[data-state="success"]{color:#16834a;background:rgba(22,131,74,.09)}',
      '.scan-status[data-state="warning"]{color:#9a6500;background:rgba(201,145,24,.12)}',
      '.scan-status[data-state="error"]{color:#b42318;background:rgba(180,35,24,.09)}',
      '.scan-controls{display:flex;gap:8px;flex-wrap:wrap}',
      '.scan-controls button{flex:1;min-width:110px}',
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
      '.scan-footnote{margin:14px 2px 0;color:var(--muted);font-size:12px;line-height:1.45}',
      '#qr-camera-stop[hidden],#qr-camera-flash[hidden]{display:none}',
      '@media(max-width:480px){.scan-panel{padding:13px;border-radius:22px}.scan-viewport,#qr-reader,#qr-reader__scan_region{min-height:210px!important}.scan-frame{width:88%;height:38%}}',
    '</style>'
  ].join('');
};

function setScanStatus(message, state) {
  const el = document.querySelector('#qr-camera-message');
  if (!el) return;
  el.textContent = message;
  el.dataset.state = state || 'info';
}

function showScanResult(title, message, state, code) {
  const el = document.querySelector('#res');
  if (!el) return;
  if (!title) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML =
    '<div class="scan-result-card" data-state="' + E(state || 'info') + '">' +
      '<strong>' + E(title) + '</strong>' +
      '<p>' + E(message || '') + '</p>' +
      (code ? '<code>' + E(code) + '</code>' : '') +
    '</div>';
}

function getScanFormats() {
  const f = window.Html5QrcodeSupportedFormats || {};
  return [
    f.QR_CODE, f.EAN_13, f.EAN_8, f.UPC_A, f.UPC_E,
    f.UPC_EAN_EXTENSION, f.CODE_128, f.CODE_39, f.CODE_93,
    f.CODABAR, f.ITF, f.DATA_MATRIX, f.AZTEC, f.PDF_417
  ].filter(function (value) { return Number.isInteger(value); });
}

function normalizeScanCode(value) {
  return String(value || '').trim().replace(/[\s-]/g, '').toUpperCase();
}

function classifyScanCode(value) {
  const code = normalizeScanCode(value);
  if (/^(978|979)\d{10}$/.test(code)) return { type: 'ISBN-13', code: code, book: true };
  if (/^\d{9}[\dX]$/.test(code)) return { type: 'ISBN-10', code: code, book: true };
  if (/^(?:\d{8}|\d{12,14})$/.test(code)) return { type: 'EAN / UPC', code: code, product: true };
  return { type: 'QR-code', code: String(value || '').trim(), qr: true };
}

async function handleInventoryScan(rawValue) {
  const raw = String(rawValue || '').trim();
  const detected = classifyScanCode(raw);
  if (!raw) {
    showScanResult('Geen code ingevoerd', 'Vul een QR-code, EAN of ISBN in.', 'warning');
    setScanStatus('Wacht op een code.', 'warning');
    return;
  }

  if (detected.book) {
    setScanStatus(detected.type + ' gelezen. Boekgegevens zoeken…', 'success');
    const existing = items.find(function (item) {
      return normalizeScanCode(item.isbn || '') === detected.code ||
        normalizeScanCode(item.ean || '') === detected.code;
    });
    if (existing) {
      showScanResult('Boek al in je inventaris', existing.name + ' · ' + (existing.location || 'Locatie onbekend'), 'success', detected.code);
      openItemDetails(existing.id);
      return;
    }
    if (typeof openItemEditor !== 'function' || typeof lookupIsbn !== 'function') {
      showScanResult('Boekscanner niet beschikbaar', 'Vernieuw de pagina en probeer opnieuw.', 'error', detected.code);
      setScanStatus('De boekfunctie kon niet worden geladen.', 'error');
      return;
    }
    openItemEditor(null);
    const editor = document.querySelector('#item-editor');
    if (!editor) {
      showScanResult('Boekformulier niet geopend', 'Maak eerst een opslaglocatie aan en probeer opnieuw.', 'warning', detected.code);
      return;
    }
    editor.elements.isbn.value = detected.code;
    if (detected.code.length === 13) editor.elements.ean.value = detected.code;
    await lookupIsbn(editor);
    const lookupStatus = editor.querySelector('#lookup-status');
    const message = lookupStatus ? lookupStatus.textContent : 'Controleer de boekgegevens en vul ontbrekende gegevens aan.';
    const found = /gevonden via/i.test(message);
    showScanResult(found ? 'Boek herkend' : 'ISBN gelezen, boek niet gevonden', message, found ? 'success' : 'warning', detected.code);
    setScanStatus(found ? 'Boek herkend. Controleer de gegevens in het formulier.' : 'ISBN gelezen, maar geen boekrecord gevonden.', found ? 'success' : 'warning');
    return;
  }

  if (detected.product) {
    setScanStatus(detected.type + ' gelezen. Productgegevens zoeken…', 'success');
    const existing = items.find(function (item) {
      return normalizeScanCode(item.ean || '') === detected.code;
    });
    if (existing) {
      showScanResult('Product al in je inventaris', existing.name + ' · ' + (existing.location || 'Locatie onbekend'), 'success', detected.code);
      openItemDetails(existing.id);
      return;
    }
    if (typeof openItemEditor !== 'function' || typeof lookupEan !== 'function') {
      showScanResult('Productscanner niet beschikbaar', 'Vernieuw de pagina en probeer opnieuw.', 'error', detected.code);
      setScanStatus('De productfunctie kon niet worden geladen.', 'error');
      return;
    }
    openItemEditor(null);
    const editor = document.querySelector('#item-editor');
    if (!editor) {
      showScanResult('Productformulier niet geopend', 'Maak eerst een opslaglocatie aan en probeer opnieuw.', 'warning', detected.code);
      return;
    }
    editor.elements.ean.value = detected.code;
    await lookupEan(editor);
    const lookupStatus = editor.querySelector('#lookup-status');
    const message = lookupStatus ? lookupStatus.textContent : 'Vul de productgegevens handmatig in.';
    const found = /gegevens gevonden/i.test(message);
    showScanResult(found ? 'Product herkend' : 'Barcode gelezen, product niet gevonden', message, found ? 'success' : 'warning', detected.code);
    setScanStatus(found ? 'Product herkend. Controleer de gegevens in het formulier.' : 'Barcode gelezen, maar geen productrecord gevonden. Je kunt het product zelf invoeren.', found ? 'success' : 'warning');
    return;
  }

  const item = items.find(function (entry) {
    return String(entry.qr || '').trim().toLowerCase() === raw.toLowerCase();
  });
  if (item) {
    showScanResult('Voorwerp gevonden', item.name + ' · ' + (item.location || 'Locatie onbekend'), 'success', raw);
    setScanStatus('Eigen QR-code herkend.', 'success');
    openItemDetails(item.id);
  } else {
    showScanResult('QR-code gelezen, maar niet bekend', 'Deze code hoort nog niet bij een voorwerp in jouw inventaris. Voeg eerst een voorwerp toe of controleer de code.', 'warning', raw);
    setScanStatus('QR-code gelezen, maar niet gekoppeld aan je inventaris.', 'warning');
  }
}

async function stopQrCamera() {
  const scanner = qrCameraScanner;
  qrCameraScanner = null;
  qrCameraTorchOn = false;
  if (scanner) {
    try { await scanner.stop(); } catch (error) {}
    try { scanner.clear(); } catch (error) {}
  }
  const stopButton = document.querySelector('#qr-camera-stop');
  const startButton = document.querySelector('#qr-camera-start');
  const flashButton = document.querySelector('#qr-camera-flash');
  if (stopButton) stopButton.hidden = true;
  if (flashButton) {
    flashButton.hidden = true;
    flashButton.textContent = 'Zaklamp aan';
    flashButton.setAttribute('aria-pressed', 'false');
  }
  if (startButton) {
    startButton.hidden = false;
    startButton.disabled = false;
    startButton.textContent = 'Camera starten';
  }
}

async function startQrCamera() {
  if (qrCameraStarting || qrCameraScanner) return;
  const startButton = document.querySelector('#qr-camera-start');
  const stopButton = document.querySelector('#qr-camera-stop');
  const flashButton = document.querySelector('#qr-camera-flash');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setScanStatus('Deze browser biedt geen cameratoegang. Open de website via HTTPS in een recente browser.', 'error');
    return;
  }

  qrCameraStarting = true;
  if (startButton) {
    startButton.disabled = true;
    startButton.textContent = 'Camera starten…';
  }
  setScanStatus('Camera en achterlens zoeken…', 'info');
  showScanResult('', '', 'info');

  let scanner = null;
  try {
    await ensureQrLibrary();
    const cameras = await Html5Qrcode.getCameras();
    let cameraConfig = { facingMode: 'environment' };
    if (cameras && cameras.length) {
      const backCamera = cameras.find(function (camera) {
        return /back|rear|environment|achter/i.test(camera.label || '');
      });
      const selectedCamera = backCamera || (cameras.length > 1 ? cameras[cameras.length - 1] : cameras[0]);
      cameraConfig = { deviceId: { exact: selectedCamera.id } };
    }

    scanner = new Html5Qrcode('qr-reader', {
      formatsToSupport: getScanFormats(),
      verbose: false
    });
    qrCameraScanner = scanner;

    await scanner.start(
      cameraConfig,
      { fps: 12, disableFlip: false },
      async function (decodedText) {
        if (qrCameraBusy) return;
        qrCameraBusy = true;
        const decoded = String(decodedText || '').trim();
        const input = document.querySelector('#qr');
        if (input) input.value = decoded;
        setScanStatus('Code gelezen. Herkenning wordt verwerkt…', 'success');
        await stopQrCamera();
        try {
          await handleInventoryScan(decoded);
        } catch (error) {
          console.error('Verwerken van de gescande code is mislukt:', error);
          showScanResult('Code gelezen, verwerken mislukt', 'De code is wel gelezen, maar kon niet worden verwerkt. Probeer het opnieuw of voer de code handmatig in.', 'error', decoded);
          setScanStatus('De code is gelezen, maar verwerken is niet gelukt.', 'error');
        } finally {
          qrCameraBusy = false;
        }
      },
      function () {
        const now = Date.now();
        if (now - qrLastNoCodeNotice > 7000 && qrCameraScanner) {
          qrLastNoCodeNotice = now;
          setScanStatus('Aan het scannen… houd de barcode volledig in beeld en beweeg rustig tot hij scherp is.', 'info');
        }
      }
    );

    if (qrCameraScanner === scanner) {
      if (startButton) startButton.hidden = true;
      if (stopButton) stopButton.hidden = false;
      setScanStatus('Camera actief. Richt het kader op een QR-code of streepjescode.', 'info');
      try {
        const capabilities = scanner.getRunningTrackCapabilities && scanner.getRunningTrackCapabilities();
        if (flashButton && capabilities && capabilities.torch) flashButton.hidden = false;
      } catch (error) {}
    }
  } catch (error) {
    console.error('Barcode scanner kon niet starten:', error);
    if (scanner) {
      try { await scanner.stop(); } catch (stopError) {}
      try { scanner.clear(); } catch (clearError) {}
    }
    if (qrCameraScanner === scanner) qrCameraScanner = null;
    const message = error && error.name === 'NotAllowedError'
      ? 'Geen cameratoegang. Geef Thuisinventaris toestemming voor de camera in je browserinstellingen.'
      : error && error.name === 'NotFoundError'
        ? 'Geen camera gevonden op dit apparaat.'
        : error && error.message
          ? error.message
          : 'Camera starten lukt niet. Controleer de cameratoestemming en probeer het opnieuw.';
    setScanStatus(message, 'error');
    if (startButton) {
      startButton.hidden = false;
      startButton.disabled = false;
      startButton.textContent = 'Opnieuw proberen';
    }
    if (stopButton) stopButton.hidden = true;
  } finally {
    qrCameraStarting = false;
  }
}

async function toggleQrTorch() {
  const scanner = qrCameraScanner;
  const button = document.querySelector('#qr-camera-flash');
  if (!scanner || !button || typeof scanner.applyVideoConstraints !== 'function') return;
  const next = !qrCameraTorchOn;
  try {
    await scanner.applyVideoConstraints({ advanced: [{ torch: next }] });
    qrCameraTorchOn = next;
    button.textContent = next ? 'Zaklamp uit' : 'Zaklamp aan';
    button.setAttribute('aria-pressed', next ? 'true' : 'false');
  } catch (error) {
    setScanStatus('De zaklamp wordt niet ondersteund door deze camera.', 'warning');
    button.hidden = true;
  }
}

async function scanBarcodeImage(file) {
  if (!file) return;
  await stopQrCamera();
  setScanStatus('Barcode in de foto zoeken…', 'info');
  let scanner = null;
  try {
    await ensureQrLibrary();
    scanner = new Html5Qrcode('qr-reader', { formatsToSupport: getScanFormats() });
    const decoded = await scanner.scanFile(file, true);
    const input = document.querySelector('#qr');
    if (input) input.value = decoded;
    showScanResult('Barcode op foto gelezen', 'De code is gevonden. Gegevens worden opgezocht…', 'success', decoded);
    await handleInventoryScan(decoded);
  } catch (error) {
    console.error('Foto kon niet worden gescand:', error);
    const message = error && error.message && /scannerbibliotheek/i.test(error.message)
      ? error.message
      : 'Maak een nieuwe foto waarop de volledige barcode scherp, recht en goed verlicht zichtbaar is.';
    showScanResult('Geen barcode gevonden op deze foto', message, 'warning');
    setScanStatus(message, 'warning');
  } finally {
    if (scanner) {
      try { scanner.clear(); } catch (error) {}
    }
    const picker = document.querySelector('#scan-image');
    if (picker) picker.value = '';
  }
}

document.addEventListener('click', async function (event) {
  const target = event.target;
  if (!target || !target.closest) return;
  if (target.closest('#qr-camera-start')) {
    await startQrCamera();
    return;
  }
  if (target.closest('#qr-camera-stop')) {
    await stopQrCamera();
    setScanStatus('Camera gestopt.', 'info');
    return;
  }
  if (target.closest('#qr-camera-flash')) await toggleQrTorch();
});

document.addEventListener('change', async function (event) {
  if (event.target && event.target.id === 'scan-image') {
    await scanBarcodeImage(event.target.files && event.target.files[0]);
  }
});

window.addEventListener('hashchange', stopQrCamera);
document.addEventListener('visibilitychange', function () {
  if (document.hidden) stopQrCamera();
});
window.addEventListener('pagehide', stopQrCamera);
