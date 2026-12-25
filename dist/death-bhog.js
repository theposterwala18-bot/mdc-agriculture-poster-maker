import {hasPhotoAlpha,drawTransparentPhoto} from "./photo-alpha.js?v=1";
import {mountDraftEditor,matchingState,restoreDraftFormat} from "./saved-designs.js?v=2";
import { createPosterExportController } from "./poster-export.js?v=5.9.2";
import { createModuleBackgroundController } from "./module-background.js?v=5.8.1";

const canvas = document.getElementById("bhogPosterCanvas");
const ctx = canvas.getContext("2d");
const modalCanvas = document.getElementById("bhogModalCanvas");
const modalCtx = modalCanvas.getContext("2d");

const W = 1080;
const H = 1620;
const FONT = '"Noto Sans Gurmukhi", "Raavi", sans-serif';
let exportController;
let draftUI;
let backgroundController;

function installStableTextAlignment(context) {
  const nativeFillText = CanvasRenderingContext2D.prototype.fillText;
  context.fillText = function stableFillText(text, x, y, maxWidth) {
    const align = this.textAlign;
    const measuredWidth = this.measureText(String(text ?? "")).width;
    let drawX = x;
    if (align === "center") drawX -= measuredWidth / 2;
    else if (align === "right" || align === "end") drawX -= measuredWidth;
    this.save();
    this.textAlign = "left";
    if (Number.isFinite(maxWidth)) nativeFillText.call(this, text, drawX, y, maxWidth);
    else nativeFillText.call(this, text, drawX, y);
    this.restore();
  };
}

installStableTextAlignment(ctx);

const templates = [
  { id: 19, name: "Royal Blue Floral Bhog • Center Photo", note: "ਨਵੇਂ reference ਤੋਂ — blue sky, gold portrait, white florals, navy event panels", look: "center", bg: "#f1f8ff", border: "#d9a72c", accent: "#082f69", text: "#102e65", gold: "#d2a02f" },
  { id: 20, name: "Royal Navy Antim Sanskar • Left Photo", note: "ਨਵੇਂ reference ਤੋਂ — ਖੱਬੇ ਵੱਡੀ photo, ਸੱਜੇ details, navy-gold plaques", look: "left", bg: "#f4faff", border: "#bd9433", accent: "#092c70", text: "#103173", gold: "#d0a32b" },
  { id: 1, name: "Cream Floral Tribute", note: "Cream, navy ਅਤੇ gold — centered portrait", look: "center", bg: "#fff8e6", border: "#b88724", accent: "#072a45", text: "#4b120f", gold: "#bf8a25" },
  { id: 2, name: "Black Gold Memorial", note: "Dark premium layout — ਵੱਡੀ photo ਅਤੇ gold details", look: "center", bg: "#101010", border: "#cf9d2e", accent: "#76150d", text: "#e8bb43", gold: "#e0b23e" },
  { id: 3, name: "Photo Left Classic", note: "ਖੱਬੇ portrait, ਸੱਜੇ details ਅਤੇ venue panel", look: "left", bg: "#fffaf0", border: "#bd974c", accent: "#c39b4c", text: "#5a120f", gold: "#c39b4c" },
  { id: 4, name: "Maroon Simple Notice", note: "White, maroon ਅਤੇ brown — ਸਾਫ਼ traditional layout", look: "center", bg: "#fff", border: "#6e3827", accent: "#792e27", text: "#722e27", gold: "#b89c72" },
  { id: 5, name: "Hanging Lamps Tribute", note: "White-gold arch, hanging lamps ਅਤੇ floral portrait", look: "center", bg: "#fffdf8", border: "#c69a3a", accent: "#4b2315", text: "#651713", gold: "#c89b37" },
  { id: 6, name: "Pearl Rose Memorial", note: "Pearl oval frame, rose corners ਅਤੇ compact details", look: "center", bg: "#fff4e6", border: "#ae7b32", accent: "#9a6b2c", text: "#6f431f", gold: "#c99c53" },
  { id: 7, name: "Royal Ivory Ardas", note: "Antique ivory, temple watermark ਅਤੇ rich brown-gold hierarchy", look: "center", bg: "#fff8e8", border: "#bd8a28", accent: "#6f230d", text: "#54200f", gold: "#c5922e" },
  { id: 8, name: "Golden Lamp Memorial", note: "Clean white-gold portrait, hanging lamps ਅਤੇ maroon focus", look: "center", bg: "#fffdf8", border: "#c79c3a", accent: "#601416", text: "#4d1714", gold: "#ca9b34" },
  { id: 9, name: "Heirloom Rose Tribute", note: "Ornate pearl portrait, soft roses ਅਤੇ elegant family details", look: "center", bg: "#fff7eb", border: "#a9782d", accent: "#7b4b22", text: "#5f3519", gold: "#c49346" },
  { id: 10, name: "Golden Gurdwara Ardas", note: "Ivory-gold memorial, Gurdwara watermark ਅਤੇ clear event panels", look: "center", bg: "#fffaf0", border: "#b98327", accent: "#7b250e", text: "#4f2414", gold: "#c58d2b" },
  { id: 11, name: "Navy Remembrance", note: "Cream, royal navy name panel, diyas ਅਤੇ clean information rows", look: "center", bg: "#fff9e8", border: "#b78926", accent: "#082d68", text: "#122f62", gold: "#c69228" },
  { id: 12, name: "Classic Sangat Notice", note: "Minimal ivory-gold layout, red name ਅਤੇ bold black event band", look: "center", bg: "#fffdf0", border: "#b78629", accent: "#9d1b12", text: "#1d1915", gold: "#c49338" },
  { id: 13, name: "Wheat Ardas Tribute", note: "Warm antique paper, wheat florals ਅਤੇ dignified maroon hierarchy", look: "center", bg: "#fbf1df", border: "#b59460", accent: "#9d1f1b", text: "#47261d", gold: "#b68b48" },
  { id: 14, name: "Royal Burgundy Memorial", note: "Burgundy-gold floral portrait, statement banner ਅਤੇ premium date panel", look: "center", bg: "#fff8e5", border: "#8f1628", accent: "#891126", text: "#26170f", gold: "#c49735" },
  { id: 15, name: "Rose Vine Tribute", note: "White-gold canvas, green rose vines ਅਤੇ soft peach typography", look: "center", bg: "#fffefa", border: "#c3a145", accent: "#43816d", text: "#3f806d", gold: "#c79b4e" },
  { id: 16, name: "Navy Gold Ardas", note: "Royal navy name banner, white florals ਅਤੇ clear icon-style event rows", look: "center", bg: "#fff8e5", border: "#0b376f", accent: "#082f69", text: "#102f5d", gold: "#c39328" },
  { id: 17, name: "Minimal Ivory Memorial", note: "Spacious ivory layout, blue-red hierarchy ਅਤੇ elegant floral portrait", look: "center", bg: "#fffdf2", border: "#b58b3b", accent: "#9d1223", text: "#123b78", gold: "#c29b50" },
  { id: 18, name: "Red Rose Bhog", note: "Soft ivory, red rose frame ਅਤੇ strong bhog information hierarchy", look: "center", bg: "#fffaf0", border: "#9f1722", accent: "#a20e20", text: "#173d78", gold: "#c69b42" }
];

const defaultState = {
  templateId: templates[0].id,
  portrait: null,
  venueImage: null,
  portraitScale: 1,
  portraitX: 0,
  portraitY: 0,
  symbol: "☬",
  prayer: "ੴ ਸ੍ਰੀ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ ॥",
  noticeTitle: "ਪਾਠ ਦਾ ਭੋਗ",
  personName: "ਸਵ. ਨਾਮ ਇੱਥੇ ਲਿਖੋ",
  identityLine: "(ਪਿੰਡ / ਅਹੁਦਾ)",
  passingDate: "1 ਸਤੰਬਰ 2026",
  introText: "ਬੜੇ ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ਸਾਡੇ ਸਤਿਕਾਰਯੋਗ ਸਾਨੂੰ ਸਦੀਵੀ ਵਿਛੋੜਾ ਦੇ ਗਏ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਆਤਮਿਕ ਸ਼ਾਂਤੀ ਲਈ ਰੱਖੇ ਸਹਿਜ ਪਾਠ ਦਾ ਭੋਗ ਅਤੇ ਅੰਤਿਮ ਅਰਦਾਸ ਹੇਠ ਲਿਖੇ ਅਨੁਸਾਰ ਹੋਵੇਗੀ।",
  eventTitle: "ਸਹਿਜ ਪਾਠ ਦਾ ਭੋਗ ਅਤੇ ਅੰਤਿਮ ਅਰਦਾਸ",
  eventDate: "8 ਸਤੰਬਰ 2026",
  eventDay: "ਮੰਗਲਵਾਰ",
  eventTime: "ਦੁਪਹਿਰ 12:00 ਤੋਂ 1:00 ਵਜੇ ਤੱਕ",
  venue: "ਗੁਰਦੁਆਰਾ ਸਾਹਿਬ, ਪਿੰਡ ਦਾ ਨਾਮ, ਜ਼ਿਲ੍ਹਾ ਮਾਨਸਾ",
  invitationText: "ਆਪ ਜੀ ਨੂੰ ਅੰਤਿਮ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਦੀ ਨਿਮਰ ਬੇਨਤੀ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।",
  familyNames: "ਸਮੂਹ ਪਰਿਵਾਰ ਅਤੇ ਰਿਸ਼ਤੇਦਾਰ",
  phone: "98150 00000",
  phone2: "",
  footerNote: "ਗੁਰੂ ਘਰ ਦੀ ਬਖ਼ਸ਼ਿਸ਼ ਅਤੇ ਸੰਗਤਾਂ ਦੀ ਹਾਜ਼ਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ।"
};

let state = cloneDefaults();
let toastTimer;

function cloneDefaults() {
  return { ...defaultState, portrait: null, venueImage: null };
}

function getTemplate() {
  return templates.find((template) => template.id === Number(state.templateId)) || templates[0];
}

function setFont(context, size, weight = 700) {
  context.font = `${weight} ${size}px ${FONT}`;
}

function roundedPath(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function fillRound(context, x, y, width, height, radius, color) {
  roundedPath(context, x, y, width, height, radius);
  context.fillStyle = color;
  context.fill();
}

function strokeRound(context, x, y, width, height, radius, color, lineWidth = 2) {
  roundedPath(context, x, y, width, height, radius);
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.stroke();
}

function wrapLines(context, text, maxWidth) {
  const paragraphs = String(text || "").split(/\n+/);
  const lines = [];
  paragraphs.forEach((paragraph) => {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    let line = "";
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width <= maxWidth) {
        line = test;
      } else {
        if (line) lines.push(line);
        if (context.measureText(word).width <= maxWidth) {
          line = word;
        } else {
          let part = "";
          for (const character of word) {
            if (context.measureText(part + character).width > maxWidth && part) {
              lines.push(part);
              part = character;
            } else {
              part += character;
            }
          }
          line = part;
        }
      }
    });
    if (line) lines.push(line);
  });
  return lines.length ? lines : [""];
}

function fitSize(text, maxWidth, start, min = 18, weight = 800) {
  let size = start;
  while (size > min) {
    setFont(ctx, size, weight);
    if (ctx.measureText(String(text || " ")).width <= maxWidth) break;
    size -= 1;
  }
  return size;
}

function drawTextBlock(text, x, y, maxWidth, options = {}) {
  const align = options.align || "center";
  const weight = options.weight || 700;
  const maxLines = options.maxLines || 3;
  const minSize = options.minSize || 18;
  let size = options.size || 32;
  let lines = [];
  while (size > minSize) {
    setFont(ctx, size, weight);
    lines = wrapLines(ctx, text, maxWidth);
    if (lines.length <= maxLines) break;
    size -= 1;
  }
  setFont(ctx, size, weight);
  lines = wrapLines(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[lines.length - 1];
    while (last.length > 2 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[lines.length - 1] = `${last}…`;
  }
  const lineHeight = options.lineHeight || Math.round(size * 1.34);
  ctx.fillStyle = options.color || "#241914";
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return { lines: lines.length, height: lines.length * lineHeight, size };
}

function drawCover(image, x, y, width, height, scale = 1, offsetX = 0, offsetY = 0) {
  if (!image?.naturalWidth) return;
  const base = Math.max(width / image.naturalWidth, height / image.naturalHeight) * scale;
  const drawW = image.naturalWidth * base;
  const drawH = image.naturalHeight * base;
  ctx.drawImage(image, x + (width - drawW) / 2 + offsetX, y + (height - drawH) / 2 + offsetY, drawW, drawH);
}

function drawPortrait(x, y, width, height, options = {}) {
  if(hasPhotoAlpha(state.portrait)){drawTransparentPhoto(ctx,state.portrait,x,y,width,height,state.portraitScale,state.portraitX,state.portraitY);return;}
  ctx.save();
  ctx.beginPath();
  if (options.oval) {
    ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
  }
  ctx.clip();
  ctx.fillStyle = options.placeholder || "#ece6da";
  ctx.fillRect(x, y, width, height);
  if (state.portrait) {
    drawCover(state.portrait, x, y, width, height, state.portraitScale, state.portraitX, state.portraitY);
  } else {
    ctx.fillStyle = options.placeholderText || "#8f7c67";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(ctx, Math.min(30, width / 7), 800);
    ctx.fillText("ਫੋਟੋ Upload ਕਰੋ", x + width / 2, y + height / 2);
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = options.border || "#c59637";
  ctx.lineWidth = options.lineWidth || 10;
  ctx.beginPath();
  if (options.oval) ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
  else ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawVenueImage(x, y, width, height, border) {
  if(hasPhotoAlpha(state.venueImage)){drawTransparentPhoto(ctx,state.venueImage,x,y,width,height);return;}
  ctx.save();
  roundedPath(ctx, x, y, width, height, 24);
  ctx.clip();
  ctx.fillStyle = "#f3eddf";
  ctx.fillRect(x, y, width, height);
  if (state.venueImage) {
    drawCover(state.venueImage, x, y, width, height, 1);
  } else {
    ctx.fillStyle = "#8a704c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(ctx, 23, 800);
    ctx.fillText("ਸਥਾਨ ਦੀ ਫੋਟੋ", x + width / 2, y + height / 2);
  }
  ctx.restore();
  strokeRound(ctx, x, y, width, height, 24, border, 5);
}

function drawBorder(color, inner = "#f0dba8", dark = false) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 13;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.lineWidth = 3;
  ctx.strokeStyle = inner;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setFont(ctx, 34, 700);
  [[68, 70], [W - 68, 70], [68, H - 70], [W - 68, H - 70]].forEach(([x, y]) => ctx.fillText(dark ? "✦" : "❦", x, y));
}

function drawTopPrayer(color, symbolColor, y = 63, maxWidth = 720) {
  ctx.fillStyle = symbolColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setFont(ctx, 72, 700);
  if (state.symbol) {
    ctx.fillText(state.symbol, 100, y + 34);
    ctx.fillText(state.symbol, W - 100, y + 34);
  }
  drawTextBlock(state.prayer, W / 2, y, maxWidth, { size: 31, minSize: 20, weight: 800, maxLines: 2, color, lineHeight: 42 });
}

function drawName(centerX, y, width, color, maxSize = 58) {
  const size = fitSize(state.personName, width, maxSize, 30, 900);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, size, 900);
  ctx.fillText(state.personName, centerX, y);
  if (state.identityLine) drawTextBlock(state.identityLine, centerX, y + size + 8, width, { size: 27, minSize: 20, weight: 700, maxLines: 1, color });
}

function drawPhoneFooter(y, color, background) {
  const phones = [state.phone, state.phone2].filter(Boolean).join("  •  ");
  if (!phones) return;
  fillRound(ctx, 175, y, 730, 68, 31, background);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const size = fitSize(`☎  ਸੰਪਰਕ: ${phones}`, 680, 31, 19, 900);
  setFont(ctx, size, 900);
  ctx.fillText(`☎  ਸੰਪਰਕ: ${phones}`, W / 2, y + 36);
}

function drawCreamFloral(template) {
  const gradient = ctx.createRadialGradient(W / 2, 410, 60, W / 2, 720, 920);
  gradient.addColorStop(0, "#fffdf3");
  gradient.addColorStop(1, "#fff3d6");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#ead39b");
  drawTopPrayer("#302a24", template.gold, 62, 740);

  ctx.fillStyle = "rgba(194,145,52,.18)";
  ctx.textAlign = "center";
  setFont(ctx, 86, 400);
  ctx.fillText("❀", 112, 300); ctx.fillText("❀", W - 112, 300);
  setFont(ctx, 58, 400);
  ctx.fillText("❦", 118, 410); ctx.fillText("❦", W - 118, 410);

  drawPortrait(300, 154, 480, 480, { border: template.gold, lineWidth: 12, placeholder: "#efe6d1" });
  fillRound(ctx, 270, 660, 540, 76, 22, template.accent);
  strokeRound(ctx, 270, 660, 540, 76, 22, template.gold, 5);
  drawTextBlock(state.noticeTitle, W / 2, 671, 480, { size: 42, minSize: 27, weight: 900, maxLines: 1, color: "#f5cf72" });
  drawName(W / 2, 758, 880, template.text, 62);
  drawTextBlock(state.introText, W / 2, 875, 850, { size: 28, minSize: 22, weight: 600, maxLines: 4, color: "#32251d", lineHeight: 39 });

  fillRound(ctx, 150, 1040, 780, 118, 26, "#6c3414");
  strokeRound(ctx, 150, 1040, 780, 118, 26, template.gold, 4);
  drawTextBlock(state.eventTitle, W / 2, 1052, 710, { size: 34, minSize: 23, weight: 900, maxLines: 2, color: "#fff0c4", lineHeight: 42 });
  drawTextBlock(`${state.eventDate} • ${state.eventDay}\n${state.eventTime}`, W / 2, 1169, 890, { size: 30, minSize: 22, weight: 800, maxLines: 2, color: template.text, lineHeight: 40 });
  drawTextBlock(`⌖  ${state.venue}`, W / 2, 1258, 890, { size: 28, minSize: 20, weight: 800, maxLines: 2, color: "#432217", lineHeight: 38 });
  drawTextBlock(state.invitationText, W / 2, 1347, 880, { size: 22, minSize: 18, weight: 600, maxLines: 2, color: "#5b4636", lineHeight: 31 });
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`, W / 2, 1414, 860, { size: 23, minSize: 18, weight: 800, maxLines: 2, color: template.accent, lineHeight: 32 });
  drawPhoneFooter(1500, "#fff2c4", template.accent);
}

function drawBlackGold(template) {
  const gradient = ctx.createRadialGradient(W / 2, 470, 40, W / 2, 720, 980);
  gradient.addColorStop(0, "#263039");
  gradient.addColorStop(.38, "#111315");
  gradient.addColorStop(1, "#050505");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#795b1c", true);
  drawTopPrayer("#f4d985", template.gold, 58, 760);

  ctx.save();
  ctx.shadowColor = "rgba(240,213,158,.5)";
  ctx.shadowBlur = 45;
  drawPortrait(245, 175, 590, 590, { border: template.gold, lineWidth: 12, placeholder: "#22262a", placeholderText: "#c9a957" });
  ctx.restore();
  ctx.fillStyle = "#e7d09d";
  ctx.textAlign = "center";
  setFont(ctx, 64, 400);
  ctx.fillText("❀  ❀  ❀", W / 2, 748);

  fillRound(ctx, 100, 792, 880, 92, 14, "#6c100b");
  strokeRound(ctx, 100, 792, 880, 92, 14, template.gold, 5);
  drawName(W / 2, 810, 820, "#f4d671", 49);
  drawTextBlock(state.introText, W / 2, 930, 870, { size: 26, minSize: 20, weight: 600, maxLines: 4, color: "#f4f0e6", lineHeight: 37 });
  drawTextBlock(state.eventTitle, W / 2, 1088, 860, { size: 48, minSize: 30, weight: 900, maxLines: 2, color: "#f5c52e", lineHeight: 55 });

  const rows = [
    ["▣", "ਮਿਤੀ", `${state.eventDate} • ${state.eventDay}`],
    ["◷", "ਸਮਾਂ", state.eventTime],
    ["⌖", "ਸਥਾਨ", state.venue]
  ];
  rows.forEach(([icon, label, value], index) => {
    const y = 1194 + index * 79;
    strokeRound(ctx, 115, y, 850, 64, 27, "#b99148", 3);
    ctx.fillStyle = "#f1d17c";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    setFont(ctx, 27, 900);
    ctx.fillText(`${icon}  ${label}:`, 150, y + 34);
    drawTextBlock(value, 390, y + 12, 535, { size: 27, minSize: 17, weight: 800, maxLines: 1, color: "#f6f3e9", align: "left", lineHeight: 34 });
  });
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`, W / 2, 1442, 850, { size: 24, minSize: 18, weight: 700, maxLines: 2, color: "#f1e8cf", lineHeight: 32 });
  drawPhoneFooter(1520, "#17120c", "#e1b33c");
}

function drawPhotoLeft(template) {
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#e5d3aa");
  drawTextBlock("ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥", W / 2, 54, 700, { size: 32, minSize: 22, weight: 800, maxLines: 1, color: "#251f1a" });
  drawPortrait(65, 152, 350, 540, { oval: true, border: template.gold, lineWidth: 8, placeholder: "#eee7d8" });
  ctx.fillStyle = "#d8ba72";
  ctx.textAlign = "center";
  setFont(ctx, 62, 400);
  ctx.fillText("❀ ❀", 240, 705);

  drawTextBlock(state.prayer, 735, 180, 560, { size: 30, minSize: 21, weight: 800, maxLines: 3, color: "#2e2822", lineHeight: 43 });
  ctx.fillStyle = template.gold;
  ctx.textAlign = "center";
  setFont(ctx, 76, 700);
  ctx.fillText(state.symbol || "ੴ", 735, 315);
  drawTextBlock("ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ", 735, 378, 560, { size: 24, minSize: 19, weight: 700, maxLines: 2, color: "#3d332a", lineHeight: 34 });
  drawName(735, 462, 580, template.text, 54);
  drawTextBlock(`ਸਦੀਵੀ ਵਿਛੋੜਾ ਦੇ ਗਏ — ${state.passingDate}`, 735, 570, 560, { size: 24, minSize: 18, weight: 700, maxLines: 2, color: "#5c3d2c", lineHeight: 34 });

  fillRound(ctx, 190, 755, 700, 65, 20, template.accent);
  drawTextBlock(state.eventTitle, W / 2, 765, 650, { size: 34, minSize: 23, weight: 900, maxLines: 1, color: "#fffaf0" });
  strokeRound(ctx, 135, 835, 810, 168, 28, template.gold, 4);
  drawTextBlock(`${state.eventDate}, ${state.eventDay}\n${state.eventTime}\n${state.venue}`, W / 2, 856, 740, { size: 28, minSize: 20, weight: 750, maxLines: 4, color: "#2f251f", lineHeight: 38 });

  fillRound(ctx, 130, 1025, 820, 210, 24, "#fffdf7");
  strokeRound(ctx, 130, 1025, 820, 210, 24, "#d7bb7a", 4);
  drawVenueImage(160, 1060, 310, 135, template.gold);
  drawTextBlock(state.venue, 705, 1072, 410, { size: 29, minSize: 20, weight: 900, maxLines: 3, color: template.text, lineHeight: 39 });
  drawTextBlock(state.invitationText, W / 2, 1260, 870, { size: 24, minSize: 19, weight: 600, maxLines: 3, color: "#463931", lineHeight: 34 });
  fillRound(ctx, 390, 1375, 300, 56, 18, template.accent);
  drawTextBlock("ਦੁਖੀ ਹਿਰਦੇ", W / 2, 1385, 260, { size: 27, minSize: 20, weight: 900, maxLines: 1, color: "#fff" });
  drawTextBlock(state.familyNames, W / 2, 1445, 820, { size: 24, minSize: 18, weight: 700, maxLines: 2, color: "#352820", lineHeight: 32 });
  drawPhoneFooter(1510, "#fff", template.text);
}

function drawMaroon(template) {
  ctx.fillStyle = "#f9f9f6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#6d3a2b";
  ctx.fillRect(0, 0, 44, H); ctx.fillRect(W - 44, 0, 44, H);
  drawBorder(template.border, "#bda477");
  drawTopPrayer(template.text, template.text, 58, 690);
  drawTextBlock(state.noticeTitle, W / 2, 160, 760, { size: 56, minSize: 34, weight: 900, maxLines: 1, color: template.text });
  drawPortrait(345, 245, 390, 450, { oval: true, border: template.text, lineWidth: 7, placeholder: "#e7e7e4" });
  ctx.fillStyle = "#8d342d";
  ctx.textAlign = "center";
  setFont(ctx, 50, 400);
  ctx.fillText("❀", 270, 470); ctx.fillText("❀", W - 270, 470);
  drawTextBlock("ਆਪ ਜੀ ਨੂੰ ਬੜੇ ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ", W / 2, 725, 860, { size: 24, minSize: 19, weight: 700, maxLines: 2, color: template.text, lineHeight: 35 });
  drawName(W / 2, 792, 840, template.text, 48);
  drawTextBlock(state.introText, W / 2, 905, 850, { size: 25, minSize: 19, weight: 600, maxLines: 4, color: "#4f302b", lineHeight: 35 });
  fillRound(ctx, 130, 1055, 820, 74, 18, template.accent);
  drawTextBlock(state.eventTitle, W / 2, 1067, 760, { size: 37, minSize: 24, weight: 900, maxLines: 1, color: "#fff" });
  drawTextBlock(`${state.eventDate}, ${state.eventDay}\n${state.eventTime}`, W / 2, 1150, 840, { size: 32, minSize: 22, weight: 900, maxLines: 2, color: template.text, lineHeight: 43 });
  drawTextBlock(state.venue, W / 2, 1247, 850, { size: 27, minSize: 20, weight: 750, maxLines: 2, color: "#8b2f29", lineHeight: 38 });
  drawTextBlock(state.invitationText, W / 2, 1332, 860, { size: 22, minSize: 18, weight: 600, maxLines: 2, color: "#4f302b", lineHeight: 31 });
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`, W / 2, 1404, 820, { size: 23, minSize: 18, weight: 800, maxLines: 2, color: template.text, lineHeight: 31 });
  drawPhoneFooter(1490, "#fff", template.accent);
}

function drawLeafSpray(centerX, y, width, flowerColor = "#fff8e8", leafColor = "#758a51", gold = "#c49a44") {
  ctx.save();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX - width / 2, y + 18);
  ctx.quadraticCurveTo(centerX, y - 38, centerX + width / 2, y + 18);
  ctx.stroke();

  for (let index = -5; index <= 5; index += 1) {
    const x = centerX + index * (width / 12);
    const rise = Math.abs(index) * 4;
    ctx.save();
    ctx.translate(x, y - 12 + rise);
    ctx.rotate(index * 0.14);
    ctx.fillStyle = leafColor;
    ctx.beginPath();
    ctx.ellipse(index < 0 ? -15 : 15, 12, 10, 27, index < 0 ? -0.6 : 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  [-150, -72, 0, 72, 150].forEach((offset, index) => {
    const radius = index === 2 ? 34 : 28;
    const fy = y + (index % 2 ? 10 : 0);
    ctx.fillStyle = flowerColor;
    for (let petal = 0; petal < 7; petal += 1) {
      const angle = (Math.PI * 2 * petal) / 7;
      ctx.beginPath();
      ctx.ellipse(centerX + offset + Math.cos(angle) * radius * .72, fy + Math.sin(angle) * radius * .72, radius * .55, radius * .32, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(centerX + offset, fy, radius * .28, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawHangingLamp(x, topY, lampY, gold) {
  ctx.save();
  ctx.strokeStyle = gold;
  ctx.fillStyle = gold;
  ctx.lineWidth = 4;
  ctx.setLineDash([7, 8]);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(x, lampY - 46);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x - 42, lampY - 24);
  ctx.quadraticCurveTo(x, lampY + 18, x + 42, lampY - 24);
  ctx.quadraticCurveTo(x, lampY + 44, x - 42, lampY - 24);
  ctx.fill();
  const flame = ctx.createRadialGradient(x, lampY - 38, 2, x, lampY - 38, 28);
  flame.addColorStop(0, "#fff8bd");
  flame.addColorStop(.45, "#ffbd31");
  flame.addColorStop(1, "rgba(255,121,15,0)");
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(x, lampY - 42, 18, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPearlPortrait(x, y, width, height, gold) {
  ctx.save();
  ctx.shadowColor = "rgba(111,67,31,.22)";
  ctx.shadowBlur = 28;
  drawPortrait(x, y, width, height, { oval: true, border: gold, lineWidth: 10, placeholder: "#f2e5d2" });
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#fff8df";
  ctx.strokeStyle = "#b98435";
  ctx.lineWidth = 2;
  const pearls = 42;
  for (let index = 0; index < pearls; index += 1) {
    const angle = (Math.PI * 2 * index) / pearls;
    const px = x + width / 2 + Math.cos(angle) * (width / 2 + 15);
    const py = y + height / 2 + Math.sin(angle) * (height / 2 + 15);
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHangingLampsTribute(template) {
  const gradient = ctx.createRadialGradient(W / 2, 380, 80, W / 2, 820, 1000);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(.55, "#fffdf7");
  gradient.addColorStop(1, "#f8edda");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#ead6a4");
  drawTextBlock("ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ੴ", W / 2, 38, 650, { size: 29, minSize: 21, weight: 900, maxLines: 1, color: "#1f1d1a" });
  drawTextBlock(state.prayer, W / 2, 86, 720, { size: 27, minSize: 20, weight: 750, maxLines: 2, color: "#342a22", lineHeight: 36 });

  ctx.fillStyle = template.gold;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setFont(ctx, 82, 700);
  ctx.fillText(state.symbol || "☬", 116, 108);
  ctx.fillText(state.symbol || "☬", W - 116, 108);
  drawHangingLamp(116, 152, 475, template.gold);
  drawHangingLamp(W - 116, 152, 475, template.gold);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(286, 664);
  ctx.lineTo(286, 314);
  ctx.quadraticCurveTo(286, 154, W / 2, 145);
  ctx.quadraticCurveTo(794, 154, 794, 314);
  ctx.lineTo(794, 664);
  ctx.clip();
  ctx.fillStyle = "#f1e7d7";
  ctx.fillRect(286, 145, 508, 519);
  if (state.portrait) drawCover(state.portrait, 286, 145, 508, 519, state.portraitScale, state.portraitX, state.portraitY);
  else {
    ctx.fillStyle = "#927b62";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(ctx, 30, 800);
    ctx.fillText("ਫੋਟੋ Upload ਕਰੋ", W / 2, 410);
  }
  ctx.restore();
  ctx.strokeStyle = template.gold;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(286, 664);
  ctx.lineTo(286, 314);
  ctx.quadraticCurveTo(286, 154, W / 2, 145);
  ctx.quadraticCurveTo(794, 154, 794, 314);
  ctx.lineTo(794, 664);
  ctx.stroke();
  drawLeafSpray(W / 2, 650, 610, "#fffdf3", "#81965d", template.gold);

  fillRound(ctx, 110, 730, 860, 88, 38, template.accent);
  strokeRound(ctx, 110, 730, 860, 88, 38, template.gold, 5);
  ctx.fillStyle = "#ffe9ae";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, fitSize(state.personName, 800, 48, 28, 900), 900);
  ctx.fillText(state.personName, W / 2, 746);
  drawTextBlock(state.identityLine, W / 2, 836, 780, { size: 25, minSize: 19, weight: 750, maxLines: 1, color: "#3e2b22" });
  drawTextBlock(state.introText, W / 2, 887, 860, { size: 25, minSize: 19, weight: 600, maxLines: 4, color: "#372a23", lineHeight: 35 });
  drawTextBlock(state.eventTitle, W / 2, 1030, 860, { size: 48, minSize: 29, weight: 900, maxLines: 2, color: template.text, lineHeight: 53 });

  strokeRound(ctx, 120, 1142, 840, 79, 32, template.gold, 4);
  fillRound(ctx, 120, 1142, 410, 79, 32, template.text);
  drawTextBlock(state.eventDate, 325, 1157, 360, { size: 31, minSize: 21, weight: 900, maxLines: 1, color: "#fff" });
  drawTextBlock(state.eventDay, 740, 1157, 360, { size: 31, minSize: 21, weight: 900, maxLines: 1, color: template.text });
  drawTextBlock(state.eventTime, W / 2, 1242, 820, { size: 28, minSize: 20, weight: 800, maxLines: 2, color: "#37271f", lineHeight: 37 });
  drawTextBlock(`⌖  ${state.venue}`, W / 2, 1318, 860, { size: 27, minSize: 19, weight: 850, maxLines: 2, color: template.text, lineHeight: 37 });
  drawTextBlock(state.invitationText, W / 2, 1401, 850, { size: 22, minSize: 17, weight: 650, maxLines: 2, color: "#4b3a30", lineHeight: 30 });
  drawTextBlock(`ਬੇਨਤੀ ਕਰਤਾ: ${state.familyNames}`, W / 2, 1468, 820, { size: 23, minSize: 18, weight: 850, maxLines: 1, color: template.accent });
  drawPhoneFooter(1512, "#fff4d1", template.accent);
}

function drawPearlRoseMemorial(template) {
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, "#fffaf1");
  gradient.addColorStop(.5, "#faeddc");
  gradient.addColorStop(1, "#fff8ec");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#ead1a7");

  ctx.fillStyle = "rgba(171,112,61,.13)";
  ctx.textAlign = "center";
  setFont(ctx, 100, 400);
  ctx.fillText("❀", 120, 118); ctx.fillText("❀", W - 120, 118);
  setFont(ctx, 68, 700);
  ctx.fillStyle = template.gold;
  ctx.fillText(state.symbol || "☬", W / 2, 88);
  drawTextBlock(state.prayer, W / 2, 126, 760, { size: 28, minSize: 20, weight: 800, maxLines: 2, color: "#513b2c", lineHeight: 38 });

  drawPearlPortrait(300, 205, 480, 610, template.gold);
  drawLeafSpray(W / 2, 795, 620, "#f5d7d0", "#6f8050", template.gold);
  ctx.fillStyle = template.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, fitSize(state.personName, 900, 55, 29, 900), 900);
  ctx.fillText(state.personName, W / 2, 862);
  drawTextBlock(state.identityLine, W / 2, 928, 820, { size: 25, minSize: 18, weight: 750, maxLines: 1, color: "#513b2c" });
  drawTextBlock(state.noticeTitle, W / 2, 972, 840, { size: 38, minSize: 25, weight: 900, maxLines: 1, color: "#31251e" });
  drawTextBlock(state.introText, W / 2, 1029, 870, { size: 23, minSize: 18, weight: 600, maxLines: 3, color: "#4e4036", lineHeight: 32 });

  ctx.strokeStyle = template.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(210, 1144); ctx.lineTo(870, 1144); ctx.stroke();
  drawTextBlock(state.eventTitle, W / 2, 1166, 860, { size: 38, minSize: 25, weight: 900, maxLines: 2, color: template.text, lineHeight: 45 });
  drawTextBlock(`ਮਿਤੀ: ${state.eventDate} (${state.eventDay})`, W / 2, 1262, 870, { size: 27, minSize: 19, weight: 850, maxLines: 1, color: "#3d3027" });
  drawTextBlock(`ਸਮਾਂ: ${state.eventTime}`, W / 2, 1307, 870, { size: 26, minSize: 18, weight: 800, maxLines: 1, color: "#3d3027" });
  drawTextBlock(`ਸਥਾਨ: ${state.venue}`, W / 2, 1354, 870, { size: 25, minSize: 18, weight: 800, maxLines: 2, color: template.text, lineHeight: 34 });

  fillRound(ctx, 90, 1430, 900, 112, 18, "rgba(255,255,255,.75)");
  strokeRound(ctx, 90, 1430, 900, 112, 18, "#d6b77d", 3);
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`, W / 2, 1447, 830, { size: 23, minSize: 17, weight: 800, maxLines: 2, color: "#433227", lineHeight: 31 });
  const phones = [state.phone, state.phone2].filter(Boolean).join("  •  ");
  if (phones) drawTextBlock(`☎  ${phones}`, W / 2, 1508, 820, { size: 27, minSize: 18, weight: 900, maxLines: 1, color: template.text });
}

function drawPremiumRose(x, y, scale = 1, petal = "#f4d8cf", center = "#d7a650") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = "rgba(83,49,22,.16)";
  ctx.shadowBlur = 12;
  for (let ring = 3; ring >= 0; ring -= 1) {
    const count = 5 + ring * 2;
    const radius = 6 + ring * 10;
    ctx.fillStyle = ring === 0 ? center : petal;
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + ring * .28;
      ctx.beginPath();
      ctx.ellipse(Math.cos(angle) * radius, Math.sin(angle) * radius, 15 + ring * 2, 8 + ring * 2, angle, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPremiumFloralCorner(x, y, mirrorX = 1, mirrorY = 1, rose = "#f1d8ce", leaf = "#718053", gold = "#c29440") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(mirrorX, mirrorY);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(75, 20, 118, 70, 154, 145);
  ctx.stroke();
  [[38, 18, -.65], [72, 39, -.35], [98, 70, -.7], [121, 102, -.28], [142, 132, -.62]].forEach(([lx, ly, angle]) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle);
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
  drawPremiumRose(x + mirrorX * 30, y + mirrorY * 28, .92, rose, gold);
  drawPremiumRose(x + mirrorX * 92, y + mirrorY * 74, .63, "#fffaf0", gold);
}

function drawGoldDivider(y, color = "#c39235", width = 630) {
  const start = (W - width) / 2;
  const gradient = ctx.createLinearGradient(start, y, start + width, y);
  gradient.addColorStop(0, "rgba(195,146,53,0)");
  gradient.addColorStop(.18, color);
  gradient.addColorStop(.82, color);
  gradient.addColorStop(1, "rgba(195,146,53,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(start, y, width, 3);
  ctx.save();
  ctx.translate(W / 2, y + 1);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = color;
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();
}

function drawTempleWatermark(x, y, width, height, color = "rgba(170,125,48,.10)") {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.fillRect(width * .12, height * .48, width * .76, height * .35);
  ctx.fillRect(width * .02, height * .62, width * .18, height * .21);
  ctx.fillRect(width * .80, height * .62, width * .18, height * .21);
  [width * .11, width * .5, width * .89].forEach((cx, index) => {
    const domeY = index === 1 ? height * .31 : height * .48;
    const radius = index === 1 ? width * .22 : width * .105;
    ctx.beginPath();
    ctx.arc(cx, domeY + radius, radius, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 4, domeY - 25, 8, 28);
  });
  for (let index = 0; index < 5; index += 1) ctx.fillRect(width * .18 + index * width * .145, height * .55, width * .07, height * .28);
  ctx.beginPath();
  ctx.moveTo(0, height * .84);
  ctx.lineTo(width, height * .84);
  ctx.stroke();
  ctx.restore();
}

function drawRoyalIvoryArdas(template) {
  const paper = ctx.createRadialGradient(W * .58, 420, 80, W / 2, 780, 1050);
  paper.addColorStop(0, "#fffdf5");
  paper.addColorStop(.62, "#fff8e9");
  paper.addColorStop(1, "#f4e4c9");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  drawTempleWatermark(40, 172, 360, 385);
  drawBorder(template.border, "#ead19a");
  drawPremiumFloralCorner(45, 50, 1, 1, "#fffaf0", "#83915f", template.gold);
  drawPremiumFloralCorner(W - 45, 50, -1, 1, "#fffaf0", "#83915f", template.gold);

  ctx.fillStyle = template.gold;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, 82, 800);
  ctx.fillText(state.symbol || "☬", W / 2, 35);
  drawTextBlock(state.prayer, 795, 80, 465, { size: 25, minSize: 18, weight: 800, maxLines: 3, color: "#4a2f20", lineHeight: 35 });
  drawPortrait(338, 145, 430, 430, { border: template.gold, lineWidth: 11, placeholder: "#eee2cc" });
  drawLeafSpray(W / 2, 548, 560, "#fffaf0", "#7d8d5a", template.gold);

  drawTextBlock(state.noticeTitle, W / 2, 608, 900, { size: 62, minSize: 38, weight: 900, maxLines: 1, color: template.accent });
  fillRound(ctx, 225, 710, 630, 84, 35, template.accent);
  strokeRound(ctx, 225, 710, 630, 84, 35, template.gold, 5);
  drawTextBlock(state.personName, W / 2, 724, 565, { size: 43, minSize: 27, weight: 900, maxLines: 1, color: "#fff5d7" });
  drawTextBlock(state.identityLine, W / 2, 810, 800, { size: 26, minSize: 19, weight: 800, maxLines: 1, color: "#432b1f" });
  drawTextBlock(state.introText, W / 2, 858, 850, { size: 25, minSize: 19, weight: 650, maxLines: 4, color: "#402d24", lineHeight: 35 });

  fillRound(ctx, 112, 1008, 856, 196, 28, "rgba(255,255,255,.67)");
  strokeRound(ctx, 112, 1008, 856, 196, 28, template.gold, 4);
  drawTextBlock(state.eventTitle, W / 2, 1026, 760, { size: 35, minSize: 23, weight: 900, maxLines: 2, color: template.accent, lineHeight: 42 });
  drawTextBlock(`▣  ${state.eventDate}  •  ${state.eventDay}\n◷  ${state.eventTime}`, W / 2, 1116, 790, { size: 27, minSize: 20, weight: 850, maxLines: 2, color: template.text, lineHeight: 38 });
  drawTextBlock(`⌖  ${state.venue}`, W / 2, 1223, 850, { size: 28, minSize: 20, weight: 900, maxLines: 2, color: template.text, lineHeight: 38 });
  drawGoldDivider(1312, template.gold, 690);
  drawTextBlock(state.invitationText, W / 2, 1333, 850, { size: 23, minSize: 18, weight: 650, maxLines: 2, color: "#4d3a2d", lineHeight: 32 });
  drawTextBlock(`ਸੰਪਰਕ: ${state.familyNames}`, W / 2, 1404, 830, { size: 24, minSize: 18, weight: 850, maxLines: 2, color: template.accent, lineHeight: 33 });
  drawPhoneFooter(1492, "#fff4cf", template.accent);
  drawPremiumFloralCorner(42, H - 48, 1, -1, "#fffaf0", "#83915f", template.gold);
  drawPremiumFloralCorner(W - 42, H - 48, -1, -1, "#fffaf0", "#83915f", template.gold);
}

function drawGoldenLampMemorial(template) {
  const paper = ctx.createLinearGradient(0, 0, 0, H);
  paper.addColorStop(0, "#ffffff");
  paper.addColorStop(.62, "#fffefa");
  paper.addColorStop(1, "#f7eddc");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#ead7ad");
  drawTextBlock("ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ੴ", W / 2, 34, 650, { size: 29, minSize: 21, weight: 900, maxLines: 1, color: "#211f1b" });
  drawTextBlock(state.prayer, W / 2, 83, 760, { size: 25, minSize: 19, weight: 800, maxLines: 2, color: "#302720", lineHeight: 35 });
  ctx.fillStyle = template.gold;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setFont(ctx, 84, 700);
  ctx.fillText(state.symbol || "☬", 110, 110);
  ctx.fillText(state.symbol || "☬", W - 110, 110);
  drawHangingLamp(110, 160, 500, template.gold);
  drawHangingLamp(W - 110, 160, 500, template.gold);

  ctx.save();
  ctx.shadowColor = "rgba(131,91,30,.24)";
  ctx.shadowBlur = 26;
  drawPortrait(305, 154, 470, 555, { oval: true, border: template.gold, lineWidth: 9, placeholder: "#f0e8db" });
  ctx.restore();
  drawLeafSpray(W / 2, 680, 630, "#fffdf5", "#7b8f5c", template.gold);

  fillRound(ctx, 105, 755, 870, 92, 40, template.accent);
  strokeRound(ctx, 105, 755, 870, 92, 40, template.gold, 5);
  drawTextBlock(state.personName, W / 2, 770, 800, { size: 48, minSize: 27, weight: 900, maxLines: 1, color: "#fff5d9" });
  drawTextBlock(state.identityLine, W / 2, 864, 830, { size: 25, minSize: 19, weight: 800, maxLines: 1, color: "#33251f" });
  drawTextBlock(state.introText, W / 2, 914, 860, { size: 24, minSize: 18, weight: 650, maxLines: 4, color: "#3d312a", lineHeight: 34 });
  drawTextBlock(state.eventTitle, W / 2, 1052, 890, { size: 49, minSize: 28, weight: 900, maxLines: 2, color: template.accent, lineHeight: 54 });

  strokeRound(ctx, 115, 1172, 850, 82, 32, template.gold, 4);
  fillRound(ctx, 115, 1172, 425, 82, 32, template.accent);
  drawTextBlock(state.eventDate, 327, 1188, 380, { size: 31, minSize: 21, weight: 900, maxLines: 1, color: "#fff" });
  drawTextBlock(state.eventDay, 754, 1188, 360, { size: 31, minSize: 21, weight: 900, maxLines: 1, color: template.accent });
  drawTextBlock(state.eventTime, W / 2, 1270, 820, { size: 28, minSize: 20, weight: 850, maxLines: 2, color: "#342720", lineHeight: 37 });
  drawTextBlock(`⌖  ${state.venue}`, W / 2, 1340, 860, { size: 27, minSize: 19, weight: 850, maxLines: 2, color: template.text, lineHeight: 37 });
  drawTextBlock(state.invitationText, W / 2, 1394, 840, { size: 22, minSize: 17, weight: 650, maxLines: 2, color: "#4c3b32", lineHeight: 30 });
  drawTextBlock(`ਬੇਨਤੀ ਕਰਤਾ: ${state.familyNames}`, W / 2, 1462, 820, { size: 23, minSize: 18, weight: 850, maxLines: 1, color: template.accent });
  drawPhoneFooter(1504, "#fff3cc", template.accent);
}

function drawHeirloomRoseTribute(template) {
  const paper = ctx.createRadialGradient(W / 2, 530, 70, W / 2, 740, 1030);
  paper.addColorStop(0, "#fffdf7");
  paper.addColorStop(.62, "#fff7e9");
  paper.addColorStop(1, "#efdfc8");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#e6c997");
  drawPremiumFloralCorner(48, 52, 1, 1, "#edc6c0", "#738154", template.gold);
  drawPremiumFloralCorner(W - 48, 52, -1, 1, "#edc6c0", "#738154", template.gold);
  drawPremiumFloralCorner(48, H - 52, 1, -1, "#f3d5c6", "#738154", template.gold);
  drawPremiumFloralCorner(W - 48, H - 52, -1, -1, "#f3d5c6", "#738154", template.gold);

  ctx.fillStyle = template.gold;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, 78, 800);
  ctx.fillText(state.symbol || "☬", W / 2, 28);
  drawTextBlock(state.prayer, W / 2, 110, 720, { size: 27, minSize: 20, weight: 800, maxLines: 2, color: "#4d3627", lineHeight: 37 });
  drawPearlPortrait(310, 205, 460, 600, template.gold);
  drawLeafSpray(W / 2, 790, 610, "#f7dfd7", "#788757", template.gold);

  drawTextBlock(state.personName, W / 2, 858, 900, { size: 57, minSize: 30, weight: 900, maxLines: 1, color: template.text });
  drawTextBlock(state.identityLine, W / 2, 938, 820, { size: 27, minSize: 19, weight: 800, maxLines: 1, color: "#513626" });
  drawTextBlock(state.noticeTitle, W / 2, 982, 860, { size: 39, minSize: 25, weight: 900, maxLines: 1, color: template.accent });
  drawTextBlock(state.introText, W / 2, 1040, 860, { size: 23, minSize: 18, weight: 650, maxLines: 3, color: "#4a3a31", lineHeight: 32 });
  drawGoldDivider(1148, template.gold, 650);
  drawTextBlock(state.eventTitle, W / 2, 1170, 870, { size: 38, minSize: 24, weight: 900, maxLines: 2, color: template.text, lineHeight: 45 });
  drawTextBlock(`ਮਿਤੀ: ${state.eventDate} (${state.eventDay})`, W / 2, 1265, 850, { size: 27, minSize: 19, weight: 850, maxLines: 1, color: "#3e2e25" });
  drawTextBlock(`ਸਮਾਂ: ${state.eventTime}`, W / 2, 1310, 850, { size: 26, minSize: 18, weight: 800, maxLines: 1, color: "#3e2e25" });
  drawTextBlock(`ਸਥਾਨ: ${state.venue}`, W / 2, 1356, 860, { size: 25, minSize: 18, weight: 850, maxLines: 2, color: template.text, lineHeight: 34 });
  fillRound(ctx, 105, 1437, 870, 106, 18, "rgba(255,255,255,.74)");
  strokeRound(ctx, 105, 1437, 870, 106, 18, "#d4b47b", 3);
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`, W / 2, 1453, 810, { size: 23, minSize: 17, weight: 850, maxLines: 2, color: "#463126", lineHeight: 31 });
  const phones = [state.phone, state.phone2].filter(Boolean).join("  •  ");
  if (phones) drawTextBlock(`☎  ${phones}`, W / 2, 1512, 790, { size: 26, minSize: 18, weight: 900, maxLines: 1, color: template.text });
}

function drawGoldenGurdwaraArdas(template) {
  const paper = ctx.createLinearGradient(0, 0, 0, H);
  paper.addColorStop(0, "#fffdf7"); paper.addColorStop(.52, "#fff9eb"); paper.addColorStop(1, "#f2e2c5");
  ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
  drawBorder(template.border, "#ead09a");
  drawTempleWatermark(40, 155, 390, 430, "rgba(178,126,40,.13)");
  drawPremiumFloralCorner(45, 48, 1, 1, "#fffaf0", "#7d8b5d", template.gold);
  drawPremiumFloralCorner(W - 45, 48, -1, 1, "#fffaf0", "#7d8b5d", template.gold);
  ctx.fillStyle = template.gold; ctx.textAlign = "center"; ctx.textBaseline = "top"; setFont(ctx, 82, 800); ctx.fillText(state.symbol || "☬", W / 2, 25);
  drawTextBlock(state.prayer, 800, 80, 450, { size: 25, minSize: 18, weight: 800, maxLines: 3, color: "#493125", lineHeight: 35 });
  ctx.save(); ctx.shadowColor = "rgba(108,69,22,.20)"; ctx.shadowBlur = 24;
  drawPortrait(335, 145, 430, 455, { oval: true, border: template.gold, lineWidth: 11, placeholder: "#eee1ca" });
  ctx.restore();
  drawLeafSpray(W / 2, 570, 555, "#fffdf4", "#7a895a", template.gold);
  drawTextBlock(state.noticeTitle, W / 2, 628, 900, { size: 64, minSize: 38, weight: 900, maxLines: 1, color: template.accent });
  fillRound(ctx, 165, 720, 750, 84, 34, template.accent); strokeRound(ctx, 165, 720, 750, 84, 34, template.gold, 5);
  drawTextBlock(state.personName, W / 2, 735, 690, { size: 43, minSize: 27, weight: 900, maxLines: 1, color: "#fff5d5" });
  drawTextBlock(state.identityLine, W / 2, 820, 820, { size: 27, minSize: 19, weight: 800, maxLines: 1, color: template.text });
  drawTextBlock(state.introText, W / 2, 870, 855, { size: 24, minSize: 18, weight: 650, maxLines: 4, color: "#43332a", lineHeight: 34 });
  drawGoldDivider(1004, template.gold, 690);
  drawTextBlock(state.eventTitle, W / 2, 1026, 880, { size: 40, minSize: 25, weight: 900, maxLines: 2, color: template.accent, lineHeight: 46 });
  fillRound(ctx, 110, 1130, 860, 162, 25, "rgba(255,255,255,.72)"); strokeRound(ctx, 110, 1130, 860, 162, 25, template.gold, 4);
  drawTextBlock(`▣  ${state.eventDate}  •  ${state.eventDay}`, W / 2, 1151, 790, { size: 28, minSize: 20, weight: 900, maxLines: 1, color: template.text });
  drawTextBlock(`◷  ${state.eventTime}`, W / 2, 1200, 790, { size: 27, minSize: 19, weight: 850, maxLines: 1, color: template.text });
  drawTextBlock(`⌖  ${state.venue}`, W / 2, 1310, 860, { size: 28, minSize: 19, weight: 900, maxLines: 2, color: template.text, lineHeight: 37 });
  drawTextBlock(state.invitationText, W / 2, 1395, 840, { size: 23, minSize: 17, weight: 650, maxLines: 2, color: "#49372d", lineHeight: 31 });
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`, W / 2, 1460, 820, { size: 24, minSize: 18, weight: 850, maxLines: 1, color: template.accent });
  drawPhoneFooter(1503, "#fff3cc", template.accent);
  drawPremiumFloralCorner(42, H - 48, 1, -1, "#fffaf0", "#7d8b5d", template.gold);
  drawPremiumFloralCorner(W - 42, H - 48, -1, -1, "#fffaf0", "#7d8b5d", template.gold);
}

function drawMemorialDiya(x, y, scale, bowl, flame = "#f0a315") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = bowl;
  ctx.beginPath();
  ctx.moveTo(-48, 4); ctx.quadraticCurveTo(0, 48, 48, 4); ctx.quadraticCurveTo(0, 20, -48, 4); ctx.fill();
  const glow = ctx.createRadialGradient(0, -30, 2, 0, -30, 38);
  glow.addColorStop(0, "#fffbd0"); glow.addColorStop(.45, flame); glow.addColorStop(1, "rgba(240,163,21,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(0, -30, 24, 43, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd65a"; ctx.beginPath(); ctx.moveTo(0, -68); ctx.quadraticCurveTo(25, -24, 0, -7); ctx.quadraticCurveTo(-25, -24, 0, -68); ctx.fill();
  ctx.restore();
}

function drawWheatSpray(x, y, mirror, gold, flower) {
  ctx.save(); ctx.translate(x, y); ctx.scale(mirror, 1);
  ctx.strokeStyle = gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(56, -76, 72, -178); ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const yy = -48 - i * 23; const xx = 37 + i * 6;
    ctx.fillStyle = i % 2 ? "#d7b46d" : "#b88d47";
    ctx.beginPath(); ctx.ellipse(xx, yy, 9, 24, -.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(xx + 28, yy + 7, 9, 24, .55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = flower;
  [[5,-10,23],[40,-24,18],[74,-8,15]].forEach(([fx,fy,r])=>{for(let p=0;p<7;p+=1){const a=p*Math.PI*2/7;ctx.beginPath();ctx.ellipse(fx+Math.cos(a)*r*.7,fy+Math.sin(a)*r*.7,r*.58,r*.34,a,0,Math.PI*2);ctx.fill();}ctx.fillStyle=gold;ctx.beginPath();ctx.arc(fx,fy,r*.25,0,Math.PI*2);ctx.fill();ctx.fillStyle=flower;});
  ctx.restore();
}

function drawRoseVine(x, top, height, mirror, stem, rose) {
  ctx.save(); ctx.translate(x, top); ctx.scale(mirror, 1);
  ctx.strokeStyle = stem; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(72, height*.24, -18, height*.55, 58, height); ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const yy = 70 + i * (height - 100) / 6; const xx = i % 2 ? 34 : 3;
    ctx.save(); ctx.translate(xx, yy); ctx.rotate(i % 2 ? .7 : -.65); ctx.fillStyle = stem; ctx.beginPath(); ctx.ellipse(0, 0, 12, 29, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();
    if (i % 2 === 0) {
      const rx = xx + 30; const ry = yy;
      ctx.fillStyle = rose;
      for (let p = 0; p < 7; p += 1) {
        const a = p * Math.PI * 2 / 7;
        ctx.beginPath(); ctx.ellipse(rx + Math.cos(a) * 17, ry + Math.sin(a) * 17, 15, 9, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#c58f45"; ctx.beginPath(); ctx.arc(rx, ry, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawNavyRemembrance(template) {
  const paper = ctx.createRadialGradient(W/2, 420, 80, W/2, 800, 1050);
  paper.addColorStop(0,"#fffef5"); paper.addColorStop(1,"#f6e7bd"); ctx.fillStyle=paper; ctx.fillRect(0,0,W,H);
  drawBorder(template.gold,"#ead29b");
  ctx.fillStyle=template.accent; ctx.textAlign="center"; setFont(ctx,76,800); ctx.fillText(state.symbol||"☬",115,76); ctx.fillText(state.symbol||"☬",W-115,76);
  drawTextBlock("ੴ ਸਤਿਨਾਮੁ ਵਾਹਿਗੁਰੂ",W/2,34,650,{size:34,minSize:24,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.prayer,W/2,82,720,{size:25,minSize:19,weight:750,maxLines:2,color:template.text,lineHeight:34});
  drawMemorialDiya(125,388,.85,template.gold); drawMemorialDiya(W-125,388,.85,template.gold);
  drawPortrait(320,160,440,440,{border:template.gold,lineWidth:10,placeholder:"#efe3c9"});
  drawLeafSpray(W/2,584,565,"#fffdf0","#718550",template.gold);
  fillRound(ctx,105,650,870,92,34,template.accent); strokeRound(ctx,105,650,870,92,34,template.gold,5);
  drawTextBlock(state.personName,W/2,662,810,{size:51,minSize:27,weight:900,maxLines:1,color:"#fff"});
  drawTextBlock(state.identityLine,W/2,762,790,{size:25,minSize:18,weight:750,maxLines:1,color:template.text});
  drawTextBlock(state.introText,W/2,810,850,{size:23,minSize:17,weight:650,maxLines:4,color:"#33271e",lineHeight:32});
  drawTextBlock(state.eventTitle,W/2,948,860,{size:42,minSize:25,weight:900,maxLines:2,color:template.accent,lineHeight:48});
  const rows=[["ਮਿਤੀ",state.eventDate],["ਦਿਨ",state.eventDay],["ਸਮਾਂ",state.eventTime],["ਸਥਾਨ",state.venue]];
  rows.forEach((row,i)=>{const y=1065+i*74;ctx.fillStyle=template.gold;ctx.beginPath();ctx.arc(150,y+29,25,0,Math.PI*2);ctx.fill();drawTextBlock(row[0],228,y,170,{align:"left",size:24,minSize:18,weight:900,maxLines:1,color:template.text});drawTextBlock(row[1],420,y,500,{align:"left",size:25,minSize:18,weight:800,maxLines:i===3?2:1,color:template.text,lineHeight:31});});
  drawTextBlock(`ਵੱਲੋਂ: ${state.familyNames}`,W/2,1380,850,{size:23,minSize:17,weight:850,maxLines:2,color:template.accent,lineHeight:31});
  drawPhoneFooter(1488,"#fff",template.accent);
}

function drawClassicSangatNotice(template) {
  ctx.fillStyle="#fffdf0"; ctx.fillRect(0,0,W,H); drawBorder(template.gold,"#eadbb0");
  ctx.fillStyle=template.accent; ctx.textAlign="center"; setFont(ctx,69,800); ctx.fillText(state.symbol||"ੴ",W/2,55);
  drawTextBlock(state.prayer,W/2,108,760,{size:28,minSize:20,weight:800,maxLines:2,color:"#29231e",lineHeight:37});
  drawPortrait(365,195,350,350,{border:template.gold,lineWidth:9,placeholder:"#eee4cb"});
  drawLeafSpray(W/2,535,465,"#f3c9c2","#6f8252",template.gold);
  drawTextBlock("ਆਪ ਜੀ ਨੂੰ ਬੜੇ ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ",W/2,610,850,{size:24,minSize:18,weight:700,maxLines:2,color:template.text});
  drawTextBlock(state.personName,W/2,680,900,{size:60,minSize:30,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(`${state.passingDate} ਨੂੰ ਸਦੀਵੀ ਵਿਛੋੜਾ ਦੇ ਕੇ ਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਜਾ ਬਿਰਾਜੇ ਹਨ।`,W/2,765,860,{size:25,minSize:18,weight:700,maxLines:2,color:template.text,lineHeight:35});
  fillRound(ctx,70,865,940,88,5,"#171717");
  drawTextBlock(state.eventTitle,W/2,878,880,{size:39,minSize:23,weight:900,maxLines:1,color:"#fff"});
  drawTextBlock(`${state.eventDate}, ${state.eventDay}`,W/2,990,850,{size:34,minSize:22,weight:900,maxLines:1,color:template.text});
  drawTextBlock(`${state.eventTime}\n${state.venue}`,W/2,1050,880,{size:27,minSize:19,weight:800,maxLines:3,color:template.text,lineHeight:38});
  drawGoldDivider(1192,template.gold,720);
  drawTextBlock(state.invitationText,W/2,1225,850,{size:24,minSize:18,weight:700,maxLines:2,color:template.text,lineHeight:33});
  fillRound(ctx,355,1310,370,52,22,"#171717"); drawTextBlock("ਗੁਰੂ ਦੇ ਭਾਣੇ ਵਿੱਚ",W/2,1317,330,{size:22,minSize:17,weight:900,maxLines:1,color:"#fff"});
  drawTextBlock(state.familyNames,W/2,1385,850,{size:25,minSize:18,weight:850,maxLines:3,color:template.text,lineHeight:34});
  drawPhoneFooter(1500,"#fff",template.accent);
}

function drawWheatArdasTribute(template) {
  const paper=ctx.createLinearGradient(0,0,W,H);paper.addColorStop(0,"#f9ead5");paper.addColorStop(.52,"#fffaf0");paper.addColorStop(1,"#f1dfc4");ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);drawBorder(template.gold,"#d9c29b");
  drawTextBlock("ੴ  ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥",W/2,35,700,{size:31,minSize:22,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.prayer,W/2,84,760,{size:27,minSize:19,weight:750,maxLines:2,color:template.text,lineHeight:36});
  drawPortrait(360,170,360,430,{oval:true,border:template.gold,lineWidth:8,placeholder:"#eadcc7"});
  drawWheatSpray(365,610,-1,template.gold,"#f2e6d4"); drawWheatSpray(715,610,1,template.gold,"#c58b65");
  drawTextBlock("ਆਪ ਸਭ ਨੂੰ ਬੜੇ ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ",W/2,665,860,{size:24,minSize:18,weight:650,maxLines:2,color:template.text});
  drawTextBlock(state.personName,W/2,735,900,{size:61,minSize:30,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.introText,W/2,830,860,{size:23,minSize:17,weight:650,maxLines:4,color:template.text,lineHeight:32});
  drawTextBlock(state.eventTitle,W/2,980,860,{size:46,minSize:26,weight:900,maxLines:2,color:template.accent,lineHeight:50});
  drawTextBlock(`${state.eventDate}, ${state.eventDay}`,W/2,1090,830,{size:31,minSize:21,weight:900,maxLines:1,color:template.text});
  drawTextBlock(`ਸਮਾਂ: ${state.eventTime}`,W/2,1150,820,{size:27,minSize:19,weight:800,maxLines:2,color:template.accent,lineHeight:36});
  strokeRound(ctx,125,1222,830,100,16,template.accent,3); drawTextBlock(`ਸਥਾਨ: ${state.venue}`,W/2,1240,770,{size:26,minSize:18,weight:850,maxLines:2,color:template.text,lineHeight:34});
  drawTextBlock("ਦੁਖੀ ਹਿਰਦੇ",W/2,1360,450,{size:27,minSize:20,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.familyNames,W/2,1410,820,{size:25,minSize:18,weight:850,maxLines:2,color:template.text,lineHeight:34});
  drawPhoneFooter(1500,"#fff",template.accent);
}

function drawRoyalBurgundyMemorial(template) {
  const paper=ctx.createRadialGradient(W/2,440,70,W/2,820,1050);paper.addColorStop(0,"#fffef5");paper.addColorStop(1,"#f5e5bd");ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);drawBorder(template.accent,"#ddb761");
  ctx.fillStyle=template.accent;ctx.textAlign="center";setFont(ctx,82,800);ctx.fillText(state.symbol||"☬",115,82);ctx.fillText(state.symbol||"☬",W-115,82);
  drawTextBlock("ੴ  ਸਤਿਨਾਮੁ ਵਾਹਿਗੁਰੂ  ੴ",W/2,38,680,{size:32,minSize:23,weight:900,maxLines:1,color:template.accent});
  drawPortrait(315,135,450,500,{oval:true,border:template.gold,lineWidth:11,placeholder:"#eee0c7"});
  drawLeafSpray(W/2,610,590,"#fff9e5","#7b8755",template.gold);
  fillRound(ctx,75,675,930,155,42,template.accent);strokeRound(ctx,75,675,930,155,42,template.gold,5);
  drawTextBlock(state.personName,W/2,696,860,{size:48,minSize:27,weight:900,maxLines:1,color:"#fff9dc"});
  drawTextBlock(state.eventTitle,W/2,755,850,{size:34,minSize:21,weight:900,maxLines:2,color:"#fff",lineHeight:39});
  drawTextBlock(state.eventDate,W/2,855,850,{size:38,minSize:24,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.introText,W/2,925,870,{size:24,minSize:17,weight:650,maxLines:5,color:template.text,lineHeight:33});
  fillRound(ctx,135,1105,810,120,24,template.accent);strokeRound(ctx,135,1105,810,120,24,template.gold,4);
  drawTextBlock(`${state.eventDate}, ${state.eventDay}\n${state.eventTime}`,W/2,1123,750,{size:29,minSize:19,weight:900,maxLines:2,color:"#fff",lineHeight:40});
  drawTextBlock(`ਸਥਾਨ: ${state.venue}`,W/2,1260,850,{size:27,minSize:19,weight:850,maxLines:2,color:template.text,lineHeight:37});
  drawTextBlock(state.invitationText,W/2,1355,850,{size:23,minSize:17,weight:650,maxLines:2,color:template.text,lineHeight:31});
  fillRound(ctx,370,1425,340,50,20,template.accent);drawTextBlock("ਦੁਖੀ ਹਿਰਦੇ",W/2,1432,300,{size:22,minSize:17,weight:900,maxLines:1,color:"#fff"});
  drawPhoneFooter(1502,"#fff",template.accent);
}

function drawRoseVineTribute(template) {
  ctx.fillStyle="#fffefa";ctx.fillRect(0,0,W,H);drawBorder(template.gold,"#e8d7a8");
  drawRoseVine(72,180,1180,1,template.accent,"#e8a0aa");drawRoseVine(W-72,180,1180,-1,template.accent,"#e8a0aa");
  drawTextBlock(state.prayer,W/2,75,760,{size:31,minSize:21,weight:800,maxLines:2,color:template.accent,lineHeight:40});
  drawPearlPortrait(350,245,380,430,template.gold);
  drawLeafSpray(W/2,655,510,"#eaa0a8","#4d8c72",template.gold);
  drawTextBlock("ਆਪ ਜੀ ਨੂੰ ਬੜੇ ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ਸਾਡੇ ਪਿਆਰੇ",W/2,710,830,{size:24,minSize:18,weight:650,maxLines:2,color:template.text});
  drawTextBlock(state.personName,W/2,790,850,{size:60,minSize:30,weight:900,maxLines:1,color:"#c78c57"});
  drawTextBlock(state.introText,W/2,885,830,{size:23,minSize:17,weight:650,maxLines:4,color:template.text,lineHeight:32});
  drawTextBlock(state.eventTitle,W/2,1020,840,{size:43,minSize:25,weight:900,maxLines:2,color:"#c78c57",lineHeight:49});
  drawTextBlock(`${state.eventDate}, ${state.eventDay}\n${state.eventTime}`,W/2,1135,820,{size:28,minSize:19,weight:850,maxLines:2,color:template.text,lineHeight:39});
  drawTextBlock(`ਸਥਾਨ: ${state.venue}`,W/2,1240,820,{size:27,minSize:19,weight:850,maxLines:2,color:template.text,lineHeight:37});
  drawTextBlock(state.invitationText,W/2,1330,800,{size:23,minSize:17,weight:650,maxLines:2,color:template.text,lineHeight:31});
  drawTextBlock(`ਦੁਖੀ ਹਿਰਦੇ: ${state.familyNames}`,W/2,1410,790,{size:25,minSize:18,weight:850,maxLines:3,color:template.accent,lineHeight:34});
  drawPhoneFooter(1510,"#fff",template.accent);
}

function drawNavyGoldArdas(template) {
  const paper = ctx.createRadialGradient(W / 2, 430, 80, W / 2, 820, 1080);
  paper.addColorStop(0, "#fffef7");
  paper.addColorStop(.64, "#fff8e7");
  paper.addColorStop(1, "#f3dfb6");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.accent, template.gold, true);

  drawTextBlock("“ ਘਲੇ ਆਵਹਿ ਨਾਨਕਾ ਸਦੇ ਉਠੀ ਜਾਹਿ ”", W / 2, 28, 790, { size: 32, minSize: 22, weight: 900, maxLines: 1, color: template.accent });
  ctx.fillStyle = template.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, 82, 800);
  ctx.fillText(state.symbol || "ੴ", 112, 86);
  ctx.fillText(state.symbol || "ੴ", W - 112, 86);
  drawTextBlock(state.prayer, W / 2, 82, 650, { size: 25, minSize: 18, weight: 800, maxLines: 2, color: template.text, lineHeight: 34 });

  drawPremiumFloralCorner(220, 255, 1, 1, "#fffdf2", "#6d8a50", template.gold);
  drawPremiumFloralCorner(W - 220, 255, -1, 1, "#fffdf2", "#6d8a50", template.gold);
  ctx.save();
  ctx.shadowColor = "rgba(8,47,105,.20)";
  ctx.shadowBlur = 24;
  drawPortrait(315, 155, 450, 465, { border: template.gold, lineWidth: 11, placeholder: "#e8eef3" });
  ctx.restore();
  drawLeafSpray(W / 2, 590, 590, "#fffdf5", "#718950", template.gold);

  fillRound(ctx, 90, 655, 900, 142, 42, template.accent);
  strokeRound(ctx, 90, 655, 900, 142, 42, template.gold, 6);
  drawTextBlock(state.personName, W / 2, 674, 830, { size: 51, minSize: 28, weight: 900, maxLines: 1, color: "#fff6d4" });
  drawTextBlock(state.passingDate, W / 2, 742, 720, { size: 28, minSize: 20, weight: 850, maxLines: 1, color: "#ffffff" });
  drawTextBlock(state.identityLine, W / 2, 817, 830, { size: 25, minSize: 18, weight: 800, maxLines: 1, color: template.text });
  drawTextBlock(state.introText, W / 2, 864, 850, { size: 23, minSize: 17, weight: 650, maxLines: 4, color: "#302a24", lineHeight: 32 });

  fillRound(ctx, 135, 998, 810, 68, 22, "#98151c");
  drawTextBlock(state.eventTitle, W / 2, 1007, 750, { size: 34, minSize: 21, weight: 900, maxLines: 1, color: "#fff" });
  const rows = [
    ["▣", "ਤਰੀਕ", `${state.eventDate} • ${state.eventDay}`],
    ["◷", "ਸਮਾਂ", state.eventTime],
    ["⌖", "ਸਥਾਨ", state.venue]
  ];
  rows.forEach(([icon, label, value], index) => {
    const y = 1090 + index * 82;
    ctx.fillStyle = template.accent;
    ctx.beginPath();
    ctx.arc(153, y + 29, 30, 0, Math.PI * 2);
    ctx.fill();
    drawTextBlock(icon, 153, y + 6, 52, { size: 24, minSize: 18, weight: 900, maxLines: 1, color: "#fff" });
    drawTextBlock(`${label}:`, 216, y, 150, { align: "left", size: 25, minSize: 18, weight: 900, maxLines: 1, color: template.text });
    drawTextBlock(value, 375, y, 560, { align: "left", size: 25, minSize: 18, weight: 800, maxLines: index === 2 ? 2 : 1, color: template.text, lineHeight: 31 });
  });

  fillRound(ctx, 310, 1360, 460, 53, 24, template.accent);
  drawTextBlock("ਸ਼ੋਕਮਗਨ ਪਰਿਵਾਰ", W / 2, 1368, 420, { size: 23, minSize: 18, weight: 900, maxLines: 1, color: "#fff" });
  drawTextBlock(state.familyNames, W / 2, 1430, 850, { size: 24, minSize: 17, weight: 850, maxLines: 2, color: template.text, lineHeight: 32 });
  drawPhoneFooter(1510, template.accent, "#fff");
}

function drawMinimalIvoryMemorial(template) {
  const paper = ctx.createLinearGradient(0, 0, 0, H);
  paper.addColorStop(0, "#fffef8");
  paper.addColorStop(.55, "#fffdf3");
  paper.addColorStop(1, "#f5ecd8");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  drawBorder(template.gold, "#ead9b3");
  drawPremiumFloralCorner(48, 50, 1, 1, "#fffdf7", "#7d8d59", template.gold);
  drawPremiumFloralCorner(W - 48, 50, -1, 1, "#fffdf7", "#7d8d59", template.gold);
  drawPremiumFloralCorner(48, H - 48, 1, -1, "#fffdf7", "#7d8d59", template.gold);
  drawPremiumFloralCorner(W - 48, H - 48, -1, -1, "#fffdf7", "#7d8d59", template.gold);

  ctx.fillStyle = template.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  setFont(ctx, 88, 800);
  ctx.fillText(state.symbol || "ੴ", W / 2, 28);
  drawTextBlock(state.prayer, W / 2, 112, 760, { size: 27, minSize: 19, weight: 800, maxLines: 2, color: template.text, lineHeight: 36 });

  ctx.save();
  ctx.shadowColor = "rgba(168,125,45,.18)";
  ctx.shadowBlur = 24;
  drawPortrait(355, 202, 370, 390, { oval: true, border: template.gold, lineWidth: 9, placeholder: "#ede6d6" });
  ctx.restore();
  drawLeafSpray(W / 2, 570, 510, "#fffdf6", "#6f8956", template.gold);

  drawTextBlock("ਦਇਆਲੂ ਸਤਿਗੁਰੂ ਜੀ ਦੀ ਅਪਾਰ ਕਿਰਪਾ ਨਾਲ", W / 2, 650, 830, { size: 25, minSize: 18, weight: 800, maxLines: 1, color: template.text });
  drawTextBlock(state.noticeTitle, W / 2, 706, 920, { size: 58, minSize: 31, weight: 900, maxLines: 1, color: template.accent });
  drawTextBlock(state.personName, W / 2, 785, 870, { size: 44, minSize: 25, weight: 900, maxLines: 1, color: template.text });
  drawTextBlock(state.identityLine, W / 2, 846, 820, { size: 24, minSize: 18, weight: 800, maxLines: 1, color: "#302922" });

  strokeRound(ctx, 175, 904, 730, 96, 20, template.gold, 3);
  ctx.strokeStyle = template.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2, 915);
  ctx.lineTo(W / 2, 989);
  ctx.stroke();
  drawTextBlock("ਅਕਾਲ ਚਲਾਣਾ", 360, 920, 310, { size: 23, minSize: 18, weight: 850, maxLines: 1, color: template.text });
  drawTextBlock(state.passingDate, 360, 958, 310, { size: 25, minSize: 18, weight: 900, maxLines: 1, color: template.text });
  drawTextBlock("ਭੋਗ ਅਤੇ ਅੰਤਿਮ ਅਰਦਾਸ", 720, 920, 320, { size: 22, minSize: 17, weight: 850, maxLines: 1, color: template.text });
  drawTextBlock(state.eventDate, 720, 958, 310, { size: 25, minSize: 18, weight: 900, maxLines: 1, color: template.accent });

  drawTextBlock(state.introText, W / 2, 1030, 850, { size: 23, minSize: 17, weight: 650, maxLines: 4, color: "#302a24", lineHeight: 32 });
  drawTextBlock(state.eventTitle, W / 2, 1165, 880, { size: 38, minSize: 23, weight: 900, maxLines: 2, color: template.accent, lineHeight: 44 });
  drawTextBlock(`${state.eventTime}\n${state.venue}`, W / 2, 1260, 850, { size: 27, minSize: 18, weight: 850, maxLines: 3, color: template.text, lineHeight: 37 });
  drawGoldDivider(1380, template.gold, 650);
  drawTextBlock(state.invitationText, W / 2, 1405, 830, { size: 22, minSize: 17, weight: 650, maxLines: 2, color: template.text, lineHeight: 30 });
  fillRound(ctx, 330, 1480, 420, 50, 22, template.text);
  drawTextBlock(`ਵੱਲੋਂ: ${state.familyNames}`, W / 2, 1487, 380, { size: 21, minSize: 15, weight: 900, maxLines: 1, color: "#fff" });
  const phones = [state.phone, state.phone2].filter(Boolean).join("  •  ");
  if (phones) drawTextBlock(`☎  ${phones}`, W / 2, 1540, 760, { size: 24, minSize: 17, weight: 900, maxLines: 1, color: template.text });
}

function drawRedRoseBhog(template) {
  const paper = ctx.createRadialGradient(W / 2, 410, 70, W / 2, 800, 1080);
  paper.addColorStop(0, "#fffef8"); paper.addColorStop(.66, "#fff8e9"); paper.addColorStop(1, "#f4e5c8");
  ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
  drawBorder(template.accent, template.gold, true);
  drawRoseVine(68, 175, 1110, 1, "#9f1722", "#f0c2bd");
  drawRoseVine(W - 68, 175, 1110, -1, "#9f1722", "#f0c2bd");
  ctx.fillStyle = template.accent; ctx.textAlign = "center"; ctx.textBaseline = "top"; setFont(ctx, 78, 800); ctx.fillText(state.symbol || "ੴ", W / 2, 26);
  drawTextBlock(state.prayer, W / 2, 104, 760, { size: 26, minSize: 18, weight: 850, maxLines: 2, color: template.text, lineHeight: 35 });

  ctx.save(); ctx.shadowColor = "rgba(123,25,35,.18)"; ctx.shadowBlur = 28;
  drawPortrait(345, 190, 390, 430, { oval: true, border: template.gold, lineWidth: 10, placeholder: "#f1e4d3" });
  ctx.restore();
  drawLeafSpray(W / 2, 590, 560, "#fff8e9", "#628353", template.gold);

  drawTextBlock("ਆਪ ਜੀ ਨੂੰ ਬੜੇ ਦੁਖੀ ਹਿਰਦੇ ਨਾਲ ਸੂਚਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ਸਾਡੇ ਪਿਆਰੇ", W / 2, 645, 850, { size: 23, minSize: 17, weight: 700, maxLines: 2, color: template.text, lineHeight: 32 });
  drawTextBlock(state.personName, W / 2, 712, 900, { size: 58, minSize: 30, weight: 900, maxLines: 1, color: template.accent });
  drawTextBlock(state.identityLine, W / 2, 785, 800, { size: 24, minSize: 17, weight: 800, maxLines: 1, color: template.text });
  drawTextBlock(state.introText, W / 2, 835, 850, { size: 22, minSize: 16, weight: 650, maxLines: 4, color: "#332720", lineHeight: 31 });

  fillRound(ctx, 115, 995, 850, 96, 32, template.accent); strokeRound(ctx, 115, 995, 850, 96, 32, template.gold, 4);
  drawTextBlock(state.eventTitle, W / 2, 1014, 790, { size: 38, minSize: 23, weight: 900, maxLines: 2, color: "#fff8e8", lineHeight: 43 });
  fillRound(ctx, 145, 1115, 790, 190, 24, "rgba(255,255,255,.78)"); strokeRound(ctx, 145, 1115, 790, 190, 24, template.gold, 3);
  drawTextBlock(`▣  ${state.eventDate}  •  ${state.eventDay}`, W / 2, 1136, 720, { size: 28, minSize: 19, weight: 900, maxLines: 1, color: template.accent });
  drawTextBlock(`◷  ${state.eventTime}`, W / 2, 1187, 720, { size: 27, minSize: 18, weight: 850, maxLines: 1, color: template.text });
  drawTextBlock(`⌖  ${state.venue}`, W / 2, 1238, 720, { size: 25, minSize: 18, weight: 850, maxLines: 2, color: template.text, lineHeight: 33 });
  drawTextBlock(state.invitationText, W / 2, 1333, 800, { size: 22, minSize: 16, weight: 650, maxLines: 2, color: "#34251e", lineHeight: 30 });
  fillRound(ctx, 350, 1410, 380, 48, 22, template.accent);
  drawTextBlock("ਦੁਖੀ ਹਿਰਦੇ", W / 2, 1417, 330, { size: 22, minSize: 17, weight: 900, maxLines: 1, color: "#fff" });
  drawTextBlock(state.familyNames, W / 2, 1470, 820, { size: 24, minSize: 17, weight: 850, maxLines: 2, color: template.text, lineHeight: 31 });
  drawPhoneFooter(1530, template.accent, "#fff");
}


function drawBlueSkyMemorialBackground(template){
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#edf6ff");sky.addColorStop(.33,"#e0f1fd");sky.addColorStop(.69,"#fffef6");sky.addColorStop(1,"#e0effc");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.globalAlpha=.28;
  for(let i=0;i<17;i++){
    const x=105+(i*217)%925,y=155+(i*179)%1190;
    ctx.fillStyle="#ffffff";ctx.beginPath();ctx.ellipse(x,y,85+(i%4)*27,29+(i%3)*12,(i%3)*.3,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
  drawBorder(template.gold,template.accent,true);
}
function drawMemorialWhiteFlowers(cx,cy,size,gold){
  // Decorative flower sprig; no customer-owned photograph or copied artwork.
  drawLeafSpray(cx,cy,size,"#fffefa","#71904d",gold);
  drawPremiumFloralCorner(cx-size*.36,cy-30,.75,.75,"#fffdf7","#6f8c57",gold);
  drawPremiumFloralCorner(cx+size*.36,cy-30,-.75,.75,"#fffdf7","#6f8c57",gold);
}
function drawRoyalBlueCenterReference(template){
  drawBlueSkyMemorialBackground(template);
  fillRound(ctx,22,15,1036,177,28,template.accent);
  ctx.fillStyle="#ffe18a";ctx.textAlign="center";setFont(ctx,76,800);
  ctx.fillText(state.symbol||"☬",110,55);ctx.fillText(state.symbol||"☬",970,55);
  drawTextBlock(state.prayer,W/2,44,760,{size:34,minSize:20,weight:850,maxLines:2,color:"#fff7e7",lineHeight:45});
  drawTextBlock("ਸਤਿਨਾਮ ਵਾਹਿਗੁਰੂ",190,224,320,{size:38,minSize:23,weight:900,maxLines:2,color:template.accent,lineHeight:48});
  drawTextBlock("ਵਾਹਿਗੁਰੂ ਵਾਹਿਗੁਰੂ",891,224,320,{size:36,minSize:23,weight:900,maxLines:2,color:template.accent,lineHeight:48});
  drawPortrait(346,170,388,456,{border:template.gold,lineWidth:11,placeholder:"#dceeff"});
  drawMemorialWhiteFlowers(270,585,230,template.gold);
  drawMemorialWhiteFlowers(810,585,230,template.gold);
  drawMemorialDiya(170,627,.66,template.gold);drawMemorialDiya(910,627,.66,template.gold);
  drawTextBlock("ਦੇ ਮਹਾਂ ਵਾਕ ਅਨੁਸਾਰ",W/2,674,780,{size:28,minSize:20,weight:700,maxLines:1,color:template.accent});
  drawTextBlock(state.personName,W/2,731,940,{size:76,minSize:38,weight:900,maxLines:1,color:"#a3141b"});
  drawTextBlock(state.introText,W/2,831,900,{size:25,minSize:18,weight:700,maxLines:3,color:template.text,lineHeight:36});
  fillRound(ctx,85,961,910,100,31,template.accent);
  strokeRound(ctx,85,961,910,100,31,template.gold,6);
  drawTextBlock(state.eventTitle,W/2,974,830,{size:47,minSize:25,weight:900,maxLines:2,color:"#ffe09b",lineHeight:50});
  strokeRound(ctx,78,1094,924,175,25,template.gold,4);
  [[state.eventDate+"  •  "+state.eventDay,310],[state.eventTime,765]].forEach(([value,x],i)=>{
    drawTextBlock(i===0?"ਮਿਤੀ / ਦਿਨ":"ਸਮਾਂ",x,1110,390,{size:22,minSize:18,weight:800,maxLines:1,color:template.accent});
    drawTextBlock(value,x,1156,418,{size:32,minSize:20,weight:900,maxLines:2,color:"#9d1721",lineHeight:38});
  });
  drawTextBlock(state.venue,W/2,1283,890,{size:26,minSize:18,weight:800,maxLines:2,color:template.accent,lineHeight:35});
  drawTextBlock(state.invitationText,W/2,1361,900,{size:22,minSize:17,weight:650,maxLines:2,color:template.text,lineHeight:30});
  fillRound(ctx,255,1441,570,70,29,template.accent);
  strokeRound(ctx,255,1441,570,70,29,template.gold,5);
  drawTextBlock(state.familyNames,W/2,1451,525,{size:27,minSize:19,weight:900,maxLines:1,color:"#ffe19a"});
  // Phone text remains editable in the original fields.
  if(state.phone||state.phone2)drawTextBlock([state.phone,state.phone2].filter(Boolean).join(" • "),W/2,1524,740,{size:22,minSize:17,weight:800,maxLines:1,color:template.accent});
}
function drawRoyalNavyLeftReference(template){
  drawBlueSkyMemorialBackground(template);
  ctx.fillStyle=template.accent;ctx.textAlign="center";setFont(ctx,92,800);ctx.fillText(state.symbol||"☬",W/2,35);
  drawTextBlock(state.prayer,W/2,124,940,{size:31,minSize:20,weight:900,maxLines:2,color:template.accent});
  // Tall left portrait with gold outline, matching the supplied layout structure.
  ctx.save();ctx.fillStyle="#dbeaff";ctx.fillRect(50,225,440,652);ctx.restore();
  ctx.save();roundedPath(ctx,50,225,440,652,30);ctx.clip();
  if(state.portrait){drawCover(state.portrait,50,225,440,652,state.portraitScale,state.portraitX,state.portraitY);}
  else{ctx.fillStyle="#e6f0ff";ctx.fillRect(50,225,440,652);drawTextBlock("ਫੋਟੋ Upload ਕਰੋ",270,538,400,{size:28,minSize:21,color:template.accent});}
  ctx.restore();strokeRound(ctx,50,225,440,652,30,template.gold,12);
  drawMemorialWhiteFlowers(210,864,335,template.gold);
  drawTextBlock(state.noticeTitle,781,231,520,{size:58,minSize:29,weight:900,maxLines:2,color:template.accent,lineHeight:62});
  drawTextBlock("ਬਹੁਤ ਹੀ ਦੁੱਖ ਅਤੇ ਭਾਰੇ ਮਨ ਨਾਲ",785,362,505,{size:23,minSize:17,weight:800,maxLines:2,color:template.text});
  fillRound(ctx,512,435,535,211,39,template.accent);
  strokeRound(ctx,512,435,535,211,39,template.gold,7);
  drawTextBlock(state.personName,780,465,495,{size:46,minSize:25,weight:900,maxLines:2,color:"#ffe17a",lineHeight:52});
  drawTextBlock(state.identityLine,780,570,485,{size:25,minSize:18,weight:750,maxLines:1,color:"#fff"});
  drawTextBlock(state.introText,780,675,493,{size:25,minSize:17,weight:750,maxLines:5,color:template.accent,lineHeight:35});
  drawTextBlock(state.eventTitle,W/2,948,920,{size:40,minSize:24,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.eventDate+" ("+state.eventDay+")",W/2,1014,930,{size:34,minSize:22,weight:900,maxLines:1,color:template.accent});
  drawTextBlock(state.eventTime,W/2,1076,890,{size:31,minSize:19,weight:850,maxLines:2,color:template.accent});
  drawTextBlock(state.venue,W/2,1153,905,{size:28,minSize:19,weight:850,maxLines:2,color:template.text,lineHeight:38});
  drawTextBlock(state.invitationText,W/2,1267,920,{size:25,minSize:18,weight:750,maxLines:3,color:template.accent,lineHeight:33});
  fillRound(ctx,120,1390,840,66,29,template.accent);strokeRound(ctx,120,1390,840,66,29,template.gold,5);
  drawTextBlock("ਵੱਲੋਂ: "+state.familyNames,W/2,1401,785,{size:29,minSize:18,weight:900,maxLines:1,color:"#fff4d3"});
  drawPhoneFooter(1500,"#fff5d4",template.accent);
}

function renderPoster() {
  ctx.clearRect(0, 0, W, H);
  const template = getTemplate();
  if (template.id === 19) drawRoyalBlueCenterReference(template);
  else if (template.id === 20) drawRoyalNavyLeftReference(template);
  else if (template.id === 2) drawBlackGold(template);
  else if (template.id === 3) drawPhotoLeft(template);
  else if (template.id === 4) drawMaroon(template);
  else if (template.id === 5) drawHangingLampsTribute(template);
  else if (template.id === 6) drawPearlRoseMemorial(template);
  else if (template.id === 7) drawRoyalIvoryArdas(template);
  else if (template.id === 8) drawGoldenLampMemorial(template);
  else if (template.id === 9) drawHeirloomRoseTribute(template);
  else if (template.id === 10) drawGoldenGurdwaraArdas(template);
  else if (template.id === 11) drawNavyRemembrance(template);
  else if (template.id === 12) drawClassicSangatNotice(template);
  else if (template.id === 13) drawWheatArdasTribute(template);
  else if (template.id === 14) drawRoyalBurgundyMemorial(template);
  else if (template.id === 15) drawRoseVineTribute(template);
  else if (template.id === 16) drawNavyGoldArdas(template);
  else if (template.id === 17) drawMinimalIvoryMemorial(template);
  else if (template.id === 18) drawRedRoseBhog(template);
  else drawCreamFloral(template);

  if (state.footerNote && ![2,18,19,20].includes(template.id)) {
    const footerY = template.id === 4 ? 1570 : template.id === 3 ? 1584 : template.id >= 5 ? 1583 : 1582;
    drawTextBlock(state.footerNote, W / 2, footerY, 850, { size: 15, minSize: 13, weight: 600, maxLines: 1, color: template.text });
  }
  backgroundController?.apply(ctx, W, H);
  if (document.getElementById("bhogPosterModal").classList.contains("open")) exportController?.copyToModal();
  exportController?.refreshPreview();
}

function lookMarkup(template) {
  return `<span class="bhog-template-look ${template.look === "left" ? "look-left" : ""}" style="--look-bg:${template.bg};--look-border:${template.border};--look-accent:${template.accent};--look-text:${template.text};--look-gold:${template.gold}"><i></i></span>`;
}

function renderTemplateMenu() {
  const menu = document.getElementById("bhogTemplateMenu");
  menu.innerHTML = templates.map((template) => `
    <button class="template-option bhog-template-option ${template.id === Number(state.templateId) ? "selected" : ""}" type="button" role="option" aria-selected="${template.id === Number(state.templateId)}" data-bhog-template="${template.id}">
      ${lookMarkup(template)}
      <span class="template-option-copy"><strong>${String(template.id).padStart(2, "0")}. ${template.name}</strong><small>${template.note}</small></span>
      <span class="bhog-template-badge">${(template.id >= 7 && template.id <= 18) ? "PREMIUM" : "BHOG"}</span>
    </button>
  `).join("");
  menu.querySelectorAll("[data-bhog-template]").forEach((button) => {
    button.addEventListener("click", () => selectTemplate(Number(button.dataset.bhogTemplate)));
  });
}

function updateTemplateButton() {
  const template = getTemplate();
  document.getElementById("bhogSelectedTemplateLook").innerHTML = lookMarkup(template);
  document.getElementById("bhogSelectedTemplateName").textContent = `${String(template.id).padStart(2, "0")}. ${template.name}`;
  document.getElementById("bhogSelectedTemplateNote").textContent = template.note;
}

function selectTemplate(id) {
  state.templateId = id;
  updateTemplateButton();
  renderTemplateMenu();
  document.getElementById("bhogTemplateSelect").classList.remove("open");
  document.getElementById("bhogTemplateSelectButton").setAttribute("aria-expanded", "false");
  renderPoster();
}

function updatePhotoCards() {
  const portraitCard = document.getElementById("bhogPortraitCard");
  const venueCard = document.getElementById("bhogVenueCard");
  portraitCard.classList.toggle("has-image", Boolean(state.portrait));
  venueCard.classList.toggle("has-image", Boolean(state.venueImage));
  portraitCard.style.backgroundImage = state.portrait?.src ? `url(${state.portrait.src})` : "";
  venueCard.style.backgroundImage = state.venueImage?.src ? `url(${state.venueImage.src})` : "";
}

function updateFormFields() {
  document.querySelectorAll("[data-bhog-key]").forEach((field) => {
    field.value = state[field.dataset.bhogKey] ?? "";
  });
  const ranges = [
    ["bhogPortraitScale", Math.round(state.portraitScale * 100), "bhogPortraitScaleValue", "%"],
    ["bhogPortraitX", state.portraitX, "bhogPortraitXValue", ""],
    ["bhogPortraitY", state.portraitY, "bhogPortraitYValue", ""]
  ];
  ranges.forEach(([id, value, output, suffix]) => {
    document.getElementById(id).value = value;
    document.getElementById(output).textContent = `${value}${suffix}`;
  });
  updatePhotoCards();
  updateTemplateButton();
  renderTemplateMenu();
}

function showToast(message) {
  const toast = document.getElementById("bhogToast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleUpload(inputId, key, message) {
  const input = document.getElementById(inputId);
  const file = input.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    showToast("ਕਿਰਪਾ ਕਰਕੇ JPG ਜਾਂ PNG photo ਚੁਣੋ।");
    return;
  }
  try {
    state[key] = await loadImageFromFile(file);
    updatePhotoCards();
    renderPoster();
    showToast(message);
  } catch (error) {
    showToast("Photo load ਨਹੀਂ ਹੋਈ। ਕੋਈ ਹੋਰ file try ਕਰੋ।");
  }
}

function normalizeLabel(label) {
  return label.toLowerCase().replace(/[\s_.-]+/g, "").replace(/[()]/g, "");
}

function setParsedField(label, value, parsed) {
  const key = normalizeLabel(label);
  const mappings = [
    [["ਧਾਰਮਿਕਪੰਕਤੀ", "ਪੰਕਤੀ", "prayer", "verse"], "prayer"],
    [["ਨੋਟਿਸ", "title", "noticetitle"], "noticeTitle"],
    [["ਨਾਮ", "name", "ਸਵਰਗਵਾਸੀਦਾਨਾਮ", "ਮ੍ਰਿਤਕਦਾਨਾਮ"], "personName"],
    [["ਪਛਾਣ", "ਅਹੁਦਾ", "ਪਿੰਡ", "identity", "designation"], "identityLine"],
    [["ਅਕਾਲਚਲਾਣਾ", "ਮੌਤਦੀਮਿਤੀ", "passingdate", "deathdate"], "passingDate"],
    [["ਵੇਰਵਾ", "ਦੁੱਖਸੰਦੇਸ਼", "message", "description"], "introText"],
    [["ਸਮਾਗਮ", "ਭੋਗ", "ਅੰਤਿਮਅਰਦਾਸ", "event", "eventtitle"], "eventTitle"],
    [["ਮਿਤੀ", "date", "ਭੋਗਦੀਮਿਤੀ", "eventdate"], "eventDate"],
    [["ਦਿਨ", "day"], "eventDay"],
    [["ਸਮਾਂ", "time"], "eventTime"],
    [["ਸਥਾਨ", "venue", "address", "ਜਗ੍ਹਾ"], "venue"],
    [["ਬੇਨਤੀ", "invitation", "invite"], "invitationText"],
    [["ਦੁਖੀਹਿਰਦੇ", "ਪਰਿਵਾਰ", "family", "familyname", "familynames"], "familyNames"],
    [["ਮੋਬਾਇਲ", "ਫੋਨ", "phone", "mobile", "contact"], "phone"],
    [["ਦੂਜਾਨੰਬਰ", "phone2", "mobile2"], "phone2"],
    [["ਨੋਟ", "note", "footernote"], "footerNote"]
  ];
  const match = mappings.find(([aliases]) => aliases.includes(key));
  if (match && value.trim()) parsed[match[1]] = value.trim();
}

function smartFill() {
  const text = document.getElementById("bhogSmartText").value.trim();
  if (!text) {
    showToast("ਪਹਿਲਾਂ client ਦੀ details paste ਕਰੋ।");
    return;
  }
  const parsed = {};
  text.split(/\n+/).forEach((line) => {
    const match = line.match(/^\s*([^:：=–—]{2,35})\s*[:：=–—]\s*(.+)$/);
    if (match) setParsedField(match[1], match[2], parsed);
  });

  const phones = [...text.matchAll(/(?:\+91[\s-]?)?([6-9]\d[\s-]?\d{4}[\s-]?\d{4})/g)]
    .map((match) => match[1].replace(/\s+/g, " "));
  if (!parsed.phone && phones[0]) parsed.phone = phones[0];
  if (!parsed.phone2 && phones[1]) parsed.phone2 = phones[1];

  if (!parsed.eventTime) {
    const time = text.match(/(?:ਸਮਾਂ|time)[^\n:：]*[:：]?\s*([^\n]+)/i);
    if (time) parsed.eventTime = time[1].trim();
  }
  if (!parsed.eventDate) {
    const dates = [...text.matchAll(/\b\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}\b/g)].map((match) => match[0]);
    if (dates.length) parsed.eventDate = dates[dates.length - 1];
  }

  Object.entries(parsed).forEach(([key, value]) => { state[key] = value; });
  updateFormFields();
  renderPoster();
  const count = Object.keys(parsed).length;
  showToast(count ? `${count} fields ਆਪਣੇ ਆਪ ਭਰ ਗਈਆਂ—ਇੱਕ ਵਾਰ check ਕਰੋ।` : "Labels ਸਾਫ਼ ਲਿਖੋ, ਜਿਵੇਂ ਨਾਮ: …, ਮਿਤੀ: …");
}

function safeFilename() {
  const name = String(state.personName || "Bhog-Notice")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return `${name || "Bhog-Notice"}-Poster.png`;
}

function downloadPoster() {
  renderPoster();
  exportController.downloadPNG();
}

function resetApp() {
  draftUI?.detach();
  state = cloneDefaults();
  backgroundController?.reset();
  document.getElementById("bhogSmartText").value = "";
  document.getElementById("bhogPortraitInput").value = "";
  document.getElementById("bhogVenueInput").value = "";
  updateFormFields();
  renderPoster();
  showToast("ਨਵਾਂ Bhog Notice sample ਤਿਆਰ ਹੈ।");
}

function bindEvents() {
  document.querySelectorAll("[data-bhog-key]").forEach((field) => {
    field.addEventListener("input", (event) => {
      state[event.target.dataset.bhogKey] = event.target.value;
      renderPoster();
    });
  });

  const select = document.getElementById("bhogTemplateSelect");
  const selectButton = document.getElementById("bhogTemplateSelectButton");
  selectButton.addEventListener("click", () => {
    const open = select.classList.toggle("open");
    selectButton.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (event) => {
    if (!select.contains(event.target)) {
      select.classList.remove("open");
      selectButton.setAttribute("aria-expanded", "false");
    }
  });

  document.getElementById("bhogSmartFillButton").addEventListener("click", smartFill);
  document.getElementById("bhogPortraitInput").addEventListener("change", () => handleUpload("bhogPortraitInput", "portrait", "ਮੁੱਖ photo poster ਵਿੱਚ ਲੱਗ ਗਈ।"));
  document.getElementById("bhogVenueInput").addEventListener("change", () => handleUpload("bhogVenueInput", "venueImage", "ਸਥਾਨ ਦੀ photo ਲੱਗ ਗਈ।"));
  document.getElementById("bhogRemovePortrait").addEventListener("click", () => {
    state.portrait = null;
    document.getElementById("bhogPortraitInput").value = "";
    updatePhotoCards(); renderPoster(); showToast("ਮੁੱਖ photo ਹਟਾ ਦਿੱਤੀ।");
  });
  document.getElementById("bhogRemoveVenue").addEventListener("click", () => {
    state.venueImage = null;
    document.getElementById("bhogVenueInput").value = "";
    updatePhotoCards(); renderPoster(); showToast("ਸਥਾਨ photo ਹਟਾ ਦਿੱਤੀ।");
  });

  [
    ["bhogPortraitScale", "portraitScale", "bhogPortraitScaleValue", "%", .01],
    ["bhogPortraitX", "portraitX", "bhogPortraitXValue", "", 1],
    ["bhogPortraitY", "portraitY", "bhogPortraitYValue", "", 1]
  ].forEach(([inputId, key, outputId, suffix, factor]) => {
    document.getElementById(inputId).addEventListener("input", (event) => {
      state[key] = Number(event.target.value) * factor;
      document.getElementById(outputId).textContent = `${event.target.value}${suffix}`;
      renderPoster();
    });
  });

  document.getElementById("bhogDownloadButton").addEventListener("click", downloadPoster);
  document.getElementById("bhogResetButton").addEventListener("click", resetApp);

  const modal = document.getElementById("bhogPosterModal");
  const closeModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
  document.getElementById("bhogZoomButton").addEventListener("click", () => {
    exportController.copyToModal();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });
  document.getElementById("bhogModalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
}

backgroundController = createModuleBackgroundController({
  prefix: "bhogMedia",
  insertAfter: document.getElementById("bhogPortraitCard").closest("details"),
  targets: [
    { value: "portrait", label: "ਮੁੱਖ Portrait Photo", setImage: image => { state.portrait = image; updatePhotoCards(); } },
    { value: "venue", label: "ਗੁਰਦੁਆਰਾ / ਸਥਾਨ Photo", setImage: image => { state.venueImage = image; updatePhotoCards(); } }
  ],
  getDefaultQuery: () => state.venue || "Gurdwara Sahib Punjab",
  getPalette: () => getTemplate(),
  onChange: renderPoster
});
const linkedTemplate=templates.find(t=>t.id===Number(new URLSearchParams(location.search).get("template")));
if(linkedTemplate)state.templateId=linkedTemplate.id;

updateFormFields();
bindEvents();
exportController = createPosterExportController({
  sourceCanvas: canvas,
  modalCanvas,
  toolbar: document.querySelector(".bhog-preview-panel .toolbar-actions"),
  previewNote: document.querySelector(".bhog-preview-panel .preview-note"),
  filename: safeFilename,
  showToast,
  getPricingContext: () => ({
    isPremium: (getTemplate().id >= 7 && getTemplate().id <= 18),
    templateId: getTemplate().id
  }),
  storageKey: "mdc-bhog-poster-size",
  defaultFormat: "social"
});
renderPoster();
if (document.fonts?.ready) document.fonts.ready.then(renderPoster);

const draftAnchor=document.querySelector(".bhog-preview-panel .toolbar-actions");
draftUI=mountDraftEditor({anchor:draftAnchor,scope:"death",label:()=>"Death / Bhog · "+state.personName,template:()=>state.templateId,
 capture:()=>({state,background:backgroundController.snapshotDraft(),format:exportController.format}),
 restore:(data,id)=>{
  const next=matchingState(data.state,cloneDefaults());
  if(String(next.templateId)!==id||!templates.some(t=>t.id===next.templateId))throw Error("Saved template is unavailable");
  backgroundController.restoreDraft(data.background);
  state=next;updateFormFields();renderPoster();restoreDraftFormat(draftAnchor,data.format);
 },
 clear:resetApp
});
