import React, { useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExplosionEvent } from '../types/game';

interface ActiveExplosion extends ExplosionEvent {
  progress: number;
}

interface ExplosionsProps {
  incoming: ExplosionEvent[];
}

export const Explosions: React.FC<ExplosionsProps> = ({ incoming }) => {
  const [items, setItems] = useState<ActiveExplosion[]>([]);

  useEffect(() => {
    if (!incoming || incoming.length === 0) return;
    setItems((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const added = incoming
        .filter((e) => !existingIds.has(e.id))
        .map((e) => ({ ...e, progress: 0 }));
      return [...prev, ...added].slice(-24);
    });
  }, [incoming]);

  useFrame((_, delta) => {
    setItems((prev) =>
      prev
        .map((ex) => ({ ...ex, progress: ex.progress + delta * 2.4 }))
        .filter((ex) => ex.progress < 1)
    );
  });

  return (
    <group>
      {items.map((ex) => {
        const scale = (0.6 + ex.progress * 3.2) * ex.size;
        const opacity = Math.max(0, 1 - ex.progress);
        return (
          <group key={ex.id} position={[ex.position.x, ex.position.y, ex.position.z]}>
            <mesh scale={scale}>
              <sphereGeometry args={[1, 12, 12]} />
              <meshBasicMaterial color={ex.color} transparent opacity={opacity * 0.75} />
            </mesh>
            <mesh scale={scale * 1.35} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.7, 1, 16]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={opacity * 0.6} side={2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
