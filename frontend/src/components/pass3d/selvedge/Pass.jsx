import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useThree, advance } from "@react-three/fiber";
import * as THREE from "three";
import { createSim } from "./sim.js";
import { defaults } from "./knobs.js";
import { NX, NY } from "./face.js";
import { SimContext, useSim } from "./scene/context.js";
import { Studio } from "./scene/Studio.jsx";
import { Rig } from "./scene/Rig.jsx";
import { Card, Edge } from "./scene/Card.jsx";
import { Cord, CordLoop, Grommet } from "./scene/Cord.jsx";
import { EventPass } from "./scene/EventPass.jsx";
import { Fibres } from "./scene/Fibres.jsx";
import { Hands } from "./scene/Hands.jsx";
function useMode(appearance) {
    const q = typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const [sys, setSys] = useState(q ? (q.matches ? "dark" : "light") : "dark");
    useEffect(() => {
        if (!q)
            return;
        const on = (e) => setSys(e.matches ? "dark" : "light");
        q.addEventListener("change", on);
        return () => q.removeEventListener("change", on);
    }, []);
    return appearance === "dark" || appearance === "light" ? appearance : sys;
}
function Driver() {
    const sim = useSim();
    const invalidate = useThree((s) => s.invalidate);
    const get = useThree((s) => s.get);
    const gl = useThree((s) => s.gl);
    useLayoutEffect(() => {
        sim.invalidate = () => invalidate();
        sim.render = () => advance(performance.now(), true, get());
        const an = gl.capabilities.getMaxAnisotropy();
        for (const t of [sim.tex.front, sim.tex.back]) {
            t.anisotropy = an;
            t.needsUpdate = true;
        }
        sim._shot = () => { sim.render(); return gl.domElement.toDataURL("image/png"); };
        sim.project = (u, v) => {
            const c = Math.round(u * (NX - 1)), r = Math.round((1 - v) * (NY - 1)), j = (r * NX + c) * 3, P = sim.cloth.pos;
            const p = new THREE.Vector3(P[j], P[j + 1], P[j + 2]).project(get().camera);
            const rect = gl.domElement.getBoundingClientRect();
            return { x: (p.x * 0.5 + 0.5) * rect.width, y: (-p.y * 0.5 + 0.5) * rect.height };
        };
        invalidate();
        return () => { sim.invalidate = null; sim.render = null; };
    }, [sim, invalidate, get, gl]);
    useFrame(() => { if (sim.step())
        invalidate(); }, -3);
    return null;
}
export const Pass = forwardRef(function Pass({ settings, appearance = "auto", style, className }, ref) {
    const mode = useMode(appearance);
    const merged = { ...defaults(), ...(settings || {}) };
    const sim = useMemo(() => createSim(merged, mode), []);
    useEffect(() => { sim.set(merged, mode); });
    useImperativeHandle(ref, () => ({
        turn: () => sim.turn(),
        replay: () => sim.replay(),
        zoom: (d) => sim.zoom(d),
        zoomReset: () => sim.zoomReset(),
        engine: () => sim,
    }), [sim]);
    return (<div className={className} style={{ position: "relative", width: "100%", height: "100%", ...style }}>
      <Canvas frameloop="demand" dpr={[1, 2]} shadows="soft" gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }} camera={{ fov: 28, near: 0.1, far: 60, position: [0, 0.14, 5] }} style={{ position: "absolute", inset: 0 }}>
        <SimContext.Provider value={sim}>
          <Driver />
          <Rig />
          <Studio />
          <Card />
          <Edge />
          <Grommet />
          <CordLoop />
          <Cord />
          <EventPass />
          <Fibres />
          <Hands />
        </SimContext.Provider>
      </Canvas>
    </div>);
});
export { useMode };
