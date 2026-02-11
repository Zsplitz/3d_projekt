"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useFBX, useAnimations, Stars } from "@react-three/drei";
import { useRef, useEffect, useState } from "react";
import * as THREE from "three";

/* ===============================
   MAIN PAGE
================================ */
export default function Home() {
  return (
    <div style={{ height: "100vh" }}>
      <Canvas camera={{ fov: 50 }}>
        <color attach="background" args={["#000"]} />
        <Stars radius={200} depth={50} count={5000} factor={4} fade />

        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />

        <MoonSurface />
        <Astronaut />
      </Canvas>
    </div>
  );
}

/* ===============================
   KEYBOARD INPUT
================================ */
function useKeyboard() {
  const [keys, setKeys] = useState({ w: false, a: false, s: false, d: false });

  useEffect(() => {
    const down = (e: KeyboardEvent) =>
      setKeys((k) => ({ ...k, [e.key.toLowerCase()]: true }));
    const up = (e: KeyboardEvent) =>
      setKeys((k) => ({ ...k, [e.key.toLowerCase()]: false }));

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  return keys;
}

/* ===============================
   ASTRONAUT (FBX WITH WALK)
================================ */
function Astronaut() {
  const character = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  const keys = useKeyboard();

  const fbx = useFBX("/models/Alien.fbx");
  const { actions } = useAnimations(fbx.animations, model);

  useEffect(() => {
    if (!actions) return;
    const action = Object.values(actions)[0];
    action.play();
    action.paused = true;
    action.setEffectiveWeight(1);
  }, [actions]);

  useFrame(({ camera }, delta) => {
    if (!character.current || !actions) return;

    const speed = 3 * delta;
    const turnSpeed = 2 * delta;
    let moving = false;

    // Rotate character root
    if (keys.a) character.current.rotation.y += turnSpeed;
    if (keys.d) character.current.rotation.y -= turnSpeed;

    // Move root (NOT animation)
    if (keys.w) {
      character.current.translateZ(-speed);
      moving = true;
    }
    if (keys.s) {
      character.current.translateZ(speed);
      moving = true;
    }

    // Play / pause animation ONLY
    const action = Object.values(actions)[0];
    action.paused = !moving;

    /* ===== LOCKED THIRD-PERSON CAMERA ===== */
    const target = character.current.position.clone();
    target.y += 2;

    const offset = new THREE.Vector3(0, 3, 8);
    offset.applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      character.current.rotation.y
    );

    camera.position.lerp(target.clone().add(offset), 0.12);
    camera.lookAt(target);
  });

  return (
    <group ref={character}>
      {/* MODEL plays animation, PARENT handles movement */}
      <group ref={model}>
        <primitive object={fbx} scale={0.02} />
      </group>
    </group>
  );
}


/* ===============================
   MOON
================================ */
function MoonSurface() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#555" roughness={1} />
    </mesh>
  );
}
