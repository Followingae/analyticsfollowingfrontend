import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CORD_R, RING_R, RING_T, makeTube } from "../parts.js";
import { useSim, useGatherPart } from "./context.js";
export function Cord() {
    const sim = useSim();
    const geo = useMemo(() => makeTube(120, 12), []);
    const ref = useRef();
    useGatherPart(ref, 0, (p, vi, rand) => (rand() < 0.18 ? p.tracer : p.cord));
    useFrame(() => {
        const on = sim.cardId === 0;
        ref.current.visible = on;
        if (!on)
            return;
        const st = 1 + (sim.cloth.stretch || 0);
        geo.userData.update(sim.curve, CORD_R / Math.sqrt(st), 1 / st);
        geo.setDrawRange(0, Math.floor((geo.index.count / 6) * sim.tl.cord) * 6);
    });
    return <mesh ref={ref} geometry={geo} material={sim.mats.cord} customDepthMaterial={sim.mats.partsDepth} castShadow frustumCulled={false}/>;
}
export function CordLoop() {
    const sim = useSim();
    const geo = useMemo(() => makeTube(120, 12), []);
    const yAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
    const loop = useRef(), sleeve = useRef();
    useGatherPart(loop, 0, (p, vi, rand) => (rand() < 0.18 ? p.tracer : p.cord));
    useGatherPart(sleeve, 0, (p) => p.metal);
    useFrame(() => {
        const on = sim.cardId === 0 && sim.tl.eye > 0.02;
        loop.current.visible = sleeve.current.visible = on;
        if (!on)
            return;
        geo.userData.update(sim.loopCurve, CORD_R * 0.92, 1);
        sleeve.current.position.copy(sim.loopJ).addScaledVector(sim.cdir, 0.009 * sim.ls);
        sleeve.current.quaternion.setFromUnitVectors(yAxis, sim.cdir);
        sleeve.current.scale.setScalar(sim.ls);
    });
    return (<>
      <mesh ref={loop} geometry={geo} material={sim.mats.cord} customDepthMaterial={sim.mats.partsDepth} castShadow frustumCulled={false}/>
      <mesh ref={sleeve} material={sim.mats.metal} customDepthMaterial={sim.mats.partsDepth} castShadow>
        <cylinderGeometry args={[CORD_R * 1.32, CORD_R * 1.32, 0.032, 24]}/>
      </mesh>
    </>);
}
export function Grommet() {
    const sim = useSim();
    const g = useRef(), front = useRef(), back = useRef(), ring = useRef();
    useGatherPart(ring, 0, (p) => p.metal);
    useFrame(() => {
        const on = sim.cardId === 0;
        g.current.visible = on;
        if (!on)
            return;
        g.current.position.copy(sim.eyeP);
        g.current.quaternion.setFromRotationMatrix(sim.basis);
        g.current.scale.setScalar(Math.max(0.0001, sim.tl.eye));
        front.current.position.z = sim.thick + 0.002;
        back.current.position.z = -(sim.thick + 0.002);
    });
    return (<group ref={g}>
      <mesh ref={ring} material={sim.mats.metal} customDepthMaterial={sim.mats.partsDepth} castShadow>
        <torusGeometry args={[RING_R, RING_T, 18, 64]}/>
      </mesh>
      <mesh ref={front} material={sim.mats.metal}>
        <ringGeometry args={[RING_R - 0.006, RING_R + 0.017, 64]}/>
      </mesh>
      <mesh ref={back} material={sim.mats.metal}>
        <ringGeometry args={[RING_R - 0.006, RING_R + 0.017, 64]}/>
      </mesh>
    </group>);
}
