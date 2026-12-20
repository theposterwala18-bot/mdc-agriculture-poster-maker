import {savePaidPoster,findPaidPosters,readPaidPoster} from "./local-poster-retry.js?v=1.0.0";
const FORMATS = {
  social: {
    label: "Social / WhatsApp (2:3)",
    width: 1080,
    height: 1620,
    note: "1080 × 1620 px • WhatsApp ਅਤੇ Social Media ਲਈ",
  },
  instagram: {
    label: "Instagram Portrait (4:5)",
    width: 1080,
    height: 1350,
    note: "1080 × 1350 px • Instagram Portrait 4:5 ਲਈ",
  },
  a4: {
    label: "A4 Print (300 DPI)",
    width: 2480,
    height: 3508,
    note: "A4 • 2480 × 3508 px • 300 DPI print quality",
  },
};

function fitRect(sw, sh, tw, th) {
  const scale = Math.min(tw / sw, th / sh),
    width = sw * scale,
    height = sh * scale;
  return { x: (tw - width) / 2, y: (th - height) / 2, width, height };
}

function coverRect(sw, sh, tw, th) {
  const scale = Math.max(tw / sw, th / sh),
    width = sw * scale,
    height = sh * scale;
  return { x: (tw - width) / 2, y: (th - height) / 2, width, height };
}

function paintConverted(sourceCanvas, targetCanvas, formatKey) {
  const format = FORMATS[formatKey],
    ctx = targetCanvas.getContext("2d"),
    tw = targetCanvas.width,
    th = targetCanvas.height,
    same =
      Math.abs(
        sourceCanvas.width / sourceCanvas.height - format.width / format.height,
      ) < 0.0001;
  ctx.clearRect(0, 0, tw, th);
  if (formatKey === "a4") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, tw, th);
  } else if (!same) {
    const cover = coverRect(sourceCanvas.width, sourceCanvas.height, tw, th);
    ctx.save();
    ctx.filter =
      "blur(" + Math.max(18, Math.round(tw * 0.035)) + "px) saturate(.72)";
    ctx.globalAlpha = 0.55;
    ctx.drawImage(sourceCanvas, cover.x, cover.y, cover.width, cover.height);
    ctx.restore();
    ctx.fillStyle = "rgba(247,247,241,.7)";
    ctx.fillRect(0, 0, tw, th);
  }
  const inset = formatKey === "a4" ? Math.round(tw * 0.018) : 0,
    fitted = fitRect(
      sourceCanvas.width,
      sourceCanvas.height,
      tw - inset * 2,
      th - inset * 2,
    );
  ctx.drawImage(
    sourceCanvas,
    fitted.x + inset,
    fitted.y + inset,
    fitted.width,
    fitted.height,
  );
}

// Tiny, unobtrusive attribution, rendered only on output canvases and format previews.
// Never mutates the user's source drawing canvas or any payment-related state.
function drawPosterCredit(canvas) {
  const c = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const caption = "Created by https://theposterwala.in";
  const fontSize = Math.max(11, Math.round(w * 0.015));
  const padX = Math.round(fontSize * 0.8);
  const padY = Math.round(fontSize * 0.34);
  c.save();
  c.font = '500 ' + fontSize + 'px Arial, sans-serif';
  c.textAlign = "center";
  c.textBaseline = "middle";
  const tw = c.measureText(caption).width;
  const boxW = Math.min(w - 16, Math.ceil(tw + padX * 2));
  const boxH = fontSize + padY * 2;
  const boxX = (w - boxW) / 2;
  const boxY = h - boxH - Math.max(5, Math.round(w * 0.006));
  c.fillStyle = "rgba(0,0,0,0.52)";
  c.beginPath();
  c.roundRect(boxX, boxY, boxW, boxH, Math.min(9,boxH/3));
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.94)";
  c.fillText(caption, w / 2, boxY + boxH / 2, boxW - padX * 1.4);
  c.restore();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function withSuffix(filename, suffix, extension) {
  const base = String(filename || "Poster.png").replace(/\.[^.]+$/, "");
  return base + "-" + suffix + "." + extension;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("Canvas export failed")),
        type,
        quality,
      );
    } catch (error) {
      reject(error);
    }
  });
}

function asciiBytes(value) {
  return new TextEncoder().encode(value);
}

function joinBytes(parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0),
    joined = new Uint8Array(total);
  let offset = 0;
  parts.forEach((part) => {
    joined.set(part, offset);
    offset += part.length;
  });
  return joined;
}

async function makeA4Pdf(canvas) {
  const jpegBlob = await canvasToBlob(canvas, "image/jpeg", 0.94),
    jpeg = new Uint8Array(await jpegBlob.arrayBuffer()),
    pw = 595.28,
    ph = 841.89,
    content = "q\n" + pw + " 0 0 " + ph + " 0 0 cm\n/Im0 Do\nQ\n",
    objects = [
      asciiBytes("<< /Type /Catalog /Pages 2 0 R >>"),
      asciiBytes("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
      asciiBytes(
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
          pw +
          " " +
          ph +
          "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",
      ),
      joinBytes([
        asciiBytes(
          "<< /Type /XObject /Subtype /Image /Width " +
            canvas.width +
            " /Height " +
            canvas.height +
            " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
            jpeg.length +
            " >>\nstream\n",
        ),
        jpeg,
        asciiBytes("\nendstream"),
      ]),
      asciiBytes(
        "<< /Length " +
          asciiBytes(content).length +
          " >>\nstream\n" +
          content +
          "endstream",
      ),
    ],
    parts = [asciiBytes("%PDF-1.4\n")],
    offsets = [0];
  let position = parts[0].length;
  objects.forEach((object, index) => {
    offsets.push(position);
    const wrapped = joinBytes([
      asciiBytes(index + 1 + " 0 obj\n"),
      object,
      asciiBytes("\nendobj\n"),
    ]);
    parts.push(wrapped);
    position += wrapped.length;
  });
  const xrefPosition = position,
    xrefRows = offsets
      .slice(1)
      .map((offset) => String(offset).padStart(10, "0") + " 00000 n \n")
      .join("");
  parts.push(
    asciiBytes(
      "xref\n0 " +
        (objects.length + 1) +
        "\n0000000000 65535 f \n" +
        xrefRows +
        "trailer\n<< /Size " +
        (objects.length + 1) +
        " /Root 1 0 R >>\nstartxref\n" +
        xrefPosition +
        "\n%%EOF",
    ),
  );
  return new Blob([joinBytes(parts)], { type: "application/pdf" });
}

const PAYMENT_API =
  "https://the-poster-wala-payment-api.theposterwala18.workers.dev";
const PAYMENT_TOKEN_KEY = "tpw-poster-download-token-v1";
const PAYMENT_ORDER_KEY = "tpw-poster-order-id-v1";
let razorpayLoader;
let paymentModeLoader;

function normalizePaymentMode(value) {
  return String(value || "").toLowerCase() === "live" ? "live" : "test";
}

function getPaymentMode() {
  if (paymentModeLoader) return paymentModeLoader;
  paymentModeLoader = fetch(PAYMENT_API, {
    headers: { Accept: "application/json" },
  })
    .then((response) =>
      response.ok
        ? response.json()
        : Promise.reject(new Error("Payment service unavailable")),
    )
    .then((result) => normalizePaymentMode(result?.mode))
    .catch(() => "test");
  return paymentModeLoader;
}

function currentModuleId() {
  const page = location.pathname.split("/").pop() || "index.html";
  if (page === "universal-poster.html") {
    return new URLSearchParams(location.search).get("module") || page;
  }
  return page;
}

function normalizePricingContext(value) {
  const source = typeof value === "function" ? value() : value;
  if (source == null) return {};
  const premium = Boolean(source?.premium ?? source?.isPremium);
  const templateId =
    source?.templateId == null ? null : Number(source.templateId);
  return {
    premium,
    isPremium: premium,
    templateTier: premium ? "premium" : "basic",
    templateId: Number.isFinite(templateId) ? templateId : null,
  };
}

function tokenStorageKey(context) {
  return context?.premium ? PAYMENT_TOKEN_KEY + ":premium" : PAYMENT_TOKEN_KEY;
}
function orderStorageKey(context) {
  return context?.premium ? PAYMENT_ORDER_KEY + ":premium" : PAYMENT_ORDER_KEY;
}

function resetSpentPayment(error, pricing = {}) {
  if (!/download limit/i.test(String(error?.message || ""))) return false;
  localStorage.removeItem(tokenStorageKey(pricing));
  localStorage.removeItem(orderStorageKey(pricing));
  return true;
}

async function paymentHeaders() {
  const authApi = window.ThePosterWalaAuth;
  if (!authApi) throw new Error("Login service is not ready");
  const user = await authApi.requireUser();
  if (!user) throw new Error("Login required");
  const idToken = await authApi.getIdToken();
  if (!idToken) throw new Error("Login required");
  return {
    Authorization: "Bearer " + idToken,
    "Content-Type": "application/json",
  };
}

async function recordDownload(token, format, filename, pricing = {}) {
  const headers = await paymentHeaders();
  const response = await fetch(PAYMENT_API + "/record-download", {
    method: "POST",
    headers,
    body: JSON.stringify({
      token,
      format,
      filename,
      module: currentModuleId(),
      ...pricing,
    }),
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || "Download access could not be confirmed");
  }
  return result;
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayLoader) return razorpayLoader;
  razorpayLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Razorpay checkout could not load"));
    document.head.appendChild(script);
  });
  return razorpayLoader;
}

async function hasValidPaymentToken(pricing = {}) {
  const token = localStorage.getItem(tokenStorageKey(pricing));
  if (!token) return false;
  try {
    const headers = await paymentHeaders();
    const response = await fetch(PAYMENT_API + "/validate-token", {
      method: "POST",
      headers,
      body: JSON.stringify({ token, module: currentModuleId(), ...pricing }),
    });
    const result = await response.json();
    if (result.success && result.moduleId === currentModuleId()) return true;
  } catch (error) {}
  localStorage.removeItem(tokenStorageKey(pricing));
  return false;
}

async function recoverPayment(orderId, pricing = {}) {
  const headers = await paymentHeaders();
  const response = await fetch(PAYMENT_API + "/recover-access", {
    method: "POST",
    headers,
    body: JSON.stringify({ orderId, module: currentModuleId(), ...pricing }),
  });
  const result = await response.json();
  if (!response.ok || !result.success)
    throw new Error(result.error || "Payment recovery failed");
  localStorage.setItem(tokenStorageKey(pricing), result.token);
  localStorage.setItem(orderStorageKey(pricing), result.orderId || orderId);
  return result;
}

function addPaymentStyles() {
  if (document.getElementById("tpw-payment-styles")) return;
  const style = document.createElement("style");
  style.id = "tpw-payment-styles";
  style.textContent =
    ".tpw-pay-overlay{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:18px;background:rgba(7,14,30,.72);backdrop-filter:blur(5px)}" +
    ".tpw-pay-card{width:min(430px,100%);border-radius:22px;background:#fff;padding:26px;box-shadow:0 28px 80px rgba(0,0,0,.34);font-family:inherit;color:#172033}" +
    ".tpw-pay-badge{display:inline-flex;align-items:center;gap:7px;padding:6px 10px;border-radius:999px;background:#fff3cd;color:#765500;font-size:12px;font-weight:800}" +
    ".tpw-pay-badge-live{background:#e4f7ec;color:#146c43}" +
    ".tpw-pay-card h2{margin:16px 0 8px;font-size:25px;line-height:1.2}.tpw-pay-card p{margin:0;color:#5d6678;line-height:1.55}" +
    ".tpw-pay-price{margin:20px 0;padding:16px;border:1px solid #dce4f2;border-radius:15px;background:#f7faff;display:flex;align-items:center;justify-content:space-between}" +
    ".tpw-pay-price strong{font-size:28px;color:#1557d5}.tpw-pay-actions{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:18px}" +
    ".tpw-pay-actions button{min-height:46px;border-radius:11px;border:1px solid #ccd5e3;font:700 15px inherit;cursor:pointer}" +
    ".tpw-pay-cancel{background:#fff;color:#3c4658}.tpw-pay-now{border-color:#1768e5!important;background:#1768e5;color:#fff}" +
    ".tpw-pay-now:disabled{opacity:.62;cursor:wait}.tpw-pay-message{min-height:20px;margin-top:12px!important;font-size:13px;color:#bf2b2b!important}" +
    ".tpw-pay-recover{grid-column:1/-1;background:#eef5ff;color:#1557d5;border-color:#b8cdf2!important}" +
    ".tpw-pay-safe{margin-top:12px!important;font-size:12px!important;text-align:center}";
  document.head.appendChild(style);
}

function openPaymentDialog(showToast, accessInfo = {}, pricing = {}) {
  addPaymentStyles();
  return new Promise((resolve) => {
    let finished = false;
    let checkoutOpened = false;
    const overlay = document.createElement("div");
    overlay.className = "tpw-pay-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Poster download payment");
    const amountPaise = Number(accessInfo.amount || 2900);
    const price = "₹" + Math.round(amountPaise / 100);
    const unlockMinutes = Number(accessInfo.unlockMinutes || 30);
    const isLiveMode = normalizePaymentMode(accessInfo.mode) === "live";
    overlay.innerHTML =
      '<div class="tpw-pay-card">' +
      '<span class="tpw-pay-badge' +
      (isLiveMode ? " tpw-pay-badge-live" : "") +
      '">' +
      (isLiveMode
        ? "LIVE PAYMENT • ਅਸਲੀ ਭੁਗਤਾਨ"
        : "TEST MODE • ਕੋਈ ਅਸਲੀ ਪੈਸਾ ਨਹੀਂ ਕੱਟੇਗਾ") +
      "</span>" +
      "<h2>Poster Download Unlock ਕਰੋ</h2>" +
      "<p>" +
      price +
      " ਦੀ successful payment ਤੋਂ ਬਾਅਦ PNG ਅਤੇ PDF download " +
      unlockMinutes +
      " ਮਿੰਟ ਲਈ unlock ਰਹੇਗਾ।</p>" +
      '<div class="tpw-pay-price"><span>Poster download access</span><strong>' +
      price +
      "</strong></div>" +
      '<div class="tpw-pay-actions"><button type="button" class="tpw-pay-cancel">Cancel</button>' +
      '<button type="button" class="tpw-pay-now">Pay ' +
      price +
      " &amp; Download</button></div>" +
      '<div class="tpw-pay-actions"><button type="button" class="tpw-pay-recover">Recover Previous Payment</button></div>' +
      '<p class="tpw-pay-message" aria-live="polite"></p>' +
      '<p class="tpw-pay-safe">' +
      (isLiveMode
        ? "Secure checkout powered by Razorpay"
        : "Secure test checkout powered by Razorpay") +
      "</p></div>";
    document.body.appendChild(overlay);
    const payButton = overlay.querySelector(".tpw-pay-now");
    const cancelButton = overlay.querySelector(".tpw-pay-cancel");
    const recoverButton = overlay.querySelector(".tpw-pay-recover");
    const message = overlay.querySelector(".tpw-pay-message");
    const modeBadge = overlay.querySelector(".tpw-pay-badge");
    const safeMessage = overlay.querySelector(".tpw-pay-safe");
    const finish = (allowed) => {
      if (finished) return;
      finished = true;
      overlay.remove();
      resolve(allowed);
    };
    cancelButton.addEventListener("click", () => finish(false));
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay && !checkoutOpened) finish(false);
    });
    recoverButton.addEventListener("click", async () => {
      const saved = localStorage.getItem(orderStorageKey(pricing)) || "";
      const orderId = window.prompt(
        "24 ਘੰਟਿਆਂ ਅੰਦਰ ਵਾਲਾ Razorpay Order ID ਲਿਖੋ:",
        saved,
      );
      if (!orderId) return;
      recoverButton.disabled = true;
      message.textContent = "Payment recovery check ਹੋ ਰਹੀ ਹੈ…";
      try {
        const recovered = await recoverPayment(orderId, pricing);
        showToast?.(
          "Payment recover ਹੋ ਗਈ। " +
            recovered.downloadsRemaining +
            " downloads ਬਾਕੀ ਹਨ।",
        );
        finish(true);
      } catch (error) {
        recoverButton.disabled = false;
        message.textContent = error?.message || "Payment recover ਨਹੀਂ ਹੋ ਸਕੀ।";
      }
    });
    payButton.addEventListener("click", async () => {
      payButton.disabled = true;
      payButton.textContent = "Checkout ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…";
      message.textContent = "";
      try {
        const headers = await paymentHeaders();
        const results = await Promise.all([
          loadRazorpayCheckout(),
          fetch(PAYMENT_API + "/create-order", {
            method: "POST",
            headers,
            body: JSON.stringify({ module: currentModuleId(), ...pricing }),
          }),
        ]);
        const orderResponse = results[1];
        const order = await orderResponse.json();
        if (!orderResponse.ok || !order.success)
          throw new Error(order.error || "Order could not be created");
        const orderIsLive = /^rzp_live_/i.test(String(order.keyId || ""));
        modeBadge.classList.toggle("tpw-pay-badge-live", orderIsLive);
        modeBadge.textContent = orderIsLive
          ? "LIVE PAYMENT • ਅਸਲੀ ਭੁਗਤਾਨ"
          : "TEST MODE • ਕੋਈ ਅਸਲੀ ਪੈਸਾ ਨਹੀਂ ਕੱਟੇਗਾ";
        safeMessage.textContent = orderIsLive
          ? "Secure checkout powered by Razorpay"
          : "Secure test checkout powered by Razorpay";
        checkoutOpened = true;
        const checkout = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: order.businessName,
          description: order.description,
          order_id: order.orderId,
          theme: { color: "#1768e5" },
          retry: { enabled: true },
          modal: {
            escape: true,
            ondismiss: () => finish(false),
          },
          handler: async (payment) => {
            message.textContent = "Payment verify ਹੋ ਰਹੀ ਹੈ…";
            try {
              const verifyHeaders = await paymentHeaders();
              const verificationResponse = await fetch(
                PAYMENT_API + "/verify-payment",
                {
                  method: "POST",
                  headers: verifyHeaders,
                  body: JSON.stringify(payment),
                },
              );
              const verification = await verificationResponse.json();
              if (!verificationResponse.ok || !verification.success)
                throw new Error(verification.error || "Verification failed");
              localStorage.setItem(
                tokenStorageKey(pricing),
                verification.token,
              );
              localStorage.setItem(
                orderStorageKey(pricing),
                payment.razorpay_order_id,
              );
              showToast?.(
                "Payment verify ਹੋ ਗਈ। Download 30 ਮਿੰਟ ਲਈ unlock ਹੈ।",
              );
              finish(true);
            } catch (error) {
              checkoutOpened = false;
              payButton.disabled = false;
              payButton.textContent = "Retry Payment";
              message.textContent =
                "Payment verify ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ try ਕਰੋ।";
            }
          },
        });
        checkout.on("payment.failed", (response) => {
          message.textContent =
            response?.error?.description || "Payment failed. ਦੁਬਾਰਾ try ਕਰੋ।";
        });
        checkout.open();
      } catch (error) {
        checkoutOpened = false;
        payButton.disabled = false;
        payButton.textContent = "Retry Payment";
        message.textContent =
          "Checkout ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। Internet check ਕਰਕੇ ਦੁਬਾਰਾ try ਕਰੋ।";
      }
    });
  });
}

async function ensurePosterPayment(showToast, format, pricing = {}) {
  showToast?.("Payment access check ਹੋ ਰਹੀ ਹੈ…");
  try {
    const authApi = window.ThePosterWalaAuth;
    if (!authApi) throw new Error("Login service is not ready");
    const user = authApi.getCurrentUser() || (await authApi.requireUser());
    if (!user) {
      showToast?.("Download ਲਈ ਪਹਿਲਾਂ Google Login ਕਰੋ।");
      return false;
    }
  } catch (error) {
    showToast?.("Download ਲਈ ਪਹਿਲਾਂ Google Login ਕਰੋ।");
    return false;
  }
  if (await hasValidPaymentToken(pricing)) return true;
  let accessInfo;
  try {
    const headers = await paymentHeaders();
    const response = await fetch(PAYMENT_API + "/access/check", {
      method: "POST",
      headers,
      body: JSON.stringify({ module: currentModuleId(), format, ...pricing }),
    });
    accessInfo = await response.json();
    if (!response.ok || !accessInfo?.success)
      throw new Error(accessInfo?.error || "Download access check failed");
    if (accessInfo.access !== "payment-required") {
      localStorage.setItem(tokenStorageKey(pricing), accessInfo.token);
      if (accessInfo.access === "daily-free")
        showToast?.("ਅੱਜ ਦਾ Free PNG download ਮਿਲ ਗਿਆ।");
      else if (accessInfo.access === "subscription")
        showToast?.("ਤੁਹਾਡਾ subscription active ਹੈ।");
      return true;
    }
  } catch (error) {
    showToast?.(error?.message || "Download access check ਨਹੀਂ ਹੋ ਸਕੀ।");
    return false;
  }
  if (!accessInfo.mode) accessInfo.mode = await getPaymentMode();
  const savedOrderId = localStorage.getItem(orderStorageKey(pricing));
  if (savedOrderId) {
    try {
      const recovered = await recoverPayment(savedOrderId, pricing);
      showToast?.(
        "Payment access recover ਹੋ ਗਈ। " +
          recovered.downloadsRemaining +
          " downloads ਬਾਕੀ ਹਨ।",
      );
      return true;
    } catch (error) {}
  }
  return openPaymentDialog(showToast, accessInfo, pricing);
}

export function createPosterExportController(opts) {
  const sourceCanvas = opts.sourceCanvas,
    modalCanvas = opts.modalCanvas,
    toolbar = opts.toolbar,
    previewNote = opts.previewNote,
    filename = opts.filename,
    showToast = opts.showToast,
    storageKey = opts.storageKey || "mdc-poster-size",
    sourceDefault =
      sourceCanvas.width / sourceCanvas.height > 0.7 ? "instagram" : "social";
  let selected =
    localStorage.getItem(storageKey) || opts.defaultFormat || sourceDefault;
  if (!FORMATS[selected]) selected = sourceDefault;
  const control = document.createElement("label");
  control.className = "poster-size-control";
  control.innerHTML =
    '<span>Poster Size</span><select aria-label="Poster export size">' +
    Object.entries(FORMATS)
      .map(
        ([key, item]) =>
          '<option value="' + key + '">' + item.label + "</option>",
      )
      .join("") +
    "</select>";
  const select = control.querySelector("select");
  select.value = selected;
  toolbar.prepend(control);
  const pdfButton = document.createElement("button");
  pdfButton.className = "pdf-download-button";
  pdfButton.type = "button";
  pdfButton.textContent = "PDF Download";
  pdfButton.hidden = selected !== "a4";
  toolbar.appendChild(pdfButton);
  const previewCanvas = document.createElement("canvas");
  previewCanvas.className = "format-preview-canvas";
  previewCanvas.setAttribute("aria-label", "ਚੁਣੇ ਹੋਏ size ਦਾ poster preview");
  sourceCanvas.insertAdjacentElement("afterend", previewCanvas);
  function getFilename() {
    return typeof filename === "function" ? filename() : filename;
  }
  function getPricing() {
    return normalizePricingContext(
      typeof opts.getPricingContext === "function"
        ? opts.getPricingContext()
        : opts.pricingContext,
    );
  }
  function makeOutputCanvas() {
    const format = FORMATS[selected];
    // Always use a copy so the small credit never becomes part of an editor's
    // working canvas or accumulates across repeated previews/downloads.
    const output = document.createElement("canvas");
    output.width = format.width;
    output.height = format.height;
    if (sourceCanvas.width === output.width && sourceCanvas.height === output.height) {
      output.getContext("2d").drawImage(sourceCanvas, 0, 0);
    } else {
      paintConverted(sourceCanvas, output, selected);
    }
    drawPosterCredit(output);
    return output;
  }
  function refreshPreview() {
    const format = FORMATS[selected];
    // Present the same credited image the user will download, at a smaller size.
    sourceCanvas.classList.add("export-source-hidden");
    previewCanvas.hidden = false;
    const previewWidth = selected === "a4" ? 620 : 720;
    previewCanvas.width = previewWidth;
    previewCanvas.height = Math.round((previewWidth * format.height) / format.width);
    paintConverted(sourceCanvas, previewCanvas, selected);
    drawPosterCredit(previewCanvas);
    previewNote.textContent = format.note;
    pdfButton.hidden = selected !== "a4";
  }
  function copyToModal() {
    const output = makeOutputCanvas(),
      maxWidth = selected === "a4" ? 900 : Math.min(output.width, 1080);
    modalCanvas.width = maxWidth;
    modalCanvas.height = Math.round((maxWidth * output.height) / output.width);
    const mc = modalCanvas.getContext("2d");
    mc.clearRect(0, 0, modalCanvas.width, modalCanvas.height);
    mc.drawImage(output, 0, 0, modalCanvas.width, modalCanvas.height);
  }
  // Exact-file recovery is local-only and never creates an extra entitlement.
  async function rememberPaidFile(blob,outputName,pricing,result){
    if(result?.access || !localStorage.getItem(orderStorageKey(pricing)))return;
    const user=window.ThePosterWalaAuth?.getCurrentUser();
    if(!user?.uid)return;
    try{
      await savePaidPoster({uid:user.uid,orderId:localStorage.getItem(orderStorageKey(pricing)),
        moduleId:currentModuleId(),filename:outputName,blob});
      await refreshLocalRecovery();
    }catch(error){
      console.warn("Optional local poster recovery unavailable:",error?.message||error);
    }
  }
  const recovery=document.createElement("div");
  recovery.className="tpw-local-recovery";
  recovery.innerHTML='<strong>My Recent Downloads (This Device Only)</strong><p>Paid Poster ਦੀ ਉਹੀ Saved File 24 ਘੰਟਿਆਂ ਅੰਦਰ ਦੁਬਾਰਾ Save ਕਰੋ। Browser Data Delete ਹੋਣ, Incognito ਜਾਂ ਦੂਜੇ Device ਉੱਤੇ ਨਹੀਂ ਮਿਲੇਗੀ। Text Editing ਮੌਜੂਦਾ Paid Window ਅਤੇ Downloads Limit ਅੰਦਰ ਹੀ ਰਹੇਗੀ।</p><div class="tpw-local-recovery-list" aria-live="polite"></div>';
  toolbar.insertAdjacentElement("afterend",recovery);
  if(!document.getElementById("tpw-local-recovery-style")){
    const style=document.createElement("style");style.id="tpw-local-recovery-style";
    style.textContent=".tpw-local-recovery{margin:12px 0;padding:14px;border:1px solid #b8d6cd;border-radius:12px;background:#f4fbf7;font:500 13px/1.5 system-ui,sans-serif;color:#183f35}.tpw-local-recovery[hidden]{display:none!important}.tpw-local-recovery strong{font-size:14px}.tpw-local-recovery p{margin:5px 0 10px;color:#4b605c}.tpw-local-recovery-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #d4e9e1;padding:8px 0}.tpw-local-recovery-row span{overflow-wrap:anywhere;flex:1;min-width:140px}.tpw-local-recovery-download{display:inline-block;text-decoration:none;background:#176b4f;border:0;color:#fff;border-radius:9px;padding:8px 10px;font:700 12px system-ui;cursor:pointer}";
    document.head.append(style);
  }

  let localPreviewUrls=[];
  function clearLocalPreviewUrls(){
    for(const url of localPreviewUrls)URL.revokeObjectURL(url);
    localPreviewUrls=[];
  }
  async function refreshLocalRecovery(){
    const holder=recovery.querySelector(".tpw-local-recovery-list");
    holder.replaceChildren();
    clearLocalPreviewUrls();
    const user=window.ThePosterWalaAuth?.getCurrentUser();
    if(!user?.uid){recovery.hidden=true;return}
    let rows=[];
    try{rows=await findPaidPosters(user.uid,currentModuleId())}
    catch{recovery.hidden=true;return}
    recovery.hidden=rows.length===0;
    for(const item of rows){
      const line=document.createElement("div");line.className="tpw-local-recovery-row";
      const label=document.createElement("span");label.textContent=item.filename+" • expires "+new Date(item.savedAt+24*3600000).toLocaleString();
      // Direct link is intentionally prepared before the click. Safari/iOS often
      // rejects programmatic downloads after an awaited IndexedDB operation.
      const saved=await readPaidPoster(user.uid,item.key);
      if(!saved)continue;
      const url=URL.createObjectURL(saved.blob);
      localPreviewUrls.push(url);
      const link=document.createElement("a");
      link.href=url;
      link.download=saved.filename;
      link.textContent="Save Same File Again";
      link.className="tpw-local-recovery-download";
      link.addEventListener("click",(event)=>{
        if(window.ThePosterWalaAuth?.getCurrentUser()?.uid!==user.uid){
          event.preventDefault();showToast?.("Correct Google account ਨਾਲ Login ਕਰੋ।");
        }
      });
      line.append(label,link);holder.append(line);
    }
  }
  window.addEventListener("tpw-auth-changed",refreshLocalRecovery);
  setTimeout(refreshLocalRecovery,700);

  async function performDownloadPNG() {
    const pricing = getPricing();
    try {
      const format = FORMATS[selected],
        output = makeOutputCanvas(),
        blob = await canvasToBlob(output, "image/png"),
        suffix =
          selected === "a4"
            ? "A4-Print"
            : selected === "instagram"
              ? "Instagram-4x5"
              : "Social-2x3",
        outputName = withSuffix(getFilename(), suffix, "png");
      const recordResult=await recordDownload(
        localStorage.getItem(tokenStorageKey(pricing)),
        selected,
        outputName,
        pricing,
      );
      await rememberPaidFile(blob,outputName,pricing,recordResult);
      downloadBlob(blob, outputName);
      window.mdcTrack?.("poster_download", {
        export_format: selected,
        export_size: format.width + "x" + format.height,
      });
      showToast?.(format.label + " PNG Browser ਨੂੰ ਦਿੱਤੀ ਗਈ। Files / Downloads ਵਿੱਚ ਚੈੱਕ ਕਰੋ।");
    } catch (error) {
      if (resetSpentPayment(error, pricing)) {
        showToast?.(
          "5 downloads ਪੂਰੇ ਹੋ ਗਏ। ਨਵੀਂ payment ਨਾਲ ਦੁਬਾਰਾ unlock ਕਰੋ।",
        );
        await ensurePosterPayment(showToast, selected, pricing);
        return;
      }
      showToast?.(error?.message || "Poster download ਨਹੀਂ ਹੋ ਸਕਿਆ।");
    }
  }
  async function performDownloadPDF() {
    const pricing = getPricing();
    try {
      const output = makeOutputCanvas(),
        blob = await makeA4Pdf(output),
        outputName = withSuffix(getFilename(), "A4-Print", "pdf");
      const recordResult=await recordDownload(
        localStorage.getItem(tokenStorageKey(pricing)),
        "a4-pdf",
        outputName,
        pricing,
      );
      await rememberPaidFile(blob,outputName,pricing,recordResult);
      downloadBlob(blob, outputName);
      window.mdcTrack?.("poster_download", {
        export_format: "a4-pdf",
        export_size: "A4",
      });
      showToast?.("A4 Print PDF Browser ਨੂੰ ਦਿੱਤੀ ਗਈ। Files / Downloads ਵਿੱਚ ਚੈੱਕ ਕਰੋ।");
    } catch (error) {
      if (resetSpentPayment(error, pricing)) {
        showToast?.(
          "5 downloads ਪੂਰੇ ਹੋ ਗਏ। ਨਵੀਂ payment ਨਾਲ ਦੁਬਾਰਾ unlock ਕਰੋ।",
        );
        await ensurePosterPayment(showToast, "a4-pdf", pricing);
        return;
      }
      showToast?.(error?.message || "PDF download ਨਹੀਂ ਹੋ ਸਕਿਆ।");
    }
  }
  let weddingExportInProgress = false;
  async function runExport(format, produce) {
    if (!opts.keepWeddingEditorOpen) {
      if (await ensurePosterPayment(showToast, format, getPricing())) return produce();
      return;
    }
    if (weddingExportInProgress) return;
    weddingExportInProgress = true;
    select.disabled = true;
    try {
      const authApi = window.ThePosterWalaAuth;
      if (!authApi?.signInInWeddingEditor) {
        showToast?.("Google Login ਲੋਡ ਹੋ ਰਹੀ ਹੈ। ਕੁਝ ਪਲਾਂ ਬਾਅਦ Download ਦਬਾਓ।");
        return;
      }
      // A restored Firebase session can be valid even if the login badge hasn't updated yet.
      if (!authApi.getCurrentUser()) {
        await authApi.ready;
        if (!authApi.getCurrentUser()) {
          if (navigator.userActivation?.isActive === false) {
            showToast?.("Download ਲਈ Google ਨਾਲ Login ਦਬਾਓ।");
            return;
          }
          if (!(await authApi.signInInWeddingEditor())) return;
        }
      }
      if (await ensurePosterPayment(showToast, format, getPricing())) return await produce();
    } finally {
      weddingExportInProgress = false;
      select.disabled = false;
    }
  }
  function downloadPNG() {
    return runExport(selected, performDownloadPNG);
  }
  function downloadPDF() {
    return runExport("a4-pdf", performDownloadPDF);
  }
  select.addEventListener("change", () => {
    selected = select.value;
    localStorage.setItem(storageKey, selected);
    refreshPreview();
    window.mdcTrack?.("poster_size_select", { export_format: selected });
  });
  pdfButton.addEventListener("click", downloadPDF);
  refreshPreview();
  return {
    refreshPreview,
    copyToModal,
    downloadPNG,
    downloadPDF,
    makeOutputCanvas,
    get format() {
      return selected;
    },
  };
}
