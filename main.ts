// news-image-20261126 — "Sum up 26 November's world news in one image"
// A deterministic, stdlib-only Node program that draws a newspaper front
// page for Thursday 26 November 2026 and writes it as a PNG to
// /output/entry.png (or argv[2]). No network, no randomness, no time
// dependence: the same bytes come out on every run.
//
// Stories (all verified against real reporting from 26 Nov 2026):
//  1. US proposes new tariffs on 14 trading partners, China up to 20%
//     (USTR proposal; Reuters/Euronews via The Korea Times; The Standard)
//  2. Cairo fuel-tanker crash fire kills at least 31 (AP via Korea Herald)
//  3. Trump urges Putin to end military aggression in Europe
//     (Business Recorder; Moneycontrol)
//  4. SpaceX approved to launch one million satellites for orbital
//     data centres (Dow Jones via Morningstar; Daily Mirror)
//  5. Macy's Thanksgiving Day Parade postponed by storm, first time in
//     100 years (Moneycontrol; NDTV briefing)
//  Also today (footer ticker): Bangkok oil depot blast injures seven;
//  UK net migration falls to 77,000, lowest since 1997 (NDTV).
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname } from "node:path";

// ---------------------------------------------------------------- CRC32
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crc);
  return out;
}

function encodePng(w: number, h: number, rgb: Uint8Array): Uint8Array {
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, w);
  dv.setUint32(4, h);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2 = truecolour RGB
  const raw = new Uint8Array(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0; // filter: none
    raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (1 + w * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", new Uint8Array(idat)),
    chunk("IEND", new Uint8Array(0)),
  ];
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

// ------------------------------------------------------------- 5x7 font
// Each glyph: 7 rows of 5 cells, "#" = ink, "." = paper.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "00100", "00100", "01000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ":": ["00000", "00100", "00000", "00000", "00000", "00100", "00000"],
  ";": ["00000", "00100", "00000", "00000", "00100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
};

// ---------------------------------------------------------------- canvas
const W = 1024;
const H = 1024;
type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [20, 20, 20];
const RED: RGB = [178, 34, 34];
const BLUE: RGB = [30, 64, 140];
const SKY: RGB = [214, 232, 244];
const GOLD: RGB = [212, 160, 32];
const ORANGE: RGB = [224, 110, 20];
const GREY: RGB = [120, 120, 116];

const px = new Uint8Array(W * H * 3);
function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) setPx(xx, yy, c);
}
function rect(x: number, y: number, w: number, h: number, c: RGB, t = 2): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}
function hline(x: number, y: number, w: number, c: RGB, t = 2): void {
  fillRect(x, y, w, t, c);
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let yy = cy - r; yy <= cy + r; yy++)
    for (let xx = cx - r; xx <= cx + r; xx++) {
      const dx = xx - cx, dy = yy - cy;
      if (dx * dx + dy * dy <= r * r) setPx(xx, yy, c);
    }
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let yy = cy - ry; yy <= cy + ry; yy++)
    for (let xx = cx - rx; xx <= cx + rx; xx++) {
      const dx = (xx - cx) / rx, dy = (yy - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(xx, yy, c);
    }
}
function triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB): void {
  const minX = Math.min(x1, x2, x3), maxX = Math.max(x1, x2, x3);
  const minY = Math.min(y1, y2, y3), maxY = Math.max(y1, y2, y3);
  const sign = (px: number, py: number, ax: number, ay: number, bx: number, by: number) =>
    (px - bx) * (ay - by) - (ax - bx) * (py - by);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const d1 = sign(x, y, x1, y1, x2, y2);
      const d2 = sign(x, y, x2, y2, x3, y3);
      const d3 = sign(x, y, x3, y3, x1, y1);
      const neg = d1 < 0 || d2 < 0 || d3 < 0;
      const pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(neg && pos)) setPx(x, y, c);
    }
}

// ------------------------------------------------------------------- text
function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}
function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch] ?? FONT["?"];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r][col] === "1")
          fillRect(cx + col * scale, y + r * scale, scale, scale, c);
    cx += 6 * scale;
  }
}
function drawCentered(y: number, s: string, scale: number, c: RGB): void {
  drawText(Math.round((W - textWidth(s, scale)) / 2), y, s, scale, c);
}
function wrap(s: string, scale: number, maxW: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textWidth(t, scale) <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(x: number, y: number, s: string, scale: number, maxW: number, c: RGB, lh?: number): number {
  const lines = wrap(s, scale, maxW);
  const step = lh ?? 9 * scale;
  lines.forEach((ln, i) => drawText(x, y + i * step, ln, scale, c));
  return y + lines.length * step;
}

// ------------------------------------------------------------ illustrations
function drawTariffChart(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  rect(x, y, w, h, INK, 2);
  drawText(x + 10, y + 8, "NEW US TARIFFS", 1, INK);
  drawText(x + 10, y + 20, "14 PARTNERS", 1, RED);
  const bars: [string, number, RGB][] = [
    ["CHN", 20, RED], ["EU", 15, BLUE], ["JPN", 12, GOLD], ["IND", 10, ORANGE],
  ];
  const base = y + h - 34;
  const bw = 44, gap = 22;
  bars.forEach(([lab, v, c], i) => {
    const bx = x + 22 + i * (bw + gap);
    const bh = Math.round(v * 7);
    fillRect(bx, base - bh, bw, bh, c);
    rect(bx, base - bh, bw, bh, INK, 1);
    drawText(bx + 4, base - bh - 12, v + "%", 1, INK);
    drawText(bx + 8, base + 6, lab, 1, INK);
  });
  hline(x + 10, base, w - 20, INK, 2);
  drawText(x + 10, y + h - 16, "HEARING: JAN 25", 1, INK);
}

function drawFire(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [52, 52, 52]);
  rect(x, y, w, h, INK, 2);
  fillRect(x, y + h - 26, w, 26, [70, 70, 70]); // road
  hline(x, y + h - 26, w, [240, 200, 40], 3);
  // tanker truck
  fillRect(x + 24, y + h - 62, 150, 30, [200, 200, 200]);
  rect(x + 24, y + h - 62, 150, 30, INK, 2);
  disc(x + 50, y + h - 28, 9, INK);
  disc(x + 150, y + h - 28, 9, INK);
  // flames rise from the tanker roof (y+h-62) toward the panel top
  triangle(x + 120, y + h - 62, x + 145, y + 16, x + 170, y + h - 62, ORANGE);
  triangle(x + 155, y + h - 62, x + 180, y + 24, x + 205, y + h - 62, RED);
  triangle(x + 195, y + h - 62, x + 220, y + 18, x + 245, y + h - 62, ORANGE);
  drawText(x + 12, y + 8, "CAIRO RING ROAD", 1, [255, 255, 255]);
}

function drawFlags(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, PAPER);
  rect(x, y, w, h, INK, 2);
  // US flag (left half)
  const fx = x + 14, fy = y + 22, fw = 140, fh = 56;
  for (let s = 0; s < 7; s++)
    fillRect(fx, fy + s * 8, fw, 4, s % 2 === 0 ? RED : [255, 255, 255]);
  fillRect(fx, fy, 56, 24, BLUE);
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 4; c++) disc(fx + 8 + c * 13, fy + 7 + r * 11, 2, [255, 255, 255]);
  // Russian tricolour (right half)
  const rx = x + w - 154, ry = y + 22;
  fillRect(rx, ry, 140, 19, [255, 255, 255]);
  fillRect(rx, ry + 19, 140, 18, BLUE);
  fillRect(rx, ry + 37, 140, 19, RED);
  rect(rx, ry, 140, 56, INK, 1);
  drawText(x + 12, y + 8, "WASHINGTON - MOSCOW", 1, INK);
  drawText(x + 12, y + h - 14, "END THE AGGRESSION", 1, RED);
}

function drawSpace(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [12, 18, 48]);
  rect(x, y, w, h, INK, 2);
  const stars: [number, number][] = [[20, 14], [60, 30], [110, 12], [170, 26], [220, 10], [260, 34], [310, 16], [360, 28], [40, 52], [300, 52]];
  for (const [sx, sy] of stars) disc(x + sx, y + sy, 2, [255, 255, 255]);
  // rocket (kept inside the panel: nose y+16, flame ends y+76)
  const rx = x + 44, ry = y + 34;
  fillRect(rx, ry, 20, 34, [230, 230, 230]);
  triangle(rx, ry, rx + 10, ry - 18, rx + 20, ry, RED);
  triangle(rx, ry + 26, rx - 11, ry + 44, rx, ry + 32, ORANGE);
  triangle(rx + 20, ry + 26, rx + 31, ry + 44, rx + 20, ry + 32, ORANGE);
  triangle(rx + 5, ry + 34, rx + 10, ry + 54, rx + 15, ry + 34, GOLD);
  // satellite dots in orbit
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const sx = Math.round(x + w - 110 + Math.cos(a) * 62);
    const sy = Math.round(y + 46 + Math.sin(a) * 26);
    disc(sx, sy, 3, GOLD);
  }
  disc(x + w - 110, y + 46, 8, [255, 255, 255]);
  drawText(x + w - 158, y + 6, "1,000,000 SATELLITES", 1, [255, 255, 255]);
}

function drawParade(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, [168, 200, 220]);
  rect(x, y, w, h, INK, 2);
  // storm clouds
  ellipse(x + 70, y + 16, 52, 12, [90, 100, 110]);
  ellipse(x + 250, y + 12, 60, 13, [90, 100, 110]);
  ellipse(x + 360, y + 18, 46, 11, [110, 120, 130]);
  // rain
  for (let i = 0; i < 12; i++) fillRect(x + 30 + i * 32, y + 32 + (i % 3) * 6, 3, 10, BLUE);
  // balloon (kept inside the panel)
  ellipse(x + 200, y + 46, 30, 16, RED);
  triangle(x + 192, y + 60, x + 200, y + 68, x + 208, y + 60, RED);
  fillRect(x + 199, y + 68, 2, 6, INK);
  // street
  fillRect(x, y + h - 24, w, 24, [70, 70, 70]);
  drawText(x + 12, y + h - 18, "MOVED TO SAT NOV 28", 1, [255, 255, 255]);
}

// ------------------------------------------------------------------ layout
function main(): void {
  fillRect(0, 0, W, H, PAPER);
  rect(10, 10, W - 20, H - 20, INK, 3);

  // Masthead
  drawCentered(34, "THE WORLD TODAY", 6, INK);
  hline(48, 116, W - 96, INK, 3);
  drawCentered(128, "THURSDAY, 26 NOVEMBER 2026", 2, RED);
  drawCentered(152, "FIVE STORIES THAT SHAPED THE DAY", 1, INK);
  hline(48, 172, W - 96, INK, 3);

  // Lead story: US tariffs
  const lx = 32, ly = 186, lw = 960, lh = 292;
  rect(lx, ly, lw, lh, INK, 2);
  drawText(lx + 16, ly + 12, "LEAD STORY - TRADE", 1, RED);
  drawPara(lx + 16, ly + 34, "US PROPOSES NEW TARIFFS ON 14 PARTNERS", 3, 560, INK);
  drawPara(lx + 16, ly + 108, "CHINA FACES UP TO 20% AS TRADE TENSIONS REIGNITE", 2, 560, BLUE);
  drawPara(
    lx + 16, ly + 150,
    "THE USTR PROPOSED NEW DUTIES ON GOODS FROM 14 ECONOMIES, INCLUDING CHINA, THE EU, JAPAN AND INDIA. A PUBLIC HEARING IS SET FOR JANUARY 25.",
    2, 560, INK,
  );
  drawText(lx + 16, ly + lh - 24, "SOURCES: REUTERS - EURONEWS - THE STANDARD", 1, GREY);
  drawTariffChart(lx + 600, ly + 14, 344, lh - 28);

  // Row 2: Cairo (left) and Trump-Putin (right)
  const r2y = 494, r2h = 236, bw2 = 472;
  const stories2: { x: number; kick: string; head: string; sum: string; draw: (x: number, y: number, w: number, h: number) => void }[] = [
    { x: 32, kick: "EGYPT - DISASTER", head: "CAIRO TANKER FIRE KILLS AT LEAST 31", sum: "A FUEL TANKER CRASHED ON CAIROS RING ROAD. THE FIRE KILLED 31 PEOPLE AND CHARRED 27 VEHICLES.", draw: drawFire },
    { x: 520, kick: "DIPLOMACY - EUROPE", head: "TRUMP TELLS PUTIN: END THE AGGRESSION", sum: "TRUMP URGED PUTIN TO HALT MILITARY AGGRESSION IN EUROPE AFTER MEETING IN CHINA.", draw: drawFlags },
  ];
  for (const s of stories2) {
    rect(s.x, r2y, bw2, r2h, INK, 2);
    drawText(s.x + 14, r2y + 10, s.kick, 1, RED);
    drawPara(s.x + 14, r2y + 28, s.head, 2, bw2 - 28, INK);
    drawPara(s.x + 14, r2y + 82, s.sum, 1, bw2 - 28, INK);
    s.draw(s.x + 14, r2y + 128, bw2 - 28, 96);
  }

  // Row 3: SpaceX (left) and Thanksgiving parade (right)
  const r3y = 746, r3h = 212;
  const stories3: { x: number; kick: string; head: string; sum: string; draw: (x: number, y: number, w: number, h: number) => void }[] = [
    { x: 32, kick: "SPACE - TECHNOLOGY", head: "SPACEX CLEARED FOR ONE MILLION SATELLITES", sum: "US REGULATORS APPROVED A MILLION SATELLITES FOR ORBITAL DATA CENTRES, A WORLD FIRST.", draw: drawSpace },
    { x: 520, kick: "USA - THANKSGIVING", head: "THANKSGIVING PARADE POSTPONED BY STORM", sum: "THE MACYS PARADE WAS POSTPONED FOR THE FIRST TIME IN 100 YEARS BY A STORM.", draw: drawParade },
  ];
  for (const s of stories3) {
    rect(s.x, r3y, bw2, r3h, INK, 2);
    drawText(s.x + 14, r3y + 10, s.kick, 1, RED);
    drawPara(s.x + 14, r3y + 28, s.head, 2, bw2 - 28, INK);
    drawPara(s.x + 14, r3y + 74, s.sum, 1, bw2 - 28, INK);
    s.draw(s.x + 14, r3y + 112, bw2 - 28, 88);
  }

  // Footer ticker
  hline(48, 972, W - 96, INK, 2);
  drawCentered(982, "ALSO TODAY: BANGKOK OIL DEPOT BLAST INJURES SEVEN - UK NET MIGRATION FALLS TO 77,000", 1, INK);

  const outPath = process.argv[2] ?? "/output/entry.png";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, encodePng(W, H, px));
  console.log(`wrote ${outPath} (${W}x${H})`);
}

main();
