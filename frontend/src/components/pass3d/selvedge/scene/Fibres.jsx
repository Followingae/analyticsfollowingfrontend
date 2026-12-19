import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { NX, NY, CARD_W, CARD_H } from "../face.js";
import { seeded, cellHash, easeOut, gatherAt, GATHER_FLY, GATHER_CARD } from "../parts.js";
import { useSim } from "./context.js";
const CARD_N = 640, PART_N = 340, FIB_N = CARD_N + PART_N, W = 0.0035;
const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const hexRGB = (h) => { const n = parseInt(String(h).slice(1, 7), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export function Fibres() {
    const sim = useSim();
    const camera = useThree((s) => s.camera);
    const st = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const P = new Float32Array(FIB_N * 4 * 3), C = new Float32Array(FIB_N * 4 * 4), idx = [];
        for (let i = 0; i < FIB_N; i++) {
            const b = i * 4;
            idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
        }
        geo.setIndex(idx);
        geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(C, 4));
        const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
        return { geo, mat, P, C, fib: [], meshes: [], camDir: new THREE.Vector3(), v: new THREE.Vector3() };
    }, []);
    const cardPoint = (u, v, out) => {
        const gx = u * (NX - 1), gy = (1 - v) * (NY - 1);
        const c0 = Math.max(0, Math.min(NX - 2, Math.floor(gx))), r0 = Math.max(0, Math.min(NY - 2, Math.floor(gy)));
        const fx = gx - c0, fy = gy - r0, P = sim.cloth.pos;
        const i00 = r0 * NX + c0, i10 = i00 + 1, i01 = i00 + NX, i11 = i01 + 1;
        for (let e = 0; e < 3; e++)
            out[e] = P[i00 * 3 + e] * (1 - fx) * (1 - fy) + P[i10 * 3 + e] * fx * (1 - fy) + P[i01 * 3 + e] * (1 - fx) * fy + P[i11 * 3 + e] * fx * fy;
        return out;
    };
    const partPoint = (f, out) => {
        st.v.fromBufferAttribute(f.mesh.geometry.attributes.position, f.vi).applyMatrix4(f.mesh.matrixWorld);
        out[0] = st.v.x;
        out[1] = st.v.y;
        out[2] = st.v.z;
        return out;
    };
    const bez = (a, c, b, t, out) => { const m = 1 - t; for (let e = 0; e < 3; e++)
        out[e] = m * m * a[e] + 2 * m * t * c[e] + t * t * b[e]; return out; };
    const flight = (rand, low) => {
        const th = rand() * Math.PI * 2, R = low ? 0.5 + rand() * 0.9 : 0.8 + rand() * 1.1;
        return {
            off: [Math.cos(th) * R, low ? -(0.15 + rand() * 0.85) : (rand() - 0.35) * 1.6, Math.sin(th) * R * 0.7 + 0.4],
            sw: [(rand() - 0.5) * 1.4, low ? 0.15 + rand() * 0.3 : 0.3 + rand() * 0.5, (rand() - 0.5) * 1.0],
        };
    };
    function build(rand) {
        st.fib = [];
        const img = sim.tex.front.image;
        const data = img.getContext("2d").getImageData(0, 0, img.width, img.height).data;
        const tx = sim.S.threads, ty = sim.S.threads * (CARD_H / CARD_W);
        for (let i = 0; i < CARD_N; i++) {
            const u = 0.05 + rand() * 0.9, v = 0.04 + rand() * 0.92;
            const at = GATHER_CARD + (1 - GATHER_CARD) * (cellHash(Math.floor(u * tx) * 13.1 + Math.floor(v * ty) * 71.7) * 0.75 + (1 - v) * 0.25);
            const px = Math.min(img.width - 1, Math.floor(u * img.width)), py = Math.min(img.height - 1, Math.floor((1 - v) * img.height));
            const k = (py * img.width + px) * 4;
            st.fib.push({ u, v, at, ...flight(rand), c: [data[k] / 255, data[k + 1] / 255, data[k + 2] / 255] });
        }
        const top = sim.U.uGTop.value, bottom = sim.U.uGBot.value;
        const parts = [];
        for (const part of sim.gatherParts) {
            const mesh = part.ref.current;
            if (part.card !== sim.cardId || !mesh)
                continue;
            mesh.updateWorldMatrix(true, false);
            const pos = mesh.geometry.attributes.position, ok = [];
            for (let vi = 0; vi < pos.count; vi++) {
                st.v.fromBufferAttribute(pos, vi).applyMatrix4(mesh.matrixWorld);
                if (st.v.y < top + 0.15)
                    ok.push(vi);
            }
            if (ok.length)
                parts.push({ mesh, ok, w: Math.pow(ok.length, 0.6), colour: part.colour });
        }
        st.meshes = [...new Set(parts.map((p) => p.mesh))];
        const wsum = parts.reduce((a, p) => a + p.w, 0);
        for (let i = 0; i < PART_N && wsum > 0; i++) {
            let r = rand() * wsum, part = parts[0];
            for (const p of parts) {
                if ((r -= p.w) <= 0) {
                    part = p;
                    break;
                }
            }
            const vi = part.ok[Math.floor(rand() * part.ok.length)];
            st.v.fromBufferAttribute(part.mesh.geometry.attributes.position, vi).applyMatrix4(part.mesh.matrixWorld);
            const got = part.colour(sim.p, vi, rand), c = typeof got === "string" ? hexRGB(got) : got;
            st.fib.push({ mesh: part.mesh, vi, at: gatherAt(st.v.y, top, bottom, rand()), ...flight(rand, true), c });
        }
        sim.fibresDirty = false;
    }
    const L = [0, 0, 0], A = [0, 0, 0], Cc = [0, 0, 0], Hd = [0, 0, 0], Tl = [0, 0, 0];
    useFrame(() => {
        const on = sim.fibresOn && sim.revealId === 2;
        if (!on) {
            if (st.mesh)
                st.mesh.visible = false;
            return;
        }
        if (sim.fibresDirty && sim.painted)
            build(seeded(99));
        st.mesh.visible = true;
        for (const m of st.meshes)
            m.updateWorldMatrix(true, false);
        camera.getWorldDirection(st.camDir);
        const light = sim.M === "light", g = sim.gatherP, cd = st.camDir, P = st.P, C = st.C, FLY = GATHER_FLY;
        for (let i = 0; i < FIB_N; i++) {
            const f = st.fib[i], b = i * 4;
            let alpha = 0;
            if (f) {
                const tau = (g - (f.at - FLY)) / FLY;
                if (tau > 0 && tau < 1.15) {
                    if (f.mesh)
                        partPoint(f, L);
                    else
                        cardPoint(f.u, f.v, L);
                    for (let e = 0; e < 3; e++) {
                        A[e] = L[e] + f.off[e];
                        Cc[e] = L[e] + f.off[e] * 0.4 + f.sw[e];
                    }
                    const th = Math.min(1, tau), tt = Math.max(0, th - 0.16);
                    bez(A, Cc, L, easeOut(th), Hd);
                    bez(A, Cc, L, easeOut(tt), Tl);
                    alpha = tau < 1 ? Math.min(1, tau * 4) : 1 - (tau - 1) / 0.15;
                    const dx = Hd[0] - Tl[0], dy = Hd[1] - Tl[1], dz = Hd[2] - Tl[2];
                    let sx = dy * cd.z - dz * cd.y, sy = dz * cd.x - dx * cd.z, sz = dx * cd.y - dy * cd.x;
                    const sl = Math.hypot(sx, sy, sz) || 1;
                    sx *= W / sl;
                    sy *= W / sl;
                    sz *= W / sl;
                    const put = (o, p, s1) => { P[(b + o) * 3] = p[0] + sx * s1; P[(b + o) * 3 + 1] = p[1] + sy * s1; P[(b + o) * 3 + 2] = p[2] + sz * s1; };
                    put(0, Tl, 1);
                    put(1, Tl, -1);
                    put(2, Hd, 1);
                    put(3, Hd, -1);
                }
            }
            const c = f ? f.c : [0, 0, 0], lo = light ? 0 : 0.14;
            const r = lin(Math.max(lo, c[0])), gg = lin(Math.max(lo, c[1])), bb = lin(Math.max(lo, c[2]));
            for (let o = 0; o < 4; o++) {
                C[(b + o) * 4] = r;
                C[(b + o) * 4 + 1] = gg;
                C[(b + o) * 4 + 2] = bb;
                C[(b + o) * 4 + 3] = alpha * (o >= 2 ? 1 : 0);
            }
        }
        st.geo.attributes.position.needsUpdate = true;
        st.geo.attributes.color.needsUpdate = true;
    });
    return <mesh ref={(m) => (st.mesh = m)} geometry={st.geo} material={st.mat} frustumCulled={false} renderOrder={2} visible={false}/>;
}
