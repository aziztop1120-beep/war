import React from 'react';
import * as THREE from 'three';
import { SnapshotProjectile } from '../types/game';

interface LaserBeamsProps {
  projectiles: SnapshotProjectile[];
}

export const LaserBeams: React.FC<LaserBeamsProps> = ({ projectiles }) => {
  return (
    <group>
      {projectiles.map((proj) => {
        const vel = new THREE.Vector3(proj.velocity.x, proj.velocity.y, proj.velocity.z);
        const dir = vel.lengthSq() > 0 ? vel.normalize() : new THREE.Vector3(0, 0, -1);
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

        return (
          <mesh
            key={proj.id}
            position={[proj.position.x, proj.position.y, proj.position.z]}
            quaternion={quat}
          >
            <cylinderGeometry args={[0.14, 0.14, 3.4, 6]} />
            <meshBasicMaterial color={proj.color} />
          </mesh>
        );
      })}
    </group>
  );
};
