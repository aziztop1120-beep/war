import React, { useMemo } from 'react';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

interface StarfieldProps {
  highQuality: boolean;
}

export const Starfield: React.FC<StarfieldProps> = ({ highQuality }) => {
  const asteroids = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; scale: number; rot: [number, number, number] }> = [];
    for (let i = 0; i < (highQuality ? 40 : 20); i++) {
      const angle = (i / 40) * Math.PI * 2 + i * 0.7;
      const radius = 45 + (i % 7) * 14;
      items.push({
        pos: [
          Math.cos(angle) * radius,
          ((i * 19) % 70) - 35,
          Math.sin(angle) * radius,
        ],
        scale: 1.4 + (i % 4) * 0.9,
        rot: [i * 0.4, i * 0.8, i * 0.2],
      });
    }
    return items;
  }, [highQuality]);

  return (
    <group>
      <color attach="background" args={['#020617']} />
      <fog attach="fog" args={['#020617', 120, 320]} />

      <ambientLight intensity={0.55} />
      <directionalLight position={[80, 120, 60]} intensity={1.3} color="#e0f2fe" />
      <pointLight position={[-90, -40, -80]} intensity={1.1} color="#a855f7" distance={260} />

      <Stars
        radius={180}
        depth={90}
        count={highQuality ? 3200 : 1400}
        factor={5}
        saturation={0.6}
        fade
        speed={0.4}
      />

      {/* Distant glowing nebula planets */}
      <mesh position={[-150, 55, -160]}>
        <sphereGeometry args={[28, 24, 24]} />
        <meshBasicMaterial color="#1e1b4b" transparent opacity={0.55} />
      </mesh>
      <mesh position={[160, -45, 130]}>
        <sphereGeometry args={[20, 24, 24]} />
        <meshBasicMaterial color="#083344" transparent opacity={0.5} />
      </mesh>

      {/* Floating space rocks for spatial depth */}
      {asteroids.map((ast, idx) => (
        <mesh key={idx} position={ast.pos} rotation={ast.rot} scale={ast.scale}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#334155" roughness={0.9} metalness={0.15} />
        </mesh>
      ))}

      {/* Arena perimeter boundary */}
      <mesh>
        <sphereGeometry args={[144, 32, 24]} />
        <meshBasicMaterial
          color="#0ea5e9"
          wireframe
          transparent
          opacity={0.07}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};
