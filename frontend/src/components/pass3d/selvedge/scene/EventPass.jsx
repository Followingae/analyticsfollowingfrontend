import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EYE, TEX_W, mixHex } from "../face.js";
import { clamp01, gatherable } from "../parts.js";
import { useSim, useGatherPart } from "./context.js";
const EV = { R: 0.112, T: 0.04, LW: 0.13, STR: 0.3, TILE: 0.13 * 8 };
const THICK = 0.0048;
const Y_TOP = EYE.y / TEX_W;
const Y_TIP = Y_TOP + 0.082, Y_SNAP = Y_TOP + 0.048;
const CLIP = { w: 0.056, h: 0.044, t: 0.0016, z: THICK + 0.0022 };
const Y_CLIP = Y_TOP + 0.004 - CLIP.h / 2;
const Z_STRAP = CLIP.z + CLIP.t / 2 + 0.0012;
function strapGeometry() {
    const zc = 0.0015, path = [];
    const lerp = (a, b, t) => a + (b - a) * t;
    const seg = (y0, z0, y1, z1, n, ease) => { for (let i = 0; i < n; i++) {
        const t = i / n, e = ease ? t * t * (3 - 2 * t) : t;
        path.push([lerp(y0, y1, t), lerp(z0, z1, e)]);
    } };
    seg(Y_CLIP - 0.004, Z_STRAP, Y_TOP + 0.008, Z_STRAP, 8);
    seg(Y_TOP + 0.008, Z_STRAP, Y_TOP + 0.03, zc, 8, true);
    seg(Y_TOP + 0.03, zc, Y_TIP, zc, 12);
    path.push([Y_TIP, zc]);
    const hw0 = 0.021, n = path.length, P = new Float32Array(n * 2 * 3), N = new Float32Array(P.length), idx = [];
    for (let i = 0; i < n; i++) {
        const [y, z] = path[i], a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)];
        const over = (y - (Y_TIP - 0.02)) / 0.02, hw = over > 0 ? hw0 * Math.sqrt(Math.max(0.05, 1 - over * over)) : hw0;
        let ny = -(b[1] - a[1]), nz = b[0] - a[0];
        const l = Math.hypot(ny, nz) || 1;
        ny /= l;
        nz /= l;
        for (let k = 0; k < 2; k++) {
            const v = (i * 2 + k) * 3;
            P[v] = k ? hw : -hw;
            P[v + 1] = y;
            P[v + 2] = z;
            N[v] = 0;
            N[v + 1] = ny;
            N[v + 2] = nz;
        }
        if (i < n - 1) {
            const q = i * 2;
            idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    g.setIndex(idx);
    return g;
}
function roundedPlate(w, h, r, depth, bevel) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });
    g.center();
    return g;
}
function reelProfile() {
    const R = EV.R, T = EV.T, rr = T / 2, prof = [new THREE.Vector2(0, -T / 2)];
    for (let i = 0; i <= 14; i++) {
        const a = -Math.PI / 2 + (i / 14) * Math.PI;
        prof.push(new THREE.Vector2(R - rr + Math.cos(a) * rr, Math.sin(a) * rr));
    }
    prof.push(new THREE.Vector2(0, T / 2));
    return prof;
}
function crimpGeometry() {
    const cs = new THREE.Shape(), cw = 0.066, ch = 0.026, cr = 0.007;
    cs.moveTo(-cw / 2 + cr, -ch / 2);
    cs.lineTo(cw / 2 - cr, -ch / 2);
    cs.quadraticCurveTo(cw / 2, -ch / 2, cw / 2, -ch / 2 + cr);
    cs.lineTo(cw / 2, ch / 2 - cr);
    cs.quadraticCurveTo(cw / 2, ch / 2, cw / 2 - cr, ch / 2);
    cs.lineTo(-cw / 2 + cr, ch / 2);
    cs.quadraticCurveTo(-cw / 2, ch / 2, -cw / 2, ch / 2 - cr);
    cs.lineTo(-cw / 2, -ch / 2 + cr);
    cs.quadraticCurveTo(-cw / 2, -ch / 2, -cw / 2 + cr, -ch / 2);
    const g = new THREE.ExtrudeGeometry(cs, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0028, bevelSegments: 4, curveSegments: 6 });
    g.center();
    return g;
}
const LEG_N = 80, LY_T = 0.0042, LY_BOW = 0.0052;
const PROF = [];
{
    const NF = 11;
    for (let k = 0; k < NF; k++)
        PROF.push({ kind: 0, s: -1 + (2 * k) / (NF - 1) });
    for (const ph of [Math.PI / 3, 0, -Math.PI / 3])
        PROF.push({ kind: 1, ph });
    for (let k = 0; k < NF; k++)
        PROF.push({ kind: 2, s: 1 - (2 * k) / (NF - 1) });
    for (const ph of [(-2 * Math.PI) / 3, Math.PI, (2 * Math.PI) / 3])
        PROF.push({ kind: 3, ph });
}
const PN = PROF.length;
function makeLanyard(anisotropy, U) {
    const tex = (cv, srgb) => {
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = anisotropy;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.wrapT = THREE.RepeatWrapping;
        return t;
    };
    const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
    const colour = canvas(128, 1024), height = canvas(128, 1024), normal = canvas(128, 1024);
    const map = tex(colour, true), normalMap = tex(normal, false);
    const mat = gatherable(new THREE.MeshPhysicalMaterial({
        map, normalMap, normalScale: new THREE.Vector2(1.1, 1.1), vertexColors: true,
        roughness: 0.58, sheen: 0.6, sheenRoughness: 0.45, sheenColor: new THREE.Color("#ffffff"), specularIntensity: 0.45,
    }), U);
    const geo = new THREE.BufferGeometry();
    const NV = 2 * LEG_N * PN;
    const P = new Float32Array(NV * 3), N = new Float32Array(NV * 3), UV = new Float32Array(NV * 2), C = new Float32Array(NV * 3).fill(1);
    const idx = [];
    for (let L = 0; L < 2; L++)
        for (let i = 0; i < LEG_N - 1; i++)
            for (let k = 0; k < PN; k++) {
                const a = (L * LEG_N + i) * PN + k, b = (L * LEG_N + i) * PN + ((k + 1) % PN), c = a + PN, d = b + PN;
                idx.push(a, b, c, b, d, c);
            }
    geo.setIndex(idx);
    geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(C, 3));
    let key = "", colourData = null;
    function colourAt(u, v) {
        if (!colourData)
            return [0.5, 0.5, 0.5];
        const x = Math.min(127, Math.max(0, Math.floor(u * 128))), y = Math.min(1023, Math.max(0, Math.floor((1 - (v - Math.floor(v))) * 1024)));
        const j = (y * 128 + x) * 4;
        return [colourData[j] / 255, colourData[j + 1] / 255, colourData[j + 2] / 255];
    }
    function paint(p, word, force) {
        const k2 = [p.lanyard, p.lanyardText, word].join("|");
        if (k2 === key && !force)
            return;
        key = k2;
        const W = 128, H2 = 1024, SEL = 8;
        const c = colour.getContext("2d"), h = height.getContext("2d");
        c.fillStyle = p.lanyard;
        c.fillRect(0, 0, W, H2);
        for (let y = 0; y < H2; y += 6) {
            c.fillStyle = "rgba(0,0,0,0.07)";
            c.fillRect(0, y, W, 2);
        }
        const sg = c.createLinearGradient(0, 0, W, 0);
        sg.addColorStop(0, "rgba(0,0,0,0.28)");
        sg.addColorStop(SEL / W, "rgba(0,0,0,0.08)");
        sg.addColorStop(SEL / W + 0.02, "rgba(0,0,0,0)");
        sg.addColorStop(1 - SEL / W - 0.02, "rgba(0,0,0,0)");
        sg.addColorStop(1 - SEL / W, "rgba(0,0,0,0.08)");
        sg.addColorStop(1, "rgba(0,0,0,0.28)");
        c.fillStyle = sg;
        c.fillRect(0, 0, W, H2);
        h.filter = "none";
        h.fillStyle = "rgb(110,110,110)";
        h.fillRect(0, 0, W, H2);
        for (let y = 0; y < H2; y += 6) {
            h.fillStyle = "rgb(150,150,150)";
            h.fillRect(0, y + 1, W, 3);
        }
        h.fillStyle = "rgb(190,190,190)";
        h.fillRect(1, 0, SEL - 2, H2);
        h.fillRect(W - SEL + 1, 0, SEL - 2, H2);
        h.fillStyle = "rgb(40,40,40)";
        h.fillRect(SEL, 0, 1, H2);
        h.fillRect(W - SEL - 1, 0, 1, H2);
        const text = String(word || "").toUpperCase().trim();
        if (text) {
            const along = (cx) => { cx.save(); cx.translate(W / 2, H2 / 2); cx.rotate(-Math.PI / 2); cx.font = '700 50px "Inter"'; cx.letterSpacing = "6px"; cx.textAlign = "center"; cx.textBaseline = "middle"; };
            along(c);
            const n = Math.max(1, Math.floor(H2 / (c.measureText(text).width + 110)));
            const draw = (cx) => {
                for (let k = 0; k < n; k++) {
                    const x = -H2 / 2 + ((k + 0.5) * H2) / n;
                    cx.fillText(text, x, 3);
                    cx.beginPath();
                    cx.arc(x + H2 / n / 2, 3, 5, 0, Math.PI * 2);
                    cx.fill();
                }
            };
            c.fillStyle = p.lanyardText;
            draw(c);
            c.restore();
            along(h);
            h.filter = "blur(1.2px)";
            h.fillStyle = "rgb(205,205,205)";
            draw(h);
            h.restore();
            h.filter = "none";
        }
        const Hd = h.getImageData(0, 0, W, H2).data, out = normal.getContext("2d").createImageData(W, H2), o = out.data;
        const at = (x, y) => Hd[(((y + H2) % H2) * W + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
        const kk = 2.4;
        for (let y = 0; y < H2; y++)
            for (let x = 0; x < W; x++) {
                const dx = (at(x + 1, y) - at(x - 1, y)) * kk, dy = (at(x, y - 1) - at(x, y + 1)) * kk;
                const l = Math.hypot(dx, dy, 1), j = (y * W + x) * 4;
                o[j] = (0.5 - (0.5 * dx) / l) * 255;
                o[j + 1] = (0.5 - (0.5 * dy) / l) * 255;
                o[j + 2] = (0.5 + 0.5 / l) * 255;
                o[j + 3] = 255;
            }
        normal.getContext("2d").putImageData(out, 0, 0);
        colourData = c.getImageData(0, 0, W, H2).data;
        map.needsUpdate = true;
        normalMap.needsUpdate = true;
    }
    return { geo, mat, P, N, UV, C, paint, colourAt };
}
export function EventPass() {
    const sim = useSim();
    const gl = useThree((s) => s.gl);
    const parts = useMemo(() => {
        const U = sim.U;
        const mats = {
            clear: gatherable(new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#f2f7fb"), transparent: true, opacity: 0.2, roughness: 0.06, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide, depthWrite: false }), U),
            reel: gatherable(new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#1b1b1d"), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.22 }), U),
            inlay: gatherable(new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#6a4bd6"), roughness: 0.42 }), U),
            string: gatherable(new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#dcdcdf"), roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color("#ffffff") }), U),
        };
        return {
            mats,
            strap: strapGeometry(),
            plate: roundedPlate(CLIP.w, CLIP.h, 0.007, CLIP.t, 0.0007),
            reelBody: new THREE.LatheGeometry(reelProfile(), 72),
            crimp: crimpGeometry(),
            lanyard: makeLanyard(gl.capabilities.getMaxAnisotropy(), sim.U),
        };
    }, [gl, sim]);
    const hang = useRef(), reel = useRef(), string = useRef(), lanyard = useRef();
    const body = useRef(), inlay = useRef(), plateF = useRef(), plateB = useRef(), strap = useRef();
    useGatherPart(lanyard, 1, (p, vi) => parts.lanyard.colourAt(parts.lanyard.UV[vi * 2], parts.lanyard.UV[vi * 2 + 1]));
    useGatherPart(body, 1, (p) => p.reel);
    useGatherPart(inlay, 1, (p) => p.lanyard);
    useGatherPart(string, 1, () => "#dcdcdf");
    useGatherPart(plateF, 1, (p) => p.metal);
    useGatherPart(plateB, 1, (p) => p.metal);
    useGatherPart(strap, 1, () => "#f2f7fb");
    const seen = useRef({ version: -1, paint: -1 });
    const work = useMemo(() => {
        const LS = 180;
        return {
            LS, lsP: Array.from({ length: LS }, () => new THREE.Vector3()), lsA: new Float32Array(LS),
            top: new THREE.Vector3(), pc: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), base: new THREE.Vector3(),
            upP: new THREE.Vector3(), F: new THREE.Vector3(), Rr: new THREE.Vector3(), d: new THREE.Vector3(), m: new THREE.Matrix4(),
            y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1),
            legC: [Array.from({ length: LEG_N }, () => new THREE.Vector3()), Array.from({ length: LEG_N }, () => new THREE.Vector3())],
            legF: Array.from({ length: LEG_N }, () => new THREE.Vector3()), legW: new Float32Array(LEG_N), legH: new Float32Array(LEG_N),
        };
    }, []);
    const along = (s, out) => {
        const { LS, lsP, lsA } = work;
        if (s <= 0)
            return out.copy(lsP[0]);
        let k = 1;
        while (k < LS - 1 && lsA[k] < s)
            k++;
        const t = Math.min(1, (s - lsA[k - 1]) / Math.max(1e-6, lsA[k] - lsA[k - 1]));
        return out.lerpVectors(lsP[k - 1], lsP[k], t);
    };
    useFrame(() => {
        const on = sim.cardId === 1;
        hang.current.visible = reel.current.visible = lanyard.current.visible = on;
        if (!on) {
            string.current.visible = false;
            return;
        }
        const ly = parts.lanyard;
        if (seen.current.version !== sim.version || seen.current.paint !== sim.paintVersion) {
            const p = sim.p;
            parts.mats.reel.color.set(p.reel);
            parts.mats.inlay.color.set(p.lanyard);
            ly.paint(p, sim.S.lanyardWord, seen.current.paint !== sim.paintVersion);
            ly.mat.sheenColor.set(mixHex(p.lanyard, "#ffffff", 0.6));
            seen.current = { version: sim.version, paint: sim.paintVersion };
        }
        const grow = sim.tl.cord, sc = sim.tl.eye, w = work;
        const g = hang.current;
        g.position.copy(sim.eyeP);
        g.quaternion.setFromRotationMatrix(sim.basis);
        g.scale.setScalar(Math.max(0.0001, sc));
        g.updateMatrixWorld();
        const top = w.top.set(0, Y_TIP + 0.002, 0).applyMatrix4(g.matrixWorld);
        for (let i = 0; i < w.LS; i++)
            sim.curve.getPoint(1 - i / (w.LS - 1), w.lsP[i]);
        w.lsA[0] = 0;
        for (let i = 1; i < w.LS; i++)
            w.lsA[i] = w.lsA[i - 1] + w.lsP[i].distanceTo(w.lsP[i - 1]);
        const total = w.lsA[w.LS - 1];
        const D = EV.STR + sim.cloth.paid, R = EV.R;
        const pc = along(D, w.pc);
        const upL = along(D + 0.16, w.a).sub(pc).normalize();
        const upS = w.b.subVectors(pc, top).normalize();
        const upP = w.upP.addVectors(upL, upS).normalize();
        const nrm = sim.nrm, nz = nrm.dot(w.z);
        const F = w.F.copy(w.z).addScaledVector(nrm, 0.3 * nz);
        F.addScaledVector(upP, -F.dot(upP)).normalize();
        const Rr = w.Rr.crossVectors(upP, F).normalize();
        w.m.makeBasis(Rr, upP, F);
        reel.current.position.copy(pc);
        reel.current.quaternion.setFromRotationMatrix(w.m);
        reel.current.scale.setScalar(Math.max(0.0001, sc));
        const foot = w.a.copy(pc).addScaledVector(upP, -(R - 0.004) * sc);
        const d = w.d.subVectors(top, foot);
        const len = d.length();
        const s = string.current;
        s.visible = len > 1e-4;
        s.position.addVectors(top, foot).multiplyScalar(0.5);
        s.quaternion.setFromUnitVectors(w.y, d.multiplyScalar(1 / Math.max(1e-6, len)));
        s.scale.set(1, Math.max(1e-4, len), 1);
        const s0 = D + R + 0.052;
        const crimpTop = w.b.copy(pc).addScaledVector(upP, R + 0.052);
        const delta = crimpTop.sub(along(s0, w.base));
        const Hmax = Math.max(0.05, total - s0), hCut = Hmax * (1 - clamp01(grow));
        for (let i = 0; i < LEG_N; i++) {
            const h = Math.max(hCut, Hmax * Math.pow(i / (LEG_N - 1), 1.7));
            w.legH[i] = h;
            const q = along(s0 + h, w.a);
            const fade = 1 - Math.min(1, h / 0.3);
            q.addScaledVector(delta, fade * fade * (3 - 2 * fade));
            const f = w.legF[i].copy(F).lerp(w.z, clamp01((h - 0.04) / 0.5)).normalize();
            w.legW[i] = 0.058 + (EV.LW - 0.058) * Math.min(1, h / 0.09);
            const spread = 0.3 * (1 - Math.exp(-h / 0.42));
            w.d.crossVectors(upP, f).normalize();
            for (let L = 0; L < 2; L++) {
                const sg = L ? -1 : 1;
                w.legC[L][i].copy(q).addScaledVector(w.d, sg * spread).addScaledVector(f, sg * (LY_T * 0.55 + 0.0005));
            }
        }
        const { P, N, UV, C } = ly;
        for (let L = 0; L < 2; L++) {
            const Cn = w.legC[L], sg = L ? -1 : 1;
            let arc = 0;
            for (let i = 0; i < LEG_N; i++) {
                const a = Cn[Math.max(0, i - 1)], b = Cn[Math.min(LEG_N - 1, i + 1)];
                const T = w.a.subVectors(b, a).normalize();
                const h = w.legH[i];
                const tu = clamp01((h - 0.02) / 0.5), tws = tu * tu * (3 - 2 * tu);
                const tw = sg * (0.95 * tws + 0.12 * Math.sin(h * 5.5 + sg * 1.3) * Math.min(1, h / 0.12));
                const W0 = w.d.crossVectors(T, w.legF[i]).normalize();
                const B0 = w.Rr.crossVectors(W0, T).normalize();
                const ct = Math.cos(tw), st = Math.sin(tw);
                const Ax = W0.x * ct - B0.x * st, Ay = W0.y * ct - B0.y * st, Az = W0.z * ct - B0.z * st;
                const Bx = B0.x * ct + W0.x * st, By = B0.y * ct + W0.y * st, Bz = B0.z * ct + W0.z * st;
                if (i > 0)
                    arc += Cn[i].distanceTo(Cn[i - 1]);
                const wd = w.legW[i], r = LY_T / 2, inner = wd / 2 - r, bow = LY_BOW * (wd / EV.LW);
                const ao = 0.62 + 0.38 * Math.min(1, h / 0.1);
                const v = (L ? -arc : arc) / EV.TILE;
                for (let k = 0; k < PN; k++) {
                    const q = PROF[k], j = (L * LEG_N + i) * PN + k;
                    let pa, pb, na, nb, u;
                    if (q.kind === 0 || q.kind === 2) {
                        const gg = bow * (1 - q.s * q.s), dg = (bow * -2 * q.s) / inner;
                        pa = q.s * inner;
                        if (q.kind === 0) {
                            pb = r + gg;
                            na = -dg;
                            nb = 1;
                        }
                        else {
                            pb = -r + gg;
                            na = dg;
                            nb = -1;
                        }
                        const nl = Math.hypot(na, nb);
                        na /= nl;
                        nb /= nl;
                        u = (q.s + 1) / 2;
                    }
                    else {
                        const cx = q.kind === 1 ? inner : -inner;
                        pa = cx + r * Math.cos(q.ph);
                        pb = r * Math.sin(q.ph);
                        na = Math.cos(q.ph);
                        nb = Math.sin(q.ph);
                        u = q.kind === 1 ? 0.985 : 0.015;
                    }
                    P[j * 3] = Cn[i].x + Ax * pa + Bx * pb;
                    P[j * 3 + 1] = Cn[i].y + Ay * pa + By * pb;
                    P[j * 3 + 2] = Cn[i].z + Az * pa + Bz * pb;
                    N[j * 3] = Ax * na + Bx * nb;
                    N[j * 3 + 1] = Ay * na + By * nb;
                    N[j * 3 + 2] = Az * na + Bz * nb;
                    UV[j * 2] = L ? 1 - u : u;
                    UV[j * 2 + 1] = v;
                    C[j * 3] = C[j * 3 + 1] = C[j * 3 + 2] = ao;
                }
            }
        }
        const at = ly.geo.attributes;
        at.position.needsUpdate = at.normal.needsUpdate = at.color.needsUpdate = at.uv.needsUpdate = true;
    });
    const { mats } = parts;
    return (<>
      
      <group ref={hang} visible={false}>
        <mesh ref={plateF} geometry={parts.plate} material={sim.mats.metal} position={[0, Y_CLIP, CLIP.z]} customDepthMaterial={sim.mats.partsDepth} castShadow/>
        <mesh ref={plateB} geometry={parts.plate} material={sim.mats.metal} position={[0, Y_CLIP, -CLIP.z]} customDepthMaterial={sim.mats.partsDepth} castShadow/>
        <mesh material={sim.mats.metal} position={[0, Y_TOP + 0.004, 0]} rotation-z={Math.PI / 2} customDepthMaterial={sim.mats.partsDepth} castShadow>
          <cylinderGeometry args={[CLIP.z, CLIP.z, CLIP.w - 0.006, 24, 1, true, 0, Math.PI]}/>
        </mesh>
        <mesh material={sim.mats.metal} position={[0, Y_CLIP - 0.004, Z_STRAP + 0.0016]} rotation-x={Math.PI / 2} customDepthMaterial={sim.mats.partsDepth} castShadow>
          <cylinderGeometry args={[0.0062, 0.0068, 0.003, 24]}/>
        </mesh>
        <mesh ref={strap} geometry={parts.strap} material={mats.clear} renderOrder={4}/>
        {[1, -1].map((sg) => (<mesh key={sg} material={sim.mats.metal} rotation-x={(sg * Math.PI) / 2} position={[0, Y_SNAP, 0.0015 + sg * 0.003]} customDepthMaterial={sim.mats.partsDepth} castShadow>
            <cylinderGeometry args={[0.0105, 0.0122, 0.004, 28]}/>
          </mesh>))}
        <mesh material={sim.mats.metal} rotation-y={Math.PI / 2} position={[0, Y_TIP - 0.009, 0]}>
          <torusGeometry args={[0.011, 0.0021, 8, 28]}/>
        </mesh>
      </group>
      
      <group ref={reel} visible={false}>
        <mesh ref={body} geometry={parts.reelBody} material={mats.reel} rotation-x={Math.PI / 2} customDepthMaterial={sim.mats.partsDepth} castShadow/>
        <mesh ref={inlay} material={mats.inlay} position-z={EV.T / 2 + 0.0005}>
          <ringGeometry args={[EV.R * 0.6, EV.R * 0.68, 72]}/>
        </mesh>
        <mesh material={mats.reel} position={[0, EV.R * 0.12, -EV.T / 2 - 0.006]} customDepthMaterial={sim.mats.partsDepth} castShadow>
          <boxGeometry args={[0.05, EV.R * 1.25, 0.007]}/>
        </mesh>
        <mesh material={mats.reel} position-y={-EV.R + 0.002} customDepthMaterial={sim.mats.partsDepth} castShadow>
          <cylinderGeometry args={[0.011, 0.014, 0.022, 18]}/>
        </mesh>
        <mesh material={sim.mats.metal} rotation-y={Math.PI / 2} position-y={EV.R + 0.011} customDepthMaterial={sim.mats.partsDepth} castShadow>
          <torusGeometry args={[0.013, 0.0028, 8, 28]}/>
        </mesh>
        <mesh geometry={parts.crimp} material={sim.mats.metal} position-y={EV.R + 0.038} customDepthMaterial={sim.mats.partsDepth} castShadow/>
      </group>
      <mesh ref={string} material={mats.string} customDepthMaterial={sim.mats.partsDepth} castShadow visible={false}>
        <cylinderGeometry args={[0.0031, 0.0031, 1, 8]}/>
      </mesh>
      <mesh ref={lanyard} geometry={parts.lanyard.geo} material={parts.lanyard.mat} customDepthMaterial={sim.mats.partsDepth} castShadow receiveShadow frustumCulled={false} visible={false}/>
    </>);
}
