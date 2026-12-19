import { NX, NY, EYE_ROW, CARD_W, CARD_H } from "./face.js";
export const EYE_COL = (NX - 1) / 2;
export const ROPE_SEGS = 16;
export function createCloth({ eyeY = 0.72, anchorY = 3.3, loopDrop = 0.085 } = {}) {
    const NC = NX * NY;
    const N = NC + ROPE_SEGS;
    const pos = new Float32Array(N * 3), prev = new Float32Array(N * 3), rest = new Float32Array(NC * 3);
    const im = new Float32Array(N).fill(1);
    const dx = CARD_W / (NX - 1), dy = CARD_H / (NY - 1);
    const topY = eyeY + EYE_ROW * dy;
    for (let r = 0; r < NY; r++)
        for (let c = 0; c < NX; c++) {
            const i = r * NX + c;
            rest[i * 3] = (c / (NX - 1) - 0.5) * CARD_W;
            rest[i * 3 + 1] = topY - r * dy;
            rest[i * 3 + 2] = 0;
        }
    const eye = EYE_ROW * NX + EYE_COL;
    const ropeLen = anchorY - (eyeY + loopDrop);
    const seg = ropeLen / ROPE_SEGS;
    const A = [], B = [], L = [], K = [], kind = [];
    const add = (a, b, k, t) => {
        A.push(a);
        B.push(b);
        K.push(k);
        kind.push(t);
        const ax = a < NC ? rest[a * 3] : 0, ay = a < NC ? rest[a * 3 + 1] : 0;
        const bx = b < NC ? rest[b * 3] : 0, by = b < NC ? rest[b * 3 + 1] : 0;
        L.push(Math.hypot(bx - ax, by - ay));
    };
    const id = (r, c) => r * NX + c;
    for (let r = 0; r < NY; r++)
        for (let c = 0; c < NX; c++) {
            if (c + 1 < NX)
                add(id(r, c), id(r, c + 1), 1, 0);
            if (r + 1 < NY)
                add(id(r, c), id(r + 1, c), 1, 0);
            if (c + 1 < NX && r + 1 < NY) {
                add(id(r, c), id(r + 1, c + 1), 0.9, 1);
                add(id(r, c + 1), id(r + 1, c), 0.9, 1);
            }
            if (c + 2 < NX)
                add(id(r, c), id(r, c + 2), 0.5, 2);
            if (r + 2 < NY)
                add(id(r, c), id(r + 2, c), 0.5, 2);
        }
    const ring = [];
    for (let r = EYE_ROW - 2; r <= EYE_ROW + 2; r++)
        for (let c = EYE_COL - 2; c <= EYE_COL + 2; c++)
            if (r >= 0)
                ring.push(id(r, c));
    for (let i = 0; i < ring.length; i++)
        for (let j = i + 1; j < ring.length; j++)
            add(ring[i], ring[j], 1, 3);
    for (let k = 0; k < ROPE_SEGS; k++) {
        const a = NC + k, b = k + 1 < ROPE_SEGS ? NC + k + 1 : eye;
        A.push(a);
        B.push(b);
        K.push(1);
        kind.push(4);
        L.push(k + 1 < ROPE_SEGS ? seg : seg + loopDrop);
    }
    const nc = A.length;
    const mp = (i) => (i < NC ? Math.floor(i / NX) * NX + (NX - 1 - (i % NX)) : i);
    const keyOf = (a, b) => (a < b ? a + "," + b : b + "," + a);
    const byKey = new Map();
    for (let n = 0; n < nc; n++)
        byKey.set(keyOf(A[n], B[n]), n);
    const order = [], placed = new Uint8Array(nc);
    for (let n = 0; n < nc; n++) {
        if (placed[n])
            continue;
        order.push(n);
        placed[n] = 1;
        const m = byKey.get(keyOf(mp(A[n]), mp(B[n])));
        if (m !== undefined && !placed[m]) {
            order.push(m);
            placed[m] = 1;
        }
    }
    const reord = (arr) => order.map((n) => arr[n]);
    [A, B, L, K, kind].forEach((arr) => { const r = reord(arr); arr.length = 0; arr.push(...r); });
    const tri = [];
    const half = (NX - 1) / 2;
    for (let r = 0; r < NY; r++)
        for (let c = 0; c <= half; c++) {
            for (const cc of c === NX - 1 - c ? [c] : [c, NX - 1 - c]) {
                if (cc > 0 && cc < NX - 1)
                    tri.push(id(r, cc - 1), id(r, cc), id(r, cc + 1));
                if (r > 0 && r < NY - 1)
                    tri.push(id(r - 1, cc), id(r, cc), id(r + 1, cc));
                if (cc > 2 && cc < NX - 3)
                    tri.push(id(r, cc - 3), id(r, cc), id(r, cc + 3));
                if (r > 2 && r < NY - 3)
                    tri.push(id(r - 3, cc), id(r, cc), id(r + 3, cc));
                if (cc > 1 && cc < NX - 2 && r > 1 && r < NY - 2) {
                    tri.push(id(r - 2, cc - 2), id(r, cc), id(r + 2, cc + 2));
                    tri.push(id(r - 2, cc + 2), id(r, cc), id(r + 2, cc - 2));
                }
            }
        }
    const triples = Int32Array.from(tri);
    const tether = new Float32Array(NC);
    for (let i = 0; i < NC; i++)
        tether[i] = Math.hypot(rest[i * 3] - rest[eye * 3], rest[i * 3 + 1] - rest[eye * 3 + 1]);
    const ca = Int32Array.from(A), cb = Int32Array.from(B), ck = Float32Array.from(K), cl0 = Float32Array.from(L), cl = Float32Array.from(L);
    const ckind = Uint8Array.from(kind);
    const cordBase = ckind.indexOf(4);
    for (let n = cordBase; n < nc; n++)
        if (ckind[n] !== 4)
            throw new Error("cord constraints are not contiguous");
    const tmax = Math.max(...tether);
    const sq = new Float32Array(NC * 3);
    const smass = new Float32Array(NC);
    let rcx = 0, rcy = 0, rm = 0;
    for (let i = 0; i < NC; i++) {
        const m = 1 / (0.12 + 0.88 * Math.pow(tether[i] / tmax, 0.8));
        smass[i] = m;
        rcx += rest[i * 3] * m;
        rcy += rest[i * 3 + 1] * m;
        rm += m;
    }
    rcx /= rm;
    rcy /= rm;
    for (let i = 0; i < NC; i++) {
        sq[i * 3] = rest[i * 3] - rcx;
        sq[i * 3 + 1] = rest[i * 3 + 1] - rcy;
        sq[i * 3 + 2] = 0;
    }
    function shapeMatch(k) {
        let cx = 0, cy = 0, cz = 0;
        for (let i = 0; i < NC; i++) {
            const m = smass[i];
            cx += pos[i * 3] * m;
            cy += pos[i * 3 + 1] * m;
            cz += pos[i * 3 + 2] * m;
        }
        cx /= rm;
        cy /= rm;
        cz /= rm;
        let a00 = 0, a10 = 0, a20 = 0, a01 = 0, a11 = 0, a21 = 0;
        for (let i = 0; i < NC; i++) {
            const m = smass[i], qx = sq[i * 3] * m, qy = sq[i * 3 + 1] * m;
            const px = pos[i * 3] - cx, py = pos[i * 3 + 1] - cy, pz = pos[i * 3 + 2] - cz;
            a00 += px * qx;
            a10 += py * qx;
            a20 += pz * qx;
            a01 += px * qy;
            a11 += py * qy;
            a21 += pz * qy;
        }
        const s00 = a00 * a00 + a10 * a10 + a20 * a20, s01 = a00 * a01 + a10 * a11 + a20 * a21, s11 = a01 * a01 + a11 * a11 + a21 * a21;
        const sd = Math.sqrt(Math.max(s00 * s11 - s01 * s01, 1e-24));
        const tq = Math.sqrt(s00 + s11 + 2 * sd);
        const q00 = (s00 + sd) / tq, q01 = s01 / tq, q11 = (s11 + sd) / tq;
        const qd = q00 * q11 - q01 * q01;
        const i00 = q11 / qd, i01 = -q01 / qd, i11 = q00 / qd;
        const r00 = a00 * i00 + a01 * i01, r10 = a10 * i00 + a11 * i01, r20 = a20 * i00 + a21 * i01;
        const r01 = a00 * i01 + a01 * i11, r11 = a10 * i01 + a11 * i11, r21 = a20 * i01 + a21 * i11;
        for (let i = 0; i < NC; i++) {
            if (im[i] === 0)
                continue;
            const qx = sq[i * 3], qy = sq[i * 3 + 1], j = i * 3;
            const gx = cx + r00 * qx + r01 * qy, gy = cy + r10 * qx + r11 * qy, gz = cz + r20 * qx + r21 * qy;
            pos[j] += (gx - pos[j]) * k;
            pos[j + 1] += (gy - pos[j + 1]) * k;
            pos[j + 2] += (gz - pos[j + 2]) * k;
        }
    }
    const tetherOrder = [];
    for (let r = 0; r < NY; r++)
        for (let c = 0; c <= (NX - 1) / 2; c++) {
            const a = id(r, c), b = id(r, NX - 1 - c);
            if (a !== eye)
                tetherOrder.push(a);
            if (b !== a && b !== eye)
                tetherOrder.push(b);
        }
    const im0 = new Float32Array(N);
    for (let i = 0; i < NC; i++)
        im0[i] = 0.12 + 0.88 * Math.pow(tether[i] / tmax, 0.8);
    for (let k = 0; k < ROPE_SEGS; k++)
        im0[NC + k] = 0.35;
    im0[eye] = 0.06;
    im0[NC] = 0;
    function reset() {
        for (let i = 0; i < NC; i++) {
            pos[i * 3] = rest[i * 3];
            pos[i * 3 + 1] = rest[i * 3 + 1];
            pos[i * 3 + 2] = rest[i * 3 + 2];
        }
        for (let k = 0; k < ROPE_SEGS; k++) {
            const i = NC + k;
            pos[i * 3] = 0;
            pos[i * 3 + 1] = anchorY - k * seg;
            pos[i * 3 + 2] = 0;
        }
        prev.set(pos);
        im.set(im0);
    }
    reset();
    let lastRS = 1;
    const state = {
        pos, prev, im, im0, NC, N, eye, anchorY, ropeLen, seg, nc, ca, cb, ck, cl, cl0, ckind, rest,
        stiffness: 0.62, gravity: 22, drag: 0.55, facing: 5, yaw: 0,
        grab: -1, gx: 0, gy: 0, gz: 0, gather: 0, tension: 0, shrinkSet: null, gatherW: null, tensionW: null,
        cordGive: 0.5, maxStretch: 0.12, cordDamp: 0.6, stretch: 0, tether, paid: 0, bendScale: 1, restScale: 1, rigid: 0,
        forces: null,
        t: 0,
    };
    state.beginGather = (g, radius = 0.2) => {
        const gx = rest[g * 3], gy = rest[g * 3 + 1];
        const ex0 = rest[eye * 3], ey0 = rest[eye * 3 + 1];
        const sx = gx - ex0, sy = gy - ey0, sl2 = sx * sx + sy * sy || 1, sl = Math.sqrt(sl2);
        const band = 0.17;
        const set = [], gw = [], tw = [];
        for (let n = 0; n < nc; n++) {
            const a = ca[n], b = cb[n];
            if (a >= NC || b >= NC || ckind[n] === 3)
                continue;
            const ax = rest[a * 3], ay = rest[a * 3 + 1], bx = rest[b * 3], by = rest[b * 3 + 1];
            const da = Math.hypot(ax - gx, ay - gy), db = Math.hypot(bx - gx, by - gy);
            const d = Math.max(da, db);
            const wg = d < radius ? Math.pow(1 - d / radius, 1.5) : 0;
            const mx = (ax + bx) / 2 - ex0, my = (ay + by) / 2 - ey0;
            const t = Math.max(0, Math.min(1, (mx * sx + my * sy) / sl2));
            const off = Math.hypot(mx - sx * t, my - sy * t);
            const ux = bx - ax, uy = by - ay, ul = Math.hypot(ux, uy) || 1;
            const across = Math.abs((ux * sy - uy * sx) / (ul * sl));
            const ends = Math.min(1, t * 6) * Math.min(1, (1 - t) * 4 + 0.35);
            const wl = sl > 0.25 && off < band ? across * across * Math.pow(1 - off / band, 1.2) * ends * 0.5 : 0;
            const de = Math.max(Math.hypot(ax - ex0, ay - ey0), Math.hypot(bx - ex0, by - ey0));
            const we = de > 0.07 && de < 0.26 ? Math.pow(1 - (de - 0.07) / 0.19, 1.3) : 0;
            const wt = Math.max(wl, we);
            if (wg > 0 || wt > 0) {
                set.push(n);
                gw.push(wg);
                tw.push(wt);
            }
        }
        state.shrinkSet = Int32Array.from(set);
        state.gatherW = Float32Array.from(gw);
        state.tensionW = Float32Array.from(tw);
        for (const n of set) {
            const a = ca[n];
            pos[a * 3 + 2] += (Math.sin(a * 12.9898) * 0.5) * 0.004;
        }
    };
    state.step = (h) => {
        const g = state.gravity, damp = 1 - (0.0006 + 0.006 * state.drag);
        const vmax = 0.06;
        let maxV2 = 0;
        const acc = [0, 0, 0];
        state.t += h;
        const r0 = Math.floor(NY / 2);
        const L0 = r0 * NX, R0 = r0 * NX + NX - 1;
        const ex = pos[R0 * 3] - pos[L0 * 3], ez = pos[R0 * 3 + 2] - pos[L0 * 3 + 2];
        const len = Math.hypot(ex, ez) || 1;
        const wx = Math.cos(state.yaw) * len, wz = -Math.sin(state.yaw) * len;
        const fx = (wx - ex) * state.facing, fz = (wz - ez) * state.facing;
        for (let i = 0; i < state.N; i++) {
            if (im[i] === 0)
                continue;
            const j = i * 3;
            acc[0] = 0;
            acc[1] = -g;
            acc[2] = 0;
            if (i < NC) {
                const c = i % NX;
                const side = (c / (NX - 1) - 0.5) * 2;
                acc[0] += fx * side * 0.5;
                acc[2] += fz * side * 0.5;
                if (state.forces)
                    state.forces(i, acc, state.t);
            }
            else {
                acc[1] *= 0.6;
            }
            let vx = (pos[j] - prev[j]) * damp, vy = (pos[j + 1] - prev[j + 1]) * damp, vz = (pos[j + 2] - prev[j + 2]) * damp;
            const v2 = vx * vx + vy * vy + vz * vz;
            if (v2 > maxV2)
                maxV2 = v2;
            if (v2 > vmax * vmax) {
                const k = vmax / Math.sqrt(v2);
                vx *= k;
                vy *= k;
                vz *= k;
            }
            prev[j] = pos[j];
            prev[j + 1] = pos[j + 1];
            prev[j + 2] = pos[j + 2];
            pos[j] += vx + acc[0] * h * h;
            pos[j + 1] += vy + acc[1] * h * h;
            pos[j + 2] += vz + acc[2] * h * h;
        }
        state.maxV2 = maxV2;
        if (state.restScale !== lastRS) {
            for (let n = 0; n < cordBase; n++)
                if (ckind[n] !== 3)
                    cl[n] = cl0[n] * state.restScale;
            lastRS = state.restScale;
        }
        if (state.shrinkSet) {
            const s = state.gather, T = state.tension;
            for (let k = 0; k < state.shrinkSet.length; k++) {
                const n = state.shrinkSet[k];
                cl[n] = cl0[n] * (1 - s * 0.42 * state.gatherW[k] - T * 0.3 * state.tensionW[k]);
            }
            if (s <= 0.0001 && T <= 0.0001 && state.grab < 0) {
                for (const n of state.shrinkSet)
                    cl[n] = cl0[n];
                state.shrinkSet = null;
            }
        }
        const LcBase = ropeLen + loopDrop;
        const Lc = LcBase + state.paid;
        const reelScale = Lc / LcBase;
        const alpha = (state.cordGive * 1.4e-6) / (h * h);
        let lamCord = 0;
        {
            const e3 = eye * 3, dx = pos[e3] - pos[NC * 3], dy = pos[e3 + 1] - pos[NC * 3 + 1], dz = pos[e3 + 2] - pos[NC * 3 + 2];
            const s0 = Math.max(0, Math.min(state.maxStretch, Math.sqrt(dx * dx + dy * dy + dz * dz) / Lc - 1));
            state.stretch = s0;
            for (let n = cordBase; n < nc; n++)
                cl[n] = cl0[n] * reelScale * (1 + s0);
        }
        const bend = state.stiffness;
        const kb = (0.02 + 0.55 * bend * bend) * state.bendScale;
        const iters = 16;
        const rigidOnly = state.rigid >= 0.999;
        for (let it = 0; it < iters; it++) {
            const fwd = (it & 1) === 0;
            for (let m = 0; m < nc; m++) {
                const n = fwd ? m : nc - 1 - m;
                if (rigidOnly && n < cordBase)
                    continue;
                const a = ca[n], b = cb[n];
                const wa = im[a], wb = im[b], w = wa + wb;
                if (w === 0)
                    continue;
                const ja = a * 3, jb = b * 3;
                const dx = pos[jb] - pos[ja], dy = pos[jb + 1] - pos[ja + 1], dz = pos[jb + 2] - pos[ja + 2];
                const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
                if (d < 1e-9)
                    continue;
                let k = ck[n];
                const t = ckind[n];
                if (t === 2)
                    k *= bend;
                else if (t === 1)
                    k *= 0.55 + 0.45 * bend;
                if (t === 4 && d < cl[n])
                    continue;
                const corr = ((d - cl[n]) / d) * k / w;
                pos[ja] += dx * corr * wa;
                pos[ja + 1] += dy * corr * wa;
                pos[ja + 2] += dz * corr * wa;
                pos[jb] -= dx * corr * wb;
                pos[jb + 1] -= dy * corr * wb;
                pos[jb + 2] -= dz * corr * wb;
            }
            for (let m = 0; m < (rigidOnly ? 0 : triples.length); m += 3) {
                const q = fwd ? m : triples.length - 3 - m;
                const a = triples[q], i = triples[q + 1], b = triples[q + 2];
                const wa = im[a], wi = im[i], wb = im[b];
                const den = wi + 0.25 * wa + 0.25 * wb;
                if (den === 0)
                    continue;
                const s = kb / den;
                const ja = a * 3, ji = i * 3, jb = b * 3;
                const cx = pos[ji] - 0.5 * (pos[ja] + pos[jb]);
                const cy = pos[ji + 1] - 0.5 * (pos[ja + 1] + pos[jb + 1]);
                const cz = pos[ji + 2] - 0.5 * (pos[ja + 2] + pos[jb + 2]);
                const si = wi * s, sa = 0.5 * wa * s, sb = 0.5 * wb * s;
                pos[ji] -= cx * si;
                pos[ji + 1] -= cy * si;
                pos[ji + 2] -= cz * si;
                pos[ja] += cx * sa;
                pos[ja + 1] += cy * sa;
                pos[ja + 2] += cz * sa;
                pos[jb] += cx * sb;
                pos[jb + 1] += cy * sb;
                pos[jb + 2] += cz * sb;
            }
            const ax = pos[NC * 3], ay = pos[NC * 3 + 1], az = pos[NC * 3 + 2];
            {
                const e3 = eye * 3, we0 = im[eye];
                const dx = pos[e3] - ax, dy = pos[e3 + 1] - ay, dz = pos[e3 + 2] - az;
                const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
                if (d > Lc && we0 > 0) {
                    const vr = (dx * (pos[e3] - prev[e3]) + dy * (pos[e3 + 1] - prev[e3 + 1]) + dz * (pos[e3 + 2] - prev[e3 + 2])) / d;
                    const gam = state.cordDamp;
                    const dl = (-(d - Lc) - alpha * lamCord - gam * vr) / ((1 + gam) * we0 + alpha);
                    lamCord += dl;
                    const c2 = (dl * we0) / d;
                    pos[e3] += dx * c2;
                    pos[e3 + 1] += dy * c2;
                    pos[e3 + 2] += dz * c2;
                }
            }
            for (let k = 1; k <= ROPE_SEGS; k++) {
                const i = k < ROPE_SEGS ? NC + k : eye;
                if (im[i] === 0)
                    continue;
                const max = (k < ROPE_SEGS ? k * seg * reelScale * (1 + state.stretch) * 1.01 : Lc * (1 + state.maxStretch));
                const j = i * 3, dx = pos[j] - ax, dy = pos[j + 1] - ay, dz = pos[j + 2] - az;
                const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
                if (d > max) {
                    const s = max / d;
                    pos[j] = ax + dx * s;
                    pos[j + 1] = ay + dy * s;
                    pos[j + 2] = az + dz * s;
                }
            }
            const we = im[eye];
            for (let q = 0; q < tetherOrder.length; q++) {
                const i = tetherOrder[q];
                const wi = im[i];
                if (wi + we === 0)
                    continue;
                const j = i * 3, e3 = eye * 3;
                const dx = pos[j] - pos[e3], dy = pos[j + 1] - pos[e3 + 1], dz = pos[j + 2] - pos[e3 + 2];
                const max = tether[i] * 1.004;
                const d2 = dx * dx + dy * dy + dz * dz;
                if (d2 <= max * max)
                    continue;
                const d = Math.sqrt(d2), corr = (d - max) / d / (wi + we);
                pos[j] -= dx * corr * wi;
                pos[j + 1] -= dy * corr * wi;
                pos[j + 2] -= dz * corr * wi;
                pos[e3] += dx * corr * we;
                pos[e3 + 1] += dy * corr * we;
                pos[e3 + 2] += dz * corr * we;
            }
            const top = Lc * (1 + state.maxStretch);
            for (let i = 0; i < NC; i++) {
                if (im[i] === 0 || i === eye)
                    continue;
                const j = i * 3, dx = pos[j] - ax, dy = pos[j + 1] - ay, dz = pos[j + 2] - az;
                const max = (top + tether[i]) * 1.02;
                const d2 = dx * dx + dy * dy + dz * dz;
                if (d2 > max * max) {
                    const s = max / Math.sqrt(d2);
                    pos[j] = ax + dx * s;
                    pos[j + 1] = ay + dy * s;
                    pos[j + 2] = az + dz * s;
                }
            }
            if (state.rigid > 0)
                shapeMatch(state.rigid);
            if (state.grab >= 0) {
                const j = state.grab * 3;
                pos[j] = state.gx;
                pos[j + 1] = state.gy;
                pos[j + 2] = state.gz;
            }
        }
        {
            const ax = pos[NC * 3], ay = pos[NC * 3 + 1], az = pos[NC * 3 + 2], e3 = eye * 3;
            const dx = pos[e3] - ax, dy = pos[e3 + 1] - ay, dz = pos[e3 + 2] - az;
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const tu = Math.max(0, Math.min(1, (d / Lc - 0.985) / 0.015)), taut = tu * tu * (3 - 2 * tu);
            if (taut > 0)
                for (let k = 1; k < ROPE_SEGS; k++) {
                    const i = NC + k;
                    if (im[i] === 0)
                        continue;
                    const f = (k * seg) / LcBase, j = i * 3;
                    pos[j] += (ax + dx * f - pos[j]) * taut;
                    pos[j + 1] += (ay + dy * f - pos[j + 1]) * taut;
                    pos[j + 2] += (az + dz * f - pos[j + 2]) * taut;
                }
        }
    };
    state.reset = reset;
    return state;
}
