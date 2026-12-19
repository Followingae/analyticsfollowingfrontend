import * as THREE from "three";
import { createCloth, EYE_COL, ROPE_SEGS } from "./cloth.js";
import { paintCard, loadFonts, EYE, NX, NY, EYE_ROW, CARD_W, CARD_H, TEX_W } from "./face.js";
import { palette } from "./knobs.js";
import { ANCHOR_Y, EYE_Y, LOOP_DROP, REST_SAG, CORD_R, RING_R, RING_T, seeded, clamp01, easeOut, easeInOut, spring, clothMaterial, cordMaterial, beadMaterial, gatherable, GATHER_FLY, cardDepthMaterial, partsDepthMaterial, sewDepthMaterial, } from "./parts.js";
export const CARDS = ["fabric", "event"];
const THICK = [0.0016, 0.0048];
export const REVEALS = ["drop", "crumple", "gather"];
const R_START = 0.6;
const H = 1 / 120;
export function createSim(settings, mode) {
    let S = { ...settings };
    const sim = {
        S, M: mode, p: palette(settings, mode), version: 0, painted: false,
        invalidate: null,
        render: null,
    };
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let clockOffset = 0, frozenAt = null;
    const nowS = () => (frozenAt ?? performance.now() / 1000) + clockOffset;
    let calm = 0, needDraw = true;
    const wake = () => { calm = 0; needDraw = true; sim.invalidate?.(); };
    const cloth = createCloth({ eyeY: EYE_Y + REST_SAG, anchorY: ANCHOR_Y, loopDrop: LOOP_DROP });
    const NC = cloth.NC;
    const texOpts = (t, srgb) => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        return t;
    };
    const front = texOpts(new THREE.CanvasTexture(document.createElement("canvas")), true);
    const back = texOpts(new THREE.CanvasTexture(document.createElement("canvas")), true);
    const relief = texOpts(new THREE.CanvasTexture(document.createElement("canvas")), false);
    relief.generateMipmaps = false;
    relief.minFilter = THREE.LinearFilter;
    const reliefB = texOpts(new THREE.CanvasTexture(document.createElement("canvas")), false);
    reliefB.generateMipmaps = false;
    reliefB.minFilter = THREE.LinearFilter;
    const U = {
        uBack: { value: back }, uRelief: { value: relief },
        uThreads: { value: new THREE.Vector2(132, 132 * (CARD_H / CARD_W)) },
        uWeaveDepth: { value: 0.85 }, uWarpMix: { value: 0.28 },
        uEdgeSew: { value: 1.01 },
        uAniso: { value: 0.5 },
        uTension: { value: 0 }, uFoldAmp: { value: 1 }, uSurf: { value: 0 }, uWrap: { value: 1 }, uReliefB: { value: reliefB }, uRelBack: { value: 0 },
        uRevealOn: { value: 0 }, uAppear: { value: 1 }, uCrease: { value: 0 }, uCreaseN: { value: 0 }, uGather: { value: 1.01 },
        uCreaseL: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, uPullA: { value: new THREE.Vector2(0.5, CARD_H * (1 - EYE_ROW / (NY - 1))) }, uPullB: { value: new THREE.Vector2(0.5, 0.1) },
        uWarpCol: { value: new THREE.Color() }, uClothCol: { value: new THREE.Color() }, uLandGlow: { value: 0.9 },
        uCordCol: { value: new THREE.Color() }, uTracerCol: { value: new THREE.Color() },
        uGTop: { value: 2 }, uGBot: { value: 0.7 },
    };
    const offF = { value: 0.0016 }, offB = { value: -0.0016 };
    const cardFront = clothMaterial(U, offF), cardBack = clothMaterial(U, offB);
    cardFront.map = front;
    cardBack.map = front;
    cardFront.shadowSide = THREE.DoubleSide;
    const mats = {
        cardFront, cardBack,
        cardDepth: cardDepthMaterial(U, front),
        partsDepth: partsDepthMaterial(U),
        beadDepth: sewDepthMaterial(U),
        cord: gatherable(cordMaterial(U), U),
        bead: beadMaterial(U),
        metal: gatherable(new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.3, color: new THREE.Color("#9a9ca2"), clearcoat: 0.4, clearcoatRoughness: 0.2, side: THREE.DoubleSide }), U),
    };
    const hand = { x: 0, y: 0, z: 0, vx: 0, vy: 0, active: false, t: 0 };
    let pokes = [];
    let drag = null;
    cloth.forces = (i, acc, t) => {
        const j = i * 3, P = cloth.pos;
        if (hand.active && !drag && S.air > 0) {
            const dx = P[j] - hand.x, dy = P[j + 1] - hand.y;
            const f = Math.exp(-(dx * dx + dy * dy) / (0.36 * 0.36));
            if (f > 0.01) {
                const sp = Math.min(Math.hypot(hand.vx, hand.vy), 9);
                const k = S.air * f;
                acc[0] += hand.vx * k * 2.2;
                acc[1] += hand.vy * k * 1.6;
                acc[2] -= sp * k * 3.2;
            }
        }
        if (S.breeze > 0) {
            const y = P[j + 1], x = P[j];
            acc[2] += S.breeze * 2.4 * (Math.sin(t * 0.83 + y * 2.3) * 0.6 + Math.sin(t * 1.71 + x * 3.1 + y) * 0.4);
            acc[0] += S.breeze * 0.6 * Math.sin(t * 0.57 + y * 1.3);
        }
        for (const pk of pokes) {
            const dx = P[j] - pk.x, dy = P[j + 1] - pk.y;
            const f = Math.exp(-(dx * dx + dy * dy) / (pk.r * pk.r));
            acc[2] -= pk.k * f;
        }
    };
    let paintTimer = 0;
    async function repaint() {
        await loadFonts();
        const p = palette(S, sim.M);
        const out = paintCard(S.card || "fabric", S, p, sim.M);
        // A frame drawn before the fonts arrive fixes these textures at the empty canvas size, and the
        // real print is then refused: the card stays invisible. Start them again when the size changes.
        for (const [t, next] of [[front, out.front], [back, out.back], [relief, out.relief], [reliefB, out.reliefBack || out.relief]])
            if (t.image.width !== next.width || t.image.height !== next.height)
                t.dispose();
        front.image = out.front;
        front.needsUpdate = true;
        back.image = out.back;
        back.needsUpdate = true;
        relief.image = out.relief;
        relief.needsUpdate = true;
        reliefB.image = out.reliefBack || out.relief;
        reliefB.needsUpdate = true;
        U.uRelBack.value = out.reliefBack ? 1 : 0;
        sim.fibresDirty = true;
        sim.painted = true;
        sim.paintVersion = (sim.paintVersion || 0) + 1;
    }
    function applyUniforms() {
        const p = (sim.p = palette(S, sim.M));
        U.uThreads.value.set(S.threads, S.threads * (CARD_H / CARD_W));
        U.uWeaveDepth.value = S.weaveDepth;
        U.uWarpMix.value = S.warpMix;
        U.uAniso.value = S.shine;
        U.uWarpCol.value.set(p.warp);
        U.uClothCol.value.set(p.cloth);
        U.uCordCol.value.set(p.cord);
        U.uTracerCol.value.set(p.tracer);
        U.uLandGlow.value = S.landingGlow;
        mats.metal.color.set(p.metal);
        cloth.stiffness = S.stiffness;
        cloth.gravity = S.gravity;
        cloth.drag = S.damping;
        cloth.facing = S.facing;
        cloth.cordGive = S.cordGive;
        if (!dropping)
            cloth.maxStretch = S.cordStretch;
        cloth.cordDamp = S.cordDamp;
        U.uFoldAmp.value = S.folds;
        applyCard(p);
        sim.version++;
    }
    let beadKind = -1, pinchScale = 1, framed = false;
    const cardRigid = () => (sim.cardId >= 1 ? 1 : 0);
    function applyCard(p) {
        const id = (sim.cardId = Math.max(0, CARDS.indexOf(S.card || "fabric")));
        const thick = (sim.thick = THICK[id]);
        U.uSurf.value = id;
        offF.value = thick;
        offB.value = -thick;
        if (beadKind !== id) {
            for (const m of [cardFront, cardBack])
                m.needsUpdate = true;
            sim.beadR = id === 0 ? 8 / TEX_W : thick;
            beadKind = id;
        }
        U.uWrap.value = id === 0 ? 1 : 0;
        for (const m of [cardFront, cardBack]) {
            m.metalness = 0;
            m.sheen = id === 0 ? S.sheen : 0;
            m.clearcoat = id === 1 ? 1 : 0;
            m.clearcoatRoughness = 0.06;
            m.sheenColor.set(sim.M === "light" ? "#ffffff" : "#9d97a6");
            m.specularIntensity = 0.55;
        }
        const bead = mats.bead;
        bead.metalness = 0;
        bead.roughness = [0.78, 0.3][id];
        bead.sheen = id === 0 ? 0.7 : 0;
        bead.color.set([p.edge, p.pvc][id]);
        cloth.rigid = held && cloth.restScale < 1 ? 0 : cardRigid();
        U.uFoldAmp.value = id === 0 ? S.folds : 0;
        pinchScale = id === 0 ? 1 : 0;
        if (!framed) {
            framed = true;
            view.lookY = lookTarget();
            view.frameK = frameTarget();
        }
    }
    let t0 = nowS();
    let entryDone = false;
    let releaseAt = 0, held = false, dropping = false, crumpleK0 = 1;
    sim.revealId = 0;
    sim.gatherP = 0;
    sim.fibresDirty = true;
    sim.fibresOn = false;
    function setCreases(lines) {
        lines.forEach((L, i) => U.uCreaseL.value[i].set(L[0], L[1], L[2], L[3]));
        U.uCreaseN.value = lines.length;
    }
    function holdAll(P) {
        cloth.pos.set(P, 0);
        cloth.prev.set(P, 0);
        for (let i = 0; i < NC; i++)
            cloth.im[i] = 0;
        held = true;
    }
    function releaseRows(r0, r1) {
        for (let r = Math.max(0, r0); r <= Math.min(NY - 1, r1); r++)
            for (let c = 0; c < NX; c++) {
                const i = r * NX + c, j = i * 3;
                cloth.im[i] = cloth.im0[i];
                cloth.prev[j] = cloth.pos[j];
                cloth.prev[j + 1] = cloth.pos[j + 1];
                cloth.prev[j + 2] = cloth.pos[j + 2];
            }
    }
    function prepareReveal() {
        let revealId = Math.max(0, REVEALS.indexOf(S.reveal));
        const rigidCard = S.card === "event";
        if (revealId === 1 && rigidCard)
            revealId = 0;
        sim.revealId = revealId;
        cloth.rigid = rigidCard ? 1 : 0;
        const rand = seeded(1234 + revealId);
        held = false;
        dropping = false;
        U.uGather.value = 1.01;
        U.uEdgeSew.value = 1.01;
        sim.fibresOn = revealId === 2;
        sim.fibresDirty = true;
        cloth.bendScale = 1;
        cloth.restScale = 1;
        cloth.maxStretch = S.cordStretch;
        setCreases([]);
        const P = cloth.pos;
        const e3 = cloth.eye * 3;
        if (revealId === 0) {
            const up = 2.35;
            for (let i = 0; i < NC; i++)
                P[i * 3 + 1] += up;
            const ex = P[e3], ey = P[e3 + 1];
            const L = cloth.ropeLen + LOOP_DROP, ay = ANCHOR_Y;
            const yb = (ay + ey - L) / 2, leg1 = ay - yb;
            for (let k = 1; k < ROPE_SEGS; k++) {
                const sk = (k / ROPE_SEGS) * L, j = (NC + k) * 3;
                if (sk < leg1) {
                    P[j] = -0.06;
                    P[j + 1] = ay - sk;
                }
                else {
                    P[j] = ex + 0.06;
                    P[j + 1] = yb + (sk - leg1);
                }
                P[j + 2] = 0.04 * Math.sin(k * 1.7);
            }
            cloth.prev.set(P);
            const w = 5.5, h = 1 / 120;
            for (let i = 0; i < NC; i++) {
                const j = i * 3, rx = P[j] - P[e3], rz = P[j + 2] - P[e3 + 2];
                cloth.prev[j] = P[j] - w * rz * h;
                cloth.prev[j + 2] = P[j + 2] + w * rx * h;
            }
            dropping = true;
            cloth.maxStretch = 0.45;
        }
        if (revealId === 1) {
            const g0 = cloth.gravity, f0 = cloth.forces;
            cloth.rigid = 0;
            const cx = P[e3], cy = P[e3 + 1] - 0.2, cz = 0.02;
            cloth.gravity = 0;
            cloth.restScale = 0.42;
            cloth.bendScale = 0.12;
            for (let i = 0; i < NC; i++)
                P[i * 3 + 2] += (rand() - 0.5) * 0.02;
            cloth.prev.set(P);
            cloth.im[cloth.eye] = 0;
            cloth.forces = (i, acc) => {
                const j = i * 3;
                acc[0] += (cx - P[j]) * 34;
                acc[1] += (cy - P[j + 1]) * 34;
                acc[2] += (cz - P[j + 2]) * 34 + Math.sin(i * 1.31) * 30;
            };
            for (let n = 0; n < 110; n++)
                cloth.step(1 / 120);
            cloth.forces = f0;
            cloth.gravity = g0;
            let sum = 0, cnt = 0;
            for (let n = 0; n < cloth.nc; n++) {
                if (cloth.ckind[n] !== 0)
                    continue;
                const a = cloth.ca[n] * 3, b = cloth.cb[n] * 3;
                sum += Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]) / cloth.cl0[n];
                cnt++;
            }
            crumpleK0 = Math.min(0.95, sum / Math.max(1, cnt));
            cloth.restScale = crumpleK0;
            holdAll(new Float32Array(P.subarray(0, NC * 3)));
            releaseAt = R_START + 0.15;
            const Hc = CARD_H, lines = [];
            for (let n = 0; n < 14; n++)
                lines.push([0.08 + rand() * 0.84, 0.08 * Hc + rand() * 0.84 * Hc, rand() * Math.PI, 0.18 + rand() * 0.42]);
            setCreases(lines);
        }
    }
    const tl = { cord: 1, eye: 1 };
    sim.wallK = 1;
    function timeline(now) {
        const t = reduce ? 1e3 : now - t0;
        const D = S.weaveTime;
        const revealId = sim.revealId, drop = revealId === 0, gather = revealId === 2;
        tl.cord = drop || gather ? 1 : easeOut(t / 0.42);
        tl.eye = drop || gather ? 1 : spring((t - 0.32) / 1.0);
        U.uAppear.value = drop || gather ? 1 : easeOut(clamp01((t - 0.3) / 0.28)) * 1.001;
        sim.wallK = 1;
        if (gather) {
            const rp = clamp01(t / D), g = rp * (1 + GATHER_FLY) - GATHER_FLY;
            sim.gatherP = g;
            U.uGather.value = rp >= 1 ? 1.01 : g;
            U.uEdgeSew.value = rp >= 1 ? 1.01 : clamp01((g - 0.84) / 0.16);
        }
        if (held && t >= releaseAt) {
            held = false;
            releaseRows(0, NY - 1);
        }
        const since = Math.max(0, t - releaseAt);
        if (revealId === 1) {
            const k = easeOut(clamp01(since / (D * 0.6)));
            cloth.restScale = held ? crumpleK0 : crumpleK0 + (1 - crumpleK0) * k;
            cloth.bendScale = held ? 0.12 : 0.15 + 0.85 * clamp01(since / (D * 0.8));
            U.uCrease.value = held ? 1 : Math.exp(-since / (D * 0.7));
        }
        if (dropping && t > 3.2) {
            dropping = false;
            cloth.maxStretch = S.cordStretch;
        }
        const done = t > R_START + D * 1.6 + 0.6;
        U.uRevealOn.value = done ? 0 : 1;
        if (done && !entryDone) {
            entryDone = true;
            cloth.bendScale = 1;
            cloth.restScale = 1;
            cloth.rigid = cardRigid();
            sim.fibresOn = false;
            U.uGather.value = 1.01;
            U.uEdgeSew.value = 1.01;
        }
    }
    let gatherTo = 0, gatherV = 0, lastTap = 0, lastMove = { x: 0, y: 0, t: 0 };
    const hands = {
        move(p) {
            wake();
            const now = nowS();
            const dt = Math.max(1 / 240, now - lastMove.t);
            if (lastMove.t && now - lastMove.t < 0.2) {
                hand.vx += ((p.x - lastMove.x) / dt - hand.vx) * 0.5;
                hand.vy += ((p.y - lastMove.y) / dt - hand.vy) * 0.5;
            }
            hand.x = p.x;
            hand.y = p.y;
            hand.active = true;
            hand.t = now;
            lastMove = { x: p.x, y: p.y, t: now };
        },
        leave() { hand.active = false; },
        grab(i, point, viewNormal, x0, y0) {
            wake();
            drag = { i, plane: new THREE.Plane().setFromNormalAndCoplanarPoint(viewNormal, point), x0, y0, t0: performance.now(), moved: false, px: point.x, py: point.y };
            const j = i * 3;
            cloth.gx = cloth.pos[j];
            cloth.gy = cloth.pos[j + 1];
            cloth.gz = cloth.pos[j + 2];
            cloth.grab = i;
            cloth.im[i] = 0;
            cloth.beginGather(i, 0.22);
            gatherTo = S.pinch * pinchScale;
        },
        get dragging() { return !!drag; },
        get dragPlane() { return drag?.plane; },
        dragTo(hit, x, y) {
            if (!drag)
                return;
            cloth.gx = hit.x;
            cloth.gy = hit.y;
            cloth.gz = hit.z + 0.05 * S.pinch;
            if (Math.hypot(x - drag.x0, y - drag.y0) > 5)
                drag.moved = true;
        },
        release() {
            if (!drag)
                return;
            const tap = !drag.moved && performance.now() - drag.t0 < 260;
            cloth.im[drag.i] = cloth.im0[drag.i];
            cloth.grab = -1;
            gatherTo = 0;
            if (tap) {
                const now = performance.now();
                if (now - lastTap < 320) {
                    turn();
                    lastTap = 0;
                }
                else {
                    lastTap = now;
                    pokes.push({ x: drag.px, y: drag.py, k: 26, r: 0.16, until: nowS() + 0.07 });
                }
            }
            drag = null;
        },
    };
    let yawFrom = 0, yawTo = 0, yawT0 = -1;
    function turn() {
        wake();
        yawFrom = cloth.yaw;
        yawTo = Math.round(cloth.yaw / Math.PI) * Math.PI + Math.PI;
        yawT0 = nowS();
        for (let r = 0; r < NY; r++)
            for (let c = 0; c < NX; c++) {
                const i = r * NX + c, side = c / (NX - 1) - 0.5;
                cloth.prev[i * 3 + 2] += side * 0.006;
            }
    }
    const view = { zoom: 1, zoomTo: 1, lookY: 0.02, frameK: 1, aimY: null };
    const lookTarget = () => view.aimY ?? (sim.cardId === 1 ? 0.27 : 0.02);
    const frameTarget = () => (sim.cardId === 1 ? 1.1 : 1);
    const eyeP = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3(), nrm = new THREE.Vector3();
    const basis = new THREE.Matrix4();
    const cdir = new THREE.Vector3(), bdir = new THREE.Vector3(), _bt = new THREE.Vector3();
    const curvePts = Array.from({ length: ROPE_SEGS + 2 }, () => new THREE.Vector3());
    const curve = new THREE.CatmullRomCurve3(curvePts, false, "centripetal");
    const loopJ = new THREE.Vector3();
    const LOOP_N = 33;
    const loopPts = Array.from({ length: LOOP_N }, () => new THREE.Vector3());
    const loopCurve = new THREE.CatmullRomCurve3(loopPts, false, "centripetal");
    const Y_EDGE = EYE.y / TEX_W;
    sim.ls = 1;
    function layLoop() {
        const ls = (sim.ls = Math.max(0.0001, Math.min(1, tl.eye * 1.2)));
        const Yt = Y_EDGE / Math.max(0.6, bdir.dot(up));
        const cr = CORD_R * 0.92, BR = sim.beadR;
        const ye = Yt - BR, re = BR + cr + 0.0008;
        const yr = RING_R, rr2 = RING_T + cr + 0.0012;
        const jy = Yt + 0.046 * cdir.dot(bdir), jz = 0.046 * cdir.dot(nrm);
        const ny = (rr2 - re) / (ye - yr), nz = Math.sqrt(Math.max(0, 1 - ny * ny));
        let lk = 0;
        const put = (y, z) => loopPts[lk++].copy(eyeP).addScaledVector(bdir, y * ls).addScaledVector(nrm, z * ls);
        const lerp2 = (y0, z0, y1, z1, n) => { for (let i = 1; i <= n; i++) {
            const t = i / (n + 1);
            put(y0 + (y1 - y0) * t, z0 + (z1 - z0) * t);
        } };
        const arc = (cy, r, a0, a1, n) => { for (let i = 0; i <= n; i++) {
            const t = a0 + ((a1 - a0) * i) / n;
            put(cy + r * Math.cos(t), r * Math.sin(t));
        } };
        const vy = jy - ye, vz = jz, L = Math.max(re * 1.05, Math.hypot(vy, vz)), va = Math.atan2(vz, vy), beta = Math.acos(re / L);
        const aF = va + beta, aB = va - beta, aEF = Math.atan2(nz, ny), aEB = -aEF;
        put(jy, jz);
        lerp2(jy, jz, ye + re * Math.cos(aF), re * Math.sin(aF), 1);
        arc(ye, re, aF, aEF, 4);
        lerp2(ye + re * ny, re * nz, yr + rr2 * ny, rr2 * nz, 3);
        arc(yr, rr2, aEF, 2 * Math.PI + aEB, 12);
        lerp2(yr + rr2 * ny, -rr2 * nz, ye + re * ny, -re * nz, 3);
        arc(ye, re, aEB, aB, 4);
        lerp2(ye + re * Math.cos(aB), re * Math.sin(aB), jy, jz, 1);
        put(jy, jz);
        loopJ.copy(loopPts[0]);
        loopCurve.needsUpdate = true;
    }
    let acc = 0, last = nowS();
    function step() {
        if (!sim.painted)
            return false;
        const now = nowS();
        const dt = Math.max(0, Math.min(now - last, 1 / 20));
        last = now;
        const busy = drag || now - hand.t < 0.6 || yawT0 >= 0 || !entryDone || cloth.gather > 0 || gatherTo > 0 || cloth.tension > 0 || cloth.paid > 0 || S.breeze > 0 || pokes.length > 0
            || Math.abs(view.zoomTo - view.zoom) > 1e-4 || Math.abs(lookTarget() - view.lookY) > 1e-4 || Math.abs(frameTarget() - view.frameK) > 1e-4 || needDraw;
        if (!busy && (cloth.maxV2 ?? 1) < 4e-12)
            calm += dt;
        else
            calm = 0;
        if (calm > 0.8)
            return false;
        needDraw = false;
        timeline(now);
        if (now - hand.t > 0.08) {
            hand.vx *= 0.8;
            hand.vy *= 0.8;
        }
        if (pokes.length)
            pokes = pokes.filter((pk) => now <= pk.until);
        const k = gatherTo > cloth.gather ? 220 : 90, c = gatherTo > cloth.gather ? 24 : 14;
        gatherV += ((gatherTo - cloth.gather) * k - gatherV * c) * dt;
        cloth.gather = Math.max(0, cloth.gather + gatherV * dt);
        if (gatherTo === 0 && cloth.gather < 0.002 && Math.abs(gatherV) < 0.01) {
            cloth.gather = 0;
            gatherV = 0;
        }
        let tensionTo = 0;
        if (drag) {
            const P = cloth.pos, e = cloth.eye * 3, g = drag.i * 3;
            const dEG = Math.hypot(P[g] - P[e], P[g + 1] - P[e + 1], P[g + 2] - P[e + 2]) / Math.max(1e-6, cloth.tether[drag.i]);
            const taut = clamp01((dEG - 0.975) / 0.027);
            const cordT = cloth.paid > 0.02 ? 1 : clamp01((cloth.stretch - 0.03) / Math.max(1e-6, cloth.maxStretch - 0.03));
            tensionTo = taut * (0.3 + 0.7 * cordT);
        }
        cloth.tension += (tensionTo - cloth.tension) * Math.min(1, dt * (tensionTo > cloth.tension ? 9 : 3.5));
        if (cloth.tension < 0.002 && tensionTo === 0)
            cloth.tension = 0;
        U.uTension.value = cloth.tension;
        {
            const base = cloth.ropeLen + LOOP_DROP;
            if (drag) {
                const need = Math.max(0, Math.hypot(cloth.gx, cloth.gy - ANCHOR_Y, cloth.gz) - cloth.tether[drag.i] - base * 1.02);
                cloth.paid = need > cloth.paid ? need : Math.max(need, cloth.paid - S.reelSpeed * dt);
            }
            else if (cloth.paid > 0) {
                const v = Math.min(S.reelSpeed, Math.sqrt(2 * S.reelBrake * cloth.paid) + 0.2);
                cloth.paid = Math.max(0, cloth.paid - v * dt);
            }
        }
        if (drag)
            U.uPullB.value.set((drag.i % NX) / (NX - 1), CARD_H * (1 - Math.floor(drag.i / NX) / (NY - 1)));
        if (yawT0 >= 0) {
            const u = (now - yawT0) / S.flipTime;
            cloth.yaw = yawFrom + (yawTo - yawFrom) * easeInOut(u);
            if (u >= 1) {
                cloth.yaw = yawTo;
                yawT0 = -1;
            }
        }
        acc += dt;
        let steps = 0;
        while (acc >= H && steps < 5) {
            cloth.step(H);
            acc -= H;
            steps++;
        }
        if (steps === 5)
            acc = 0;
        const P = cloth.pos, at = (r, c2) => (r * NX + c2) * 3;
        const e = cloth.eye * 3;
        eyeP.set(P[e], P[e + 1], P[e + 2]);
        const l = at(EYE_ROW, EYE_COL - 1), rr = at(EYE_ROW, EYE_COL + 1), u = at(EYE_ROW - 1, EYE_COL), d = at(EYE_ROW + 1, EYE_COL);
        right.set(P[rr] - P[l], P[rr + 1] - P[l + 1], P[rr + 2] - P[l + 2]).normalize();
        up.set(P[u] - P[d], P[u + 1] - P[d + 1], P[u + 2] - P[d + 2]).normalize();
        nrm.crossVectors(right, up).normalize();
        up.crossVectors(nrm, right).normalize();
        basis.makeBasis(right, up, nrm);
        U.uGTop.value = eyeP.y + (sim.cardId === 1 ? 0.92 : 0.55);
        U.uGBot.value = eyeP.y;
        const r15 = (NC + ROPE_SEGS - 1) * 3;
        cdir.set(P[r15] - eyeP.x, P[r15 + 1] - eyeP.y, P[r15 + 2] - eyeP.z);
        if (cdir.lengthSq() < 1e-8)
            cdir.copy(up);
        else
            cdir.normalize();
        if (Math.abs(nrm.dot(cdir)) > 0.999)
            cdir.copy(up);
        bdir.copy(cdir).addScaledVector(nrm, -cdir.dot(nrm));
        if (bdir.lengthSq() < 1e-6)
            bdir.copy(up);
        else
            bdir.normalize();
        if (bdir.dot(up) < 0.77) {
            _bt.copy(bdir).addScaledVector(up, -bdir.dot(up)).normalize();
            bdir.copy(up).multiplyScalar(0.77).addScaledVector(_bt, 0.638).normalize();
        }
        layLoop();
        for (let k2 = 0; k2 < ROPE_SEGS; k2++) {
            const j = (NC + k2) * 3;
            curvePts[k2].set(P[j], P[j + 1], P[j + 2]);
        }
        curvePts[ROPE_SEGS].copy(loopJ).addScaledVector(cdir, 0.012);
        curvePts[ROPE_SEGS + 1].copy(loopJ);
        curvePts[0].y += 2;
        curve.needsUpdate = true;
        view.zoom += (view.zoomTo - view.zoom) * Math.min(1, dt * 9);
        view.lookY += (lookTarget() - view.lookY) * Math.min(1, dt * 6);
        view.frameK += (frameTarget() - view.frameK) * Math.min(1, dt * 6);
        return true;
    }
    prepareReveal();
    applyUniforms();
    repaint().then(() => { t0 = nowS(); last = nowS(); wake(); window.dispatchEvent(new Event("pass-printed")); });
    function set(next, mode2) {
        const repaintKeys = ["name", "role", "selvedge", "label", "number", "stamp", "slubs", "card", "season"];
        const changed = repaintKeys.some((k) => next[k] !== S[k]) || Object.keys(next).some((k) => /^(cloth|glow|ink|edge|reverse|stamp|warp|pvc)/.test(k) && next[k] !== S[k]) || (mode2 && mode2 !== sim.M);
        const revealChanged = next.reveal !== S.reveal || next.card !== S.card;
        S = sim.S = { ...next };
        if (mode2)
            sim.M = mode2;
        applyUniforms();
        if (revealChanged)
            replay();
        if (changed) {
            clearTimeout(paintTimer);
            paintTimer = setTimeout(() => repaint().then(wake), 50);
        }
        wake();
    }
    function replay() {
        wake();
        cloth.reset();
        cloth.yaw = 0;
        cloth.paid = 0;
        cloth.bendScale = 1;
        cloth.restScale = 1;
        yawT0 = -1;
        entryDone = false;
        t0 = nowS();
        pokes = [];
        prepareReveal();
        applyUniforms();
    }
    sim.gatherParts = [];
    return Object.assign(sim, {
        cloth, NC, U, mats, tex: { front, back, relief, reliefB }, tl, view, hands,
        eyeP, up, right, nrm, basis, cdir, bdir, curve, curvePts, loopJ, loopPts, loopCurve,
        step, set, replay, turn, wake,
        zoom(dir) { wake(); view.zoomTo = Math.max(0.6, Math.min(2.6, view.zoomTo * (dir > 0 ? 1.2 : 1 / 1.2))); },
        zoomReset() { wake(); view.zoomTo = 1; },
        _run(sec) { for (let i = 0; i < Math.round(sec * 60); i++) {
            clockOffset += 1 / 60;
            step();
        } sim.render?.(); },
        _freeze(on = true) { frozenAt = on ? performance.now() / 1000 : null; if (!on)
            clockOffset = 0; last = nowS(); acc = 0; },
        _hand(x, y, vx, vy) { Object.assign(hand, { x, y, vx, vy, active: true, t: nowS() }); },
        _aim(y) { view.aimY = y; wake(); },
        _state: () => ({ revealId: sim.revealId, held, releaseAt, t: nowS() - t0, restScale: cloth.restScale, bend: cloth.bendScale, drag: cloth.drag, entryDone }),
    });
}
