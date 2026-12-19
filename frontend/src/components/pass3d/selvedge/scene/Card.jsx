import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { edgePath, NX, NY, TEX_W } from "../face.js";
import { useSim } from "./context.js";
export function Card() {
    const sim = useSim();
    const geo = useMemo(() => {
        const g = new THREE.BufferGeometry();
        const P = new Float32Array(sim.NC * 3), UV = new Float32Array(sim.NC * 2), idx = [];
        for (let r = 0; r < NY; r++)
            for (let c = 0; c < NX; c++) {
                const i = r * NX + c;
                UV[i * 2] = c / (NX - 1);
                UV[i * 2 + 1] = 1 - r / (NY - 1);
                if (r < NY - 1 && c < NX - 1)
                    idx.push(i, i + NX, i + 1, i + 1, i + NX, i + NX + 1);
            }
        g.setIndex(idx);
        g.setAttribute("position", new THREE.BufferAttribute(P, 3));
        g.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
        g.computeVertexNormals();
        return g;
    }, [sim]);
    const front = useRef(), back = useRef();
    useLayoutEffect(() => {
        sim.cardGeo = geo;
        sim.pickables = [front.current, back.current];
    }, [sim, geo]);
    useFrame(() => {
        geo.attributes.position.array.set(sim.cloth.pos.subarray(0, sim.NC * 3));
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();
    }, -2);
    return (<>
      <mesh ref={front} geometry={geo} material={sim.mats.cardFront} customDepthMaterial={sim.mats.cardDepth} castShadow frustumCulled={false} renderOrder={2}/>
      <mesh ref={back} geometry={geo} material={sim.mats.cardBack} frustumCulled={false} renderOrder={1}/>
    </>);
}
const BEAD_N = 300, BEAD_RAD = 8;
function makeEdge() {
    const geo = new THREE.BufferGeometry();
    const V = BEAD_N * (BEAD_RAD + 1);
    const P = new Float32Array(V * 3), N = new Float32Array(V * 3), UV = new Float32Array(V * 2), sew = new Float32Array(V);
    const idx = [];
    for (let i = 0; i < BEAD_N; i++) {
        const i2 = (i + 1) % BEAD_N;
        for (let k = 0; k < BEAD_RAD; k++) {
            const a = i * (BEAD_RAD + 1) + k, b = i2 * (BEAD_RAD + 1) + k;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
    }
    geo.setIndex(idx);
    geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
    geo.setAttribute("aSew", new THREE.BufferAttribute(sew, 1));
    const st = { geo, r: -1, path: null };
    const bc = new Float32Array(BEAD_N * 3), bn = new Float32Array(BEAD_N * 3);
    st.setRadius = (radius) => {
        st.r = radius;
        st.path = edgePath(Math.max(2, radius * TEX_W), BEAD_N);
        for (let i = 0; i < BEAD_N; i++)
            for (let k = 0; k <= BEAD_RAD; k++) {
                const j = i * (BEAD_RAD + 1) + k;
                UV[j * 2] = st.path[i].a / 6.2;
                UV[j * 2 + 1] = k / BEAD_RAD;
                sew[j] = st.path[i].s;
            }
        geo.attributes.uv.needsUpdate = true;
        geo.attributes.aSew.needsUpdate = true;
    };
    st.update = (pos, nrm) => {
        const R = st.r;
        for (let i = 0; i < BEAD_N; i++) {
            const q = st.path[i];
            const gx = q.u * (NX - 1), gy = (1 - q.v) * (NY - 1);
            const c0 = Math.min(NX - 2, Math.floor(gx)), r0 = Math.min(NY - 2, Math.floor(gy));
            const fx = gx - c0, fy = gy - r0;
            const i00 = r0 * NX + c0, i10 = i00 + 1, i01 = i00 + NX, i11 = i01 + 1;
            const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
            for (let e = 0; e < 3; e++) {
                bc[i * 3 + e] = pos[i00 * 3 + e] * w00 + pos[i10 * 3 + e] * w10 + pos[i01 * 3 + e] * w01 + pos[i11 * 3 + e] * w11;
                bn[i * 3 + e] = nrm[i00 * 3 + e] * w00 + nrm[i10 * 3 + e] * w10 + nrm[i01 * 3 + e] * w01 + nrm[i11 * 3 + e] * w11;
            }
        }
        for (let i = 0; i < BEAD_N; i++) {
            const a = ((i + BEAD_N - 1) % BEAD_N) * 3, b = ((i + 1) % BEAD_N) * 3, j = i * 3;
            let tx = bc[b] - bc[a], ty = bc[b + 1] - bc[a + 1], tz = bc[b + 2] - bc[a + 2];
            const tl = Math.hypot(tx, ty, tz) || 1;
            tx /= tl;
            ty /= tl;
            tz /= tl;
            let nx = bn[j], ny = bn[j + 1], nz = bn[j + 2];
            const dt = nx * tx + ny * ty + nz * tz;
            nx -= dt * tx;
            ny -= dt * ty;
            nz -= dt * tz;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl;
            ny /= nl;
            nz /= nl;
            const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
            for (let k = 0; k <= BEAD_RAD; k++) {
                const ang = (k / BEAD_RAD) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
                const ox = nx * ca + bx * sa, oy = ny * ca + by * sa, oz = nz * ca + bz * sa;
                const v = (i * (BEAD_RAD + 1) + k) * 3;
                P[v] = bc[j] + ox * R;
                P[v + 1] = bc[j + 1] + oy * R;
                P[v + 2] = bc[j + 2] + oz * R;
                N[v] = ox;
                N[v + 1] = oy;
                N[v + 2] = oz;
            }
        }
        geo.attributes.position.needsUpdate = true;
        geo.attributes.normal.needsUpdate = true;
    };
    return st;
}
export function Edge() {
    const sim = useSim();
    const edge = useMemo(makeEdge, []);
    useFrame(() => {
        if (edge.r !== sim.beadR)
            edge.setRadius(sim.beadR);
        edge.update(sim.cloth.pos, sim.cardGeo.attributes.normal.array);
    }, -1);
    return <mesh geometry={edge.geo} material={sim.mats.bead} customDepthMaterial={sim.mats.beadDepth} castShadow frustumCulled={false}/>;
}
