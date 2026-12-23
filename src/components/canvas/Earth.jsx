import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, useProgress } from "@react-three/drei";

const Earth = () => {
  const earth = useGLTF("./planet/scene.gltf");

  return <primitive object={earth.scene} scale={2.5} position-y={0} rotation-y={0} />;
};

const EarthProgress = () => {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <p className="pointer-events-none absolute left-1/2 top-1/2 mt-10 text-[14px] font-semibold text-[#f1f1f1]">
      {progress.toFixed(2)}%
    </p>
  );
};

const EarthCanvas = () => {
  return (
    <>
      <Canvas
        shadows
        frameloop="demand"
        gl={{ preserveDrawingBuffer: true }}
        camera={{
          fov: 45,
          near: 0.1,
          far: 200,
          position: [-4, 3, 6],
        }}
      >
        <Suspense fallback={null}>
          <OrbitControls
            autoRotate
            enableZoom={false}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 2}
          />
          <Earth />
        </Suspense>
      </Canvas>
      <EarthProgress />
    </>
  );
};

export default EarthCanvas;
