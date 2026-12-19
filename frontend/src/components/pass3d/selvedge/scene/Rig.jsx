import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CARD_W, CARD_H } from "../face.js";
import { useSim } from "./context.js";
export function Rig() {
    const sim = useSim();
    const camera = useThree((s) => s.camera);
    const size = useThree((s) => s.size);
    const look = useMemo(() => new THREE.Vector3(), []);
    useFrame(() => {
        const aspect = size.width / Math.max(1, size.height);
        const half = Math.tan((camera.fov * Math.PI) / 360);
        const dH = (CARD_H + 0.5) / 0.86 / 2 / half;
        const dW = CARD_W / 0.62 / 2 / half / aspect;
        const v = sim.view;
        look.set(0, v.lookY, 0);
        camera.position.set(0, v.lookY + 0.12, (Math.max(dH, dW) / v.zoom) * v.frameK);
        camera.lookAt(look);
    });
    return null;
}
