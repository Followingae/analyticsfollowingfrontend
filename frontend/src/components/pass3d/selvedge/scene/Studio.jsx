import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useSim } from "./context.js";
export function Studio() {
    const sim = useSim();
    const gl = useThree((s) => s.gl);
    const scene = useThree((s) => s.scene);
    const key = useRef(), rim = useRef(), wall = useRef();
    useEffect(() => {
        const pmrem = new THREE.PMREMGenerator(gl);
        const room = new RoomEnvironment();
        const env = pmrem.fromScene(room, 0.04).texture;
        scene.environment = env;
        room.dispose?.();
        return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
    }, [gl, scene]);
    useFrame(() => {
        const light = sim.M === "light";
        key.current.intensity = light ? 2.6 : 2.3;
        rim.current.intensity = light ? 0.5 : 0.9;
        scene.environmentIntensity = light ? 0.75 : 0.32;
        wall.current.opacity = (light ? 0.2 : 0.55) * sim.wallK;
    });
    return (<>
      <directionalLight ref={key} position={[-2.4, 3.6, 4.2]} intensity={2.3} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2.4} shadow-camera-right={2.4} shadow-camera-top={2.6} shadow-camera-bottom={-2.2} shadow-camera-near={0.5} shadow-camera-far={14} shadow-radius={7} shadow-bias={-0.0004} shadow-normalBias={0.01}/>
      <directionalLight ref={rim} color="#c7c9ff" position={[3.2, 1.4, -2.6]} intensity={0.9}/>
      <directionalLight color="#ffe9f2" position={[2.5, -1.5, 3]} intensity={0.35}/>
      <mesh position-z={-0.6} receiveShadow>
        <planeGeometry args={[30, 30]}/>
        <shadowMaterial ref={wall} opacity={0.55}/>
      </mesh>
    </>);
}
