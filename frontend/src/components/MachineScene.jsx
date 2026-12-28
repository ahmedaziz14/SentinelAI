import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";


/* =========================================================
   1. ROTATING MOTOR SHAFT
========================================================= */

function MotorShaft() {

  const shaftRef = useRef(null);

  useFrame((state, delta) => {
    if (shaftRef.current) {
      shaftRef.current.rotation.x += delta * 2.5;
    }
  });

  return (
    <group ref={shaftRef} position={[1.42, 0, 0]}>

      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 0.95, 48]} />
        <meshStandardMaterial
          color="#a8b7c9"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0.52, 0, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.08, 48]} />
        <meshStandardMaterial
          color="#22d3ee"
          metalness={0.9}
          roughness={0.2}
          emissive="#0891b2"
          emissiveIntensity={0.6}
        />
      </mesh>

    </group>
  );
}


/* =========================================================
   2. MOTOR BODY
========================================================= */

function MotorBody() {

  return (
    <group>

      {/* Main cylindrical motor */}

      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.63, 0.63, 2.35, 64]} />

        <meshStandardMaterial
          color="#26394d"
          metalness={0.85}
          roughness={0.3}
        />
      </mesh>


      {/* Motor cooling rings */}

      {[-0.75, -0.48, -0.21, 0.06, 0.33, 0.60, 0.87].map(
        (position, index) => (

          <mesh
            key={index}
            position={[position, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >

            <cylinderGeometry
              args={[0.66, 0.66, 0.055, 64]}
            />

            <meshStandardMaterial
              color="#52677d"
              metalness={0.95}
              roughness={0.32}
            />

          </mesh>
        )
      )}


      {/* Left motor cover */}

      <mesh
        position={[-1.22, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >

        <cylinderGeometry args={[0.62, 0.62, 0.18, 64]} />

        <meshStandardMaterial
          color="#17283a"
          metalness={0.9}
          roughness={0.25}
        />

      </mesh>


      {/* Right motor cover */}

      <mesh
        position={[1.19, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >

        <cylinderGeometry args={[0.57, 0.57, 0.18, 64]} />

        <meshStandardMaterial
          color="#17283a"
          metalness={0.9}
          roughness={0.25}
        />

      </mesh>


      {/* Cyan details */}

      <mesh position={[-0.05, 0.635, 0]}>
        <boxGeometry args={[0.7, 0.035, 0.08]} />

        <meshStandardMaterial
          color="#22d3ee"
          emissive="#0891b2"
          emissiveIntensity={1.2}
        />
      </mesh>

    </group>
  );
}


/* =========================================================
   3. MOTOR BASE
========================================================= */

function MotorBase() {

  return (
    <group position={[0, -0.88, 0]}>

      {/* Bottom plate */}

      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[2.8, 0.16, 1.15]} />

        <meshStandardMaterial
          color="#34485c"
          metalness={0.85}
          roughness={0.3}
        />
      </mesh>


      {/* Support feet */}

      {[-0.85, 0.85].map((x, index) => (

        <mesh
          key={index}
          position={[x, 0.12, 0]}
        >

          <boxGeometry args={[0.55, 0.32, 0.85]} />

          <meshStandardMaterial
            color="#50657b"
            metalness={0.8}
            roughness={0.35}
          />

        </mesh>

      ))}

    </group>
  );
}


/* =========================================================
   4. COMPLETE INDUSTRIAL MACHINE
========================================================= */

function IndustrialMachine() {

  return (

    <Float
      speed={1.2}
      rotationIntensity={0.035}
      floatIntensity={0.12}
    >

      <group position={[-0.1, 0.15, 0]}>

        <MotorBody />

        <MotorBase />

        <MotorShaft />

      </group>

    </Float>

  );
}


/* =========================================================
   5. MAIN 3D SCENE
========================================================= */

export default function MachineScene() {

  return (

    <Canvas
      camera={{
        position: [3.8, 2.5, 4.8],
        fov: 42
      }}

      dpr={[1, 1.5]}

      gl={{
        antialias: true,
        alpha: true
      }}
    >

      {/* Lighting */}

      <ambientLight intensity={0.8} />

      <directionalLight
        position={[4, 5, 4]}
        intensity={2}
      />

      <pointLight
        position={[0, 1.5, 1]}
        intensity={12}
        color="#22d3ee"
        distance={8}
      />


      {/* Machine */}

      <IndustrialMachine />


      {/* Ground grid */}

      <gridHelper
        args={[12, 24, "#15546a", "#142638"]}
        position={[0, -1.12, 0]}
      />


      {/* Camera controls */}

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={3.5}
        maxDistance={8}
        minPolarAngle={0.5}
        maxPolarAngle={1.8}
        autoRotate={true}
        autoRotateSpeed={0.65}
        makeDefault
      />

    </Canvas>

  );
}