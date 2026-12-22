import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '../services/audio';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';
import { Explosions } from './Explosions';
import { LaserBeams } from './LaserBeams';
import { ShipModel } from './ShipModel';
import { Starfield } from './Starfield';

export interface TouchControlState {
  forward: number;
  strafe: number;
  firing: boolean;
  boost: boolean;
}

interface ArenaSceneProps {
  touchControlsRef: React.MutableRefObject<TouchControlState>;
  onPointerLockChange: (locked: boolean) => void;
}

const ArenaScene: React.FC<ArenaSceneProps> = ({
  touchControlsRef,
  onPointerLockChange,
}) => {
  const { camera, gl } = useThree();
  const { gameSnapshot, playerId, settings } = useGameStore();

  const keysRef = useRef<Set<string>>(new Set());
  const aimRef = useRef({ yaw: 0, pitch: 0 });
  const mouseDownRef = useRef(false);
  const lastSentRef = useRef(0);
  const lastLaserSoundRef = useRef(0);
  const camPosRef = useRef(new THREE.Vector3(0, 10, 24));
  const camLookRef = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) mouseDownRef.current = true;
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) mouseDownRef.current = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === gl.domElement) {
        const sens = 0.0022 * settings.mouseSensitivity;
        aimRef.current.yaw -= e.movementX * sens;
        const yDir = settings.invertY ? 1 : -1;
        aimRef.current.pitch = Math.max(
          -1.25,
          Math.min(1.25, aimRef.current.pitch + e.movementY * sens * yDir)
        );
      }
    };
    const onLockChange = () => {
      onPointerLockChange(document.pointerLockElement === gl.domElement);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, [gl.domElement, settings.mouseSensitivity, settings.invertY, onPointerLockChange]);

  useFrame((_, delta) => {
    const keys = keysRef.current;
    const touch = touchControlsRef.current;

    // Arrow key aiming fallback (great for laptops without mouse)
    const turnSpeed = 1.9 * delta;
    if (keys.has('ArrowLeft')) aimRef.current.yaw += turnSpeed;
    if (keys.has('ArrowRight')) aimRef.current.yaw -= turnSpeed;
    if (keys.has('ArrowUp')) aimRef.current.pitch = Math.min(1.25, aimRef.current.pitch + turnSpeed * 0.75);
    if (keys.has('ArrowDown')) aimRef.current.pitch = Math.max(-1.25, aimRef.current.pitch - turnSpeed * 0.75);

    const forward =
      (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) || touch.forward;
    const strafe =
      (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) || touch.strafe;
    const vertical =
      (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0);
    const boost = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.boost;
    const firing = keys.has('Space') || mouseDownRef.current || touch.firing;

    const now = performance.now();
    if (now - lastSentRef.current >= 33) {
      lastSentRef.current = now;
      socketService.sendInput({
        forward: Math.max(-1, Math.min(1, forward)),
        strafe: Math.max(-1, Math.min(1, strafe)),
        vertical,
        yaw: aimRef.current.yaw,
        pitch: aimRef.current.pitch,
        boost,
        firing,
      });
    }

    // Play local laser sound on fire cooldown
    const localPlayer = gameSnapshot?.players.find((p) => p.id === playerId);
    if (firing && localPlayer?.alive && now - lastLaserSoundRef.current >= 175) {
      lastLaserSoundRef.current = now;
      audioEngine.playLaser();
    }

    // Smooth third-person chase camera
    if (localPlayer && localPlayer.alive) {
      const { yaw, pitch } = aimRef.current;
      const cosP = Math.cos(pitch);
      const fwdX = -Math.sin(yaw) * cosP;
      const fwdY = Math.sin(pitch);
      const fwdZ = -Math.cos(yaw) * cosP;

      const desiredCamPos = new THREE.Vector3(
        localPlayer.position.x - fwdX * 13.5,
        localPlayer.position.y - fwdY * 13.5 + 3.8,
        localPlayer.position.z - fwdZ * 13.5
      );
      const desiredLookAt = new THREE.Vector3(
        localPlayer.position.x + fwdX * 22,
        localPlayer.position.y + fwdY * 22 + 0.6,
        localPlayer.position.z + fwdZ * 22
      );

      const camLerp = 1 - Math.exp(-10 * delta);
      camPosRef.current.lerp(desiredCamPos, camLerp);
      camLookRef.current.lerp(desiredLookAt, camLerp);

      camera.position.copy(camPosRef.current);
      camera.lookAt(camLookRef.current);
    } else {
      // Orbit camera slightly while waiting to respawn
      const t = now * 0.0003;
      camera.position.set(Math.cos(t) * 65, 25, Math.sin(t) * 65);
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <Starfield highQuality={settings.graphicsQuality === 'high'} />
      {gameSnapshot?.players.map((p) => (
        <ShipModel key={p.id} player={p} isLocal={p.id === playerId} />
      ))}
      <LaserBeams projectiles={gameSnapshot?.projectiles || []} />
      <Explosions incoming={gameSnapshot?.explosions || []} />
    </>
  );
};

interface SpaceArenaCanvasProps {
  touchControlsRef: React.MutableRefObject<TouchControlState>;
  onPointerLockChange: (locked: boolean) => void;
}

export const SpaceArenaCanvas: React.FC<SpaceArenaCanvasProps> = ({
  touchControlsRef,
  onPointerLockChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const requestLock = () => {
    const canvas = containerRef.current?.querySelector('canvas');
    if (canvas && document.pointerLockElement !== canvas) {
      try {
        canvas.requestPointerLock();
      } catch {
        // ignore on touch devices
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={requestLock}
      className="h-full w-full cursor-crosshair select-none"
    >
      <Canvas
        camera={{ fov: 68, near: 0.5, far: 500, position: [0, 10, 25] }}
        dpr={[1, 2]}
      >
        <ArenaScene
          touchControlsRef={touchControlsRef}
          onPointerLockChange={onPointerLockChange}
        />
      </Canvas>
    </div>
  );
};
