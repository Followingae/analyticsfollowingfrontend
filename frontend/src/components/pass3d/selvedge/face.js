import { LOGO } from "./logo.js";
export const CARD_W = 1.0;
export const CARD_H = 1.5625;
export const TEX_W = 1024;
export const TEX_H = 1600;
export const NX = 29;
export const NY = 45;
export const EYE_ROW = 3;
export const EYE = { x: TEX_W / 2, y: (EYE_ROW / (NY - 1)) * TEX_H, hole: 27 };
const R = 54;
const BAND = 20;
const PAD = 80;
function rng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++)
        h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
}
function hex(c) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(c, a) {
    const [r, g, b] = hex(c);
    return `rgba(${r},${g},${b},${a})`;
}
export function mixHex(a, b, t) {
    const A = hex(a), B = hex(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function canvas(w = TEX_W, h = TEX_H) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
}
function rrPath(ctx, x, y, w, h, r, keep = false) {
    if (!keep)
        ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}
function perimeter(inset) {
    const x0 = inset, y0 = inset, x1 = TEX_W - inset, y1 = TEX_H - inset, r = R - inset;
    const segs = [];
    const line = (ax, ay, bx, by) => segs.push({ kind: "l", ax, ay, bx, by, len: Math.hypot(bx - ax, by - ay) });
    const arc = (cx, cy, a0, a1) => segs.push({ kind: "a", cx, cy, a0, a1, len: Math.abs(a1 - a0) * r });
    line(TEX_W / 2, y0, x1 - r, y0);
    arc(x1 - r, y0 + r, -Math.PI / 2, 0);
    line(x1, y0 + r, x1, y1 - r);
    arc(x1 - r, y1 - r, 0, Math.PI / 2);
    line(x1 - r, y1, x0 + r, y1);
    arc(x0 + r, y1 - r, Math.PI / 2, Math.PI);
    line(x0, y1 - r, x0, y0 + r);
    arc(x0 + r, y0 + r, Math.PI, Math.PI * 1.5);
    line(x0 + r, y0, TEX_W / 2, y0);
    const total = segs.reduce((s, g) => s + g.len, 0);
    return {
        total,
        at(s) {
            for (const g of segs) {
                if (s <= g.len) {
                    const t = g.len ? s / g.len : 0;
                    if (g.kind === "l") {
                        const tx = (g.bx - g.ax) / g.len, ty = (g.by - g.ay) / g.len;
                        return { x: g.ax + (g.bx - g.ax) * t, y: g.ay + (g.by - g.ay) * t, tx, ty };
                    }
                    const a = g.a0 + (g.a1 - g.a0) * t;
                    return { x: g.cx + Math.cos(a) * r, y: g.cy + Math.sin(a) * r, tx: -Math.sin(a), ty: Math.cos(a) };
                }
                s -= g.len;
            }
            return { x: TEX_W / 2, y: y0, tx: 1, ty: 0 };
        },
    };
}
export function edgePath(inset, n) {
    const P = perimeter(inset);
    const out = [];
    for (let i = 0; i < n; i++) {
        const arc = (i / n) * P.total;
        const p = P.at(arc);
        const half = P.total / 2;
        out.push({ u: p.x / TEX_W, v: 1 - p.y / TEX_H, s: arc <= half ? arc / half : (P.total - arc) / half, a: arc });
    }
    return out;
}
function drawOverlock(ctx, base, thread, seed, heightMode) {
    const P = perimeter(BAND / 2);
    const rand = rng(seed);
    ctx.save();
    rrPath(ctx, 0, 0, TEX_W, TEX_H, R);
    rrPath(ctx, BAND, BAND, TEX_W - BAND * 2, TEX_H - BAND * 2, R - BAND, true);
    ctx.fillStyle = heightMode ? "rgb(178,0,0)" : base;
    ctx.fill("evenodd");
    ctx.restore();
    const step = 6.2;
    ctx.lineCap = "round";
    for (let s = 0; s < P.total; s += step) {
        const p = P.at(s);
        const nx = -p.ty, ny = p.tx;
        const half = BAND / 2 + 1.5, slant = 4.2;
        const ax = p.x - nx * half - p.tx * slant, ay = p.y - ny * half - p.ty * slant;
        const bx = p.x + nx * half + p.tx * slant, by = p.y + ny * half + p.ty * slant;
        const v = rand();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        if (heightMode) {
            ctx.strokeStyle = `rgb(${232 + Math.round(v * 18)},0,0)`;
            ctx.lineWidth = 3.6;
        }
        else {
            ctx.strokeStyle = mixHex(thread, v > 0.5 ? "#ffffff" : "#000000", Math.abs(v - 0.5) * 0.16);
            ctx.lineWidth = 3.9;
        }
        ctx.stroke();
    }
    ctx.save();
    rrPath(ctx, BAND + 2, BAND + 2, TEX_W - (BAND + 2) * 2, TEX_H - (BAND + 2) * 2, R - BAND - 2);
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = heightMode ? "rgb(150,0,0)" : rgba(thread, 0.65);
    ctx.stroke();
    ctx.restore();
}
function textLines(ctx, s) {
    return String(s || "").split("\n").slice(0, 2);
}
const SEL_W = 78;
const CL = BAND + SEL_W, CR = TEX_W - BAND - 6;
const CX = (CL + CR) / 2;
function drawSelvedge(ctx, p, relief, dim) {
    const a = (v) => (relief ? 1 : v * dim);
    ctx.fillStyle = relief ? "rgb(142,0,0)" : rgba(p.band, a(1));
    ctx.fillRect(BAND, 0, SEL_W, TEX_H);
    ctx.fillStyle = relief ? "rgb(162,0,0)" : rgba(p.line, a(1));
    ctx.fillRect(BAND + SEL_W * 0.42, 0, 7, TEX_H);
    ctx.fillStyle = relief ? "rgb(150,0,0)" : rgba(p.line, a(0.55));
    ctx.fillRect(BAND + SEL_W * 0.42 + 13, 0, 2, TEX_H);
    ctx.fillStyle = relief ? "rgb(118,0,0)" : rgba(p.cloth, a(0.9));
    ctx.fillRect(BAND + SEL_W - 3, 0, 3, TEX_H);
}
function fitText(ctx, text, weight, size, family, spacing, maxW, y) {
    let px = size;
    for (let k = 0; k < 20; k++) {
        ctx.font = `${weight} ${px}px "${family}"`;
        ctx.letterSpacing = `${(spacing * px).toFixed(2)}px`;
        if (ctx.measureText(text).width <= maxW)
            break;
        px *= 0.94;
    }
    ctx.textAlign = "center";
    ctx.fillText(text, CX, y);
    return px;
}
const RIBBON = [["band", 24], [null, 12], ["line", 12], [null, 12], ["stripe", 48], [null, 12], ["line", 12], [null, 12], ["band", 24]];
function ribbon(ctx, p, y, relief, a) {
    let yy = y;
    for (const [col, h] of RIBBON) {
        if (col) {
            ctx.fillStyle = relief ? (col === "stripe" ? "rgb(158,0,0)" : "rgb(150,0,0)") : rgba(p[col], a(1));
            ctx.fillRect(CL, yy, CR - CL, h);
        }
        yy += h;
    }
    return yy;
}
function drawContent(ctx, s, p, ink, opts = {}) {
    const { relief = false, dim = 1 } = opts;
    const a = (v) => (relief ? 1 : v * dim);
    const inkA = (v) => (relief ? ink : rgba(ink, a(v)));
    drawSelvedge(ctx, p, relief, dim);
    const maxW = CR - CL - 110;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = inkA(1);
    const lines = textLines(ctx, s.name).map((l) => l.toUpperCase());
    const top = lines.length > 1 ? 430 : 500;
    lines.forEach((l, i) => fitText(ctx, l, 600, 146, "Inter", -0.02, maxW, top + i * 140));
    ctx.fillStyle = inkA(0.82);
    fitText(ctx, (s.role || "").toUpperCase(), 500, 32, "Geist Mono", 0.22, maxW, top + (lines.length - 1) * 140 + 96);
    ribbon(ctx, p, 800, relief, a);
    ctx.fillStyle = inkA(0.62);
    fitText(ctx, (s.label || "").toUpperCase(), 600, 22, "Inter", 0.36, maxW, 1132);
    ctx.fillStyle = inkA(0.95);
    fitText(ctx, s.number || "", 500, 112, "Geist Mono", -0.02, maxW, 1262);
    ctx.fillStyle = inkA(0.66);
    fitText(ctx, (s.selvedge || "").toUpperCase(), 500, 20, "Geist Mono", 0.26, maxW, 1462);
    ctx.fillStyle = relief ? ink : rgba(p.line, a(0.9));
    ctx.fillRect(CX - 26, 1392, 52, 5);
    ctx.textAlign = "left";
    ctx.letterSpacing = "0px";
}
function slubs(ctx, color, amount, seed, relief) {
    const rand = rng(seed);
    const n = Math.round(110 * amount);
    for (let i = 0; i < n; i++) {
        const x = CL + 10 + rand() * (TEX_W - CL - BAND - 20);
        const y = BAND + 10 + rand() * (TEX_H - BAND * 2 - 20);
        if (Math.hypot(x - EYE.x, y - EYE.y) < 60)
            continue;
        const len = 8 + Math.pow(rand(), 2) * 34;
        ctx.fillStyle = relief ? "rgb(160,0,0)" : rgba(color, 0.1 + rand() * 0.2);
        ctx.beginPath();
        ctx.ellipse(x, y, len / 2, 1.3 + rand() * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}
function dye(ctx, p, seed) {
    const fade = ctx.createLinearGradient(0, 0, 0, TEX_H);
    fade.addColorStop(0, rgba(p.cloth, 0));
    fade.addColorStop(1, rgba(mixHex(p.cloth, "#ffffff", 0.14), 1));
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    const rand = rng(seed ^ 0x51ed);
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    for (let i = 0; i < 26; i++) {
        const x = rand() * TEX_W, y = rand() * TEX_H, r = 90 + rand() * 260;
        const lightBlot = rand() > 0.5;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, lightBlot ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.22)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
}
let edgeCache = null;
function edgeChannels() {
    if (edgeCache)
        return edgeCache;
    const W = TEX_W, H = TEX_H, r = R;
    const g = new Uint8ClampedArray(W * H), b = new Uint8ClampedArray(W * H);
    const hx = W / 2, hy = H / 2;
    const ix = hx - r, iy = hy - r;
    const half = (2 * (W - 2 * r) + 2 * (H - 2 * r) + 2 * Math.PI * r) / 2;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const px = x + 0.5 - hx, py = y + 0.5 - hy;
            const qx = Math.abs(px) - ix, qy = Math.abs(py) - iy;
            const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
            if (d > 0.5 || d < -BAND - 3)
                continue;
            let s;
            const ax = Math.abs(px);
            if (qx > 0 && qy > 0) {
                const ang = Math.atan2(qy, qx);
                if (py < 0)
                    s = ix + (Math.PI / 2 - ang) * r;
                else
                    s = ix + (Math.PI / 2) * r + 2 * iy + ang * r;
            }
            else if (qx > qy) {
                s = ix + (Math.PI / 2) * r + (py + iy);
            }
            else {
                s = py < 0 ? ax : ix + Math.PI * r + 2 * iy + (ix - ax);
            }
            const i = y * W + x;
            g[i] = Math.max(1, Math.min(255, Math.round((s / half) * 255)));
            b[i] = 255;
        }
    }
    edgeCache = { g, b };
    return edgeCache;
}
let FONT_URLS = null, fontsAdded = false;
export function setFontURLs(inter, mono) { FONT_URLS = { inter, mono }; }
export async function loadFonts() {
    if (FONT_URLS && !fontsAdded && typeof FontFace !== "undefined") {
        fontsAdded = true;
        for (const [family, url, weight] of [["Inter", FONT_URLS.inter, "100 900"], ["Geist Mono", FONT_URLS.mono, "400 500"]]) {
            try {
                document.fonts.add(new FontFace(family, `url(${url})`, { weight }));
            }
            catch { }
        }
    }
    try {
        await Promise.all([
            document.fonts.load('500 132px "Inter"'),
            document.fonts.load('400 40px "Inter"'),
            document.fonts.load('600 20px "Inter"'),
            document.fonts.load('500 50px "Geist Mono"'),
            document.fonts.load('600 146px "Inter"'),
            document.fonts.load('300 70px "Inter"'),
        ]);
    }
    catch { }
}
export function paint(s, p, mode, seed = 7) {
    const front = canvas(), back = canvas(), relief = canvas();
    {
        const ctx = front.getContext("2d");
        ctx.save();
        rrPath(ctx, 0, 0, TEX_W, TEX_H, R);
        ctx.clip();
        ctx.fillStyle = p.cloth;
        ctx.fillRect(0, 0, TEX_W, TEX_H);
        dye(ctx, p, seed);
        slubs(ctx, mode === "light" ? p.ink : "#ffffff", s.slubs, seed, false);
        drawContent(ctx, s, p, p.ink);
        drawOverlock(ctx, mixHex(p.edge, "#000000", 0.25), p.edge, seed + 1, false);
        ctx.restore();
        punch(ctx);
    }
    {
        const ctx = back.getContext("2d");
        ctx.save();
        rrPath(ctx, 0, 0, TEX_W, TEX_H, R);
        ctx.clip();
        ctx.fillStyle = p.reverse;
        ctx.fillRect(0, 0, TEX_W, TEX_H);
        ctx.save();
        ctx.translate(TEX_W, 0);
        ctx.scale(-1, 1);
        drawContent(ctx, s, p, mixHex(p.cloth, "#000000", 0.2), { dim: 0.7 });
        ctx.restore();
        const rand = rng(seed ^ 0xf10a7);
        for (let i = 0; i < 260; i++) {
            const y = BAND + rand() * (TEX_H - BAND * 2);
            const x = rand() * TEX_W;
            const len = 30 + rand() * 140;
            const light = rand() > 0.5;
            ctx.fillStyle = rgba(light ? p.stripe : p.cloth, 0.08 + rand() * 0.14);
            ctx.fillRect(x, y, len, 2);
        }
        ctx.save();
        ctx.translate(TEX_W / 2 + 20, 236);
        ctx.rotate(-0.06);
        ctx.font = '500 30px "Geist Mono"';
        ctx.letterSpacing = "4px";
        const text = (s.stamp || "").toUpperCase();
        const w = ctx.measureText(text).width;
        ctx.strokeStyle = rgba(p.stampInk, 0.75);
        ctx.lineWidth = 4;
        rrPath(ctx, -w / 2 - 28, -46, w + 56, 74, 14);
        ctx.stroke();
        ctx.fillStyle = rgba(p.stampInk, 0.8);
        ctx.textAlign = "center";
        ctx.fillText(text, 0, 2);
        ctx.font = '500 20px "Geist Mono"';
        ctx.letterSpacing = "3px";
        ctx.fillText((s.number || "").toUpperCase(), 0, 66);
        ctx.restore();
        drawOverlock(ctx, mixHex(p.edge, "#000000", 0.25), p.edge, seed + 1, false);
        ctx.restore();
        punch(ctx);
    }
    {
        const ctx = relief.getContext("2d");
        ctx.fillStyle = "rgb(128,0,0)";
        ctx.fillRect(0, 0, TEX_W, TEX_H);
        drawContent(ctx, s, p, "rgb(150,0,0)", { relief: true });
        slubs(ctx, "", s.slubs, seed, true);
        drawOverlock(ctx, "", "", seed + 1, true);
        const soft = canvas();
        const sx = soft.getContext("2d");
        sx.filter = "blur(1.1px)";
        sx.drawImage(relief, 0, 0);
        const img = sx.getImageData(0, 0, TEX_W, TEX_H);
        const { g, b } = edgeChannels();
        for (let i = 0, j = 0; j < g.length; i += 4, j++) {
            img.data[i + 1] = g[j];
            img.data[i + 2] = b[j];
            img.data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
    }
    return { front, back, relief };
}
function punch(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(EYE.x, EYE.y, EYE.hole, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
function layers() {
    const col = canvas(), r = canvas(), g = canvas(), b = canvas();
    const cx = col.getContext("2d"), rx = r.getContext("2d"), gx = g.getContext("2d"), bx = b.getContext("2d");
    rx.fillStyle = "rgb(128,128,128)";
    rx.fillRect(0, 0, TEX_W, TEX_H);
    gx.fillStyle = "#fff";
    gx.fillRect(0, 0, TEX_W, TEX_H);
    bx.fillStyle = "#000";
    bx.fillRect(0, 0, TEX_W, TEX_H);
    return { col, r, g, b, cx, rx, gx, bx };
}
function mergeRelief(L, blur = 0.8) {
    const out = canvas(), ox = out.getContext("2d");
    const soft = (c) => { const t = canvas(), tx = t.getContext("2d"); tx.filter = `blur(${blur}px)`; tx.drawImage(c, 0, 0); return tx.getImageData(0, 0, TEX_W, TEX_H).data; };
    const R = soft(L.r), G = L.g.getContext("2d").getImageData(0, 0, TEX_W, TEX_H).data, B = L.b.getContext("2d").getImageData(0, 0, TEX_W, TEX_H).data;
    const img = ox.createImageData(TEX_W, TEX_H);
    for (let i = 0; i < img.data.length; i += 4) {
        img.data[i] = R[i];
        img.data[i + 1] = G[i];
        img.data[i + 2] = B[i];
        img.data[i + 3] = 255;
    }
    ox.putImageData(img, 0, 0);
    return out;
}
function both(L, fn, col, rv, gv, bv) {
    if (col != null) {
        L.cx.fillStyle = col;
        L.cx.strokeStyle = col;
        fn(L.cx);
    }
    if (rv != null) {
        L.rx.fillStyle = `rgb(${rv},${rv},${rv})`;
        L.rx.strokeStyle = L.rx.fillStyle;
        fn(L.rx);
    }
    if (gv != null) {
        L.gx.fillStyle = `rgb(${gv},${gv},${gv})`;
        L.gx.strokeStyle = L.gx.fillStyle;
        fn(L.gx);
    }
    if (bv != null) {
        L.bx.fillStyle = `rgb(${bv},${bv},${bv})`;
        L.bx.strokeStyle = L.bx.fillStyle;
        fn(L.bx);
    }
}
function clipCard(L) { for (const c of [L.cx, L.rx, L.gx, L.bx]) {
    c.save();
    rrPath(c, 0, 0, TEX_W, TEX_H, R);
    c.clip();
} }
function unclip(L) { for (const c of [L.cx, L.rx, L.gx, L.bx])
    c.restore(); }
const oneLine = (n) => String(n || "").replace(/\s*\n\s*/g, " ");
function drawLogo(c, ink, x, y, w) {
    c.save();
    c.translate(x, y);
    c.scale(w / 1504, w / 1504);
    c.fillStyle = ink;
    c.fill(new Path2D(LOGO));
    c.restore();
}
function paintEvent(s, p, front, seed) {
    const L = layers();
    clipCard(L);
    L.cx.fillStyle = p.pvc;
    L.cx.fillRect(0, 0, TEX_W, TEX_H);
    const ink = p.pvcInk;
    const c = L.cx;
    if (front) {
        drawLogo(c, ink, PAD - 4, 212, 250);
        c.fillStyle = ink;
        c.textAlign = "right";
        c.font = '500 30px "Geist Mono"';
        c.fillText(String(s.season || "SS 27"), TEX_W - PAD, 262);
        c.textAlign = "left";
        c.font = '700 138px "Inter"';
        c.letterSpacing = "-6px";
        const lines = textLines(c, s.name);
        lines.forEach((l, i) => c.fillText(l, PAD - 6, 560 + i * 132));
        c.font = '600 46px "Inter"';
        c.letterSpacing = "-0.5px";
        c.fillStyle = mixHex(ink, p.pvc, 0.25);
        c.fillText(s.role || "", PAD, 560 + (lines.length - 1) * 132 + 78);
        const top = 1000;
        c.fillStyle = ink;
        c.fillRect(0, top, TEX_W, TEX_H - top);
        const rand = rng(seed ^ 0xb10c);
        const cols = [p.glowA, p.glowB, p.glowC, mixHex(p.glowB, "#ffffff", 0.45), mixHex(p.glowC, "#ffffff", 0.35), "#ffffff"];
        const cell = TEX_W / 5;
        for (let gy = 0; gy < 4; gy++)
            for (let gx = 0; gx < 5; gx++) {
                const x = gx * cell, y = top + gy * cell, kind = Math.floor(rand() * 6), col = cols[Math.floor(rand() * cols.length)], q = Math.floor(rand() * 4);
                if (kind === 5)
                    continue;
                c.save();
                c.beginPath();
                c.rect(x, y, cell, cell);
                c.clip();
                c.fillStyle = col;
                c.beginPath();
                const cx = x + (q % 2) * cell, cy = y + (q > 1 ? cell : 0);
                if (kind === 0)
                    c.arc(x + cell / 2, y + cell / 2, cell * 0.42, 0, Math.PI * 2);
                else if (kind === 1)
                    rrPath(c, x + cell * 0.08, y + cell * 0.08, cell * 0.84, cell * 0.84, cell * 0.22);
                else if (kind === 2) {
                    c.moveTo(cx, cy);
                    c.arc(cx, cy, cell * 0.92, 0, Math.PI * 2);
                }
                else if (kind === 3) {
                    const sx = x + cell / 2, sy = q > 1 ? y + cell : y;
                    c.arc(sx, sy, cell * 0.46, 0, Math.PI * 2);
                }
                else
                    rrPath(c, x + cell * 0.08, y + cell * 0.3, cell * 0.84, cell * 0.4, cell * 0.2);
                c.fill();
                c.restore();
            }
        c.fillStyle = ink;
        c.textAlign = "right";
        c.font = '500 40px "Geist Mono"';
        c.letterSpacing = "0px";
        c.fillText(s.number || "", TEX_W - PAD, top - 30);
        c.textAlign = "left";
        c.fillStyle = mixHex(ink, p.pvc, 0.45);
        c.font = '600 24px "Inter"';
        c.letterSpacing = "6px";
        c.fillText((s.label || "PASS").toUpperCase(), PAD, top - 34);
    }
    else {
        drawLogo(c, ink, TEX_W / 2 - 260, 700, 520);
        c.textAlign = "left";
        c.fillStyle = ink;
        c.fillRect(0, TEX_H - 110, TEX_W, 110);
        const cols = [p.glowA, p.glowB, p.glowC, mixHex(p.glowB, "#ffffff", 0.45)];
        for (let k = 0; k < 4; k++) {
            c.fillStyle = cols[k];
            c.fillRect((k * TEX_W) / 4, TEX_H - 110, TEX_W / 4, 14);
        }
    }
    unclip(L);
    return L;
}
export function paintCard(type, s, p, mode, seed = 7) {
    if (type === "fabric" || !type)
        return paint(s, p, mode, seed);
    if (type === "event") {
        const F = paintEvent(s, p, true, seed), B = paintEvent(s, p, false, seed);
        return { front: F.col, back: B.col, relief: mergeRelief(F), reliefBack: mergeRelief(B) };
    }
    return paint(s, p, mode, seed);
}
