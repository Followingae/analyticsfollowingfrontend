import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSim } from "./context.js";
export function Hands() {
    const sim = useSim();
    const gl = useThree((s) => s.gl);
    const camera = useThree((s) => s.camera);
    useEffect(() => {
        const el = gl.domElement;
        el.style.touchAction = "none";
        el.style.outline = "none";
        const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
        const glass = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const setRay = (e) => {
            const r = el.getBoundingClientRect();
            ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
            ray.setFromCamera(ndc, camera);
        };
        const pick = (e) => {
            setRay(e);
            if (!sim.pickables?.[0])
                return null;
            sim.pickables[0].geometry.computeBoundingSphere();
            const hits = ray.intersectObjects(sim.pickables, false);
            if (!hits.length)
                return null;
            const h = hits[0].point, P = sim.cloth.pos;
            let best = -1, bd = 1e9;
            for (let i = 0; i < sim.NC; i++) {
                const j = i * 3, d = (P[j] - h.x) ** 2 + (P[j + 1] - h.y) ** 2 + (P[j + 2] - h.z) ** 2;
                if (d < bd) {
                    bd = d;
                    best = i;
                }
            }
            return { i: best, point: h.clone() };
        };
        const onMove = (e) => {
            sim.wake();
            setRay(e);
            if (ray.ray.intersectPlane(glass, hit))
                sim.hands.move(hit);
            if (sim.hands.dragging) {
                if (ray.ray.intersectPlane(sim.hands.dragPlane, hit))
                    sim.hands.dragTo(hit, e.clientX, e.clientY);
            }
            else
                el.style.cursor = pick(e) ? "grab" : "default";
        };
        const onDown = (e) => {
            sim.wake();
            const p = pick(e);
            if (!p)
                return;
            try {
                el.setPointerCapture(e.pointerId);
            }
            catch { }
            sim.hands.grab(p.i, p.point, camera.getWorldDirection(new THREE.Vector3()).negate(), e.clientX, e.clientY);
            el.style.cursor = "grabbing";
        };
        const onUp = () => {
            if (!sim.hands.dragging)
                return;
            sim.hands.release();
            el.style.cursor = "grab";
        };
        const onLeave = () => sim.hands.leave();
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerdown", onDown);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onUp);
        el.addEventListener("pointerleave", onLeave);
        return () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerdown", onDown);
            el.removeEventListener("pointerup", onUp);
            el.removeEventListener("pointercancel", onUp);
            el.removeEventListener("pointerleave", onLeave);
        };
    }, [gl, camera, sim]);
    return null;
}
