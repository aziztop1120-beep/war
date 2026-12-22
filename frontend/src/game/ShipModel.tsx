import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { SnapshotPlayer } from '../types/game';

interface ShipModelProps {
  player: SnapshotPlayer;
  isLocal: boolean;
}

export const ShipModel: React.FC<ShipModelProps> = ({ player, isLocal }) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(new THREE.Vector3(player.position.x, player.position.y, player.position.z));

  targetPos.current.set(player.position.x, player.position.y, player.position.z);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const lerpFactor = 1 - Math.exp(-16 * delta);
    groupRef.current.position.lerp(targetPos.current, lerpFactor);

    const euler = new THREE.Euler(player.rotation.pitch, player.rotation.yaw, player.rotation.roll, 'YXZ');
    const targetQuat = new THREE.Quaternion().setFromEuler(euler);
    groupRef.current.quaternion.slerp(targetQuat, lerpFactor);
  });

  if (!player.alive) return null;

  const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));

  return (
    <group
      ref={groupRef}
      position={[player.position.x, player.position.y, player.position.z]}
    >
      {/* Main Fuselage */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.85, 4.4, 6]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.25} />
      </mesh>

      {/* Cockpit Canopy */}
      <mesh position={[0, 0.42, -0.35]}>
        <boxGeometry args={[0.7, 0.45, 1.4]} />
        <meshStandardMaterial
          color={player.shipColor}
          emissive={player.shipColor}
          emissiveIntensity={0.45}
          metalness={0.8}
          roughness={0.1}
        />
      </mesh>

      {/* Delta Wings */}
      <mesh position={[0, -0.05, 0.4]}>
        <boxGeometry args={[4.8, 0.14, 1.7]} />
        <meshStandardMaterial color={player.shipColor} metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Vertical Tail Stabilizer */}
      <mesh position={[0, 0.65, 1.25]}>
        <boxGeometry args={[0.14, 0.9, 1.0]} />
        <meshStandardMaterial color={player.shipColor} metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Twin Laser Cannons */}
      <mesh position={[-2.1, -0.05, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 1.8, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[2.1, -0.05, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 1.8, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Engine Thrusters */}
      <mesh position={[-0.45, 0, 2.25]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.28, player.boost ? 1.8 : 0.9, 8]} />
        <meshBasicMaterial color={player.boost ? '#38bdf8' : '#f59e0b'} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.45, 0, 2.25]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.28, player.boost ? 1.8 : 0.9, 8]} />
        <meshBasicMaterial color={player.boost ? '#38bdf8' : '#f59e0b'} transparent opacity={0.85} />
      </mesh>

      {/* Spawn Protection Shield Bubble */}
      {player.spawnProtected && (
        <mesh>
          <sphereGeometry args={[3.2, 16, 16]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.3} />
        </mesh>
      )}

      {/* Enemy Nameplate + HP Bar */}
      {!isLocal && (
        <Html position={[0, 2.4, 0]} center distanceFactor={55}>
          <div className="pointer-events-none select-none text-center whitespace-nowrap">
            <div className="rounded bg-slate-950/80 px-2 py-0.5 text-[11px] font-bold text-white border border-slate-700/80">
              {player.name}
            </div>
            <div className="mx-auto mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full transition-all"
                style={{
                  width: `${hpPct}%`,
                  backgroundColor: hpPct > 40 ? '#22c55e' : '#f43f5e',
                }}
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
