import React, { useRef, useState } from 'react';
import { GameHUD } from '../game/GameHUD';
import { SpaceArenaCanvas, TouchControlState } from '../game/SpaceArenaCanvas';

export const GameArenaPage: React.FC = () => {
  const [pointerLocked, setPointerLocked] = useState(false);
  const touchControlsRef = useRef<TouchControlState>({
    forward: 0,
    strafe: 0,
    firing: false,
    boost: false,
  });

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#020617]">
      <SpaceArenaCanvas
        touchControlsRef={touchControlsRef}
        onPointerLockChange={setPointerLocked}
      />
      <GameHUD
        pointerLocked={pointerLocked}
        touchControlsRef={touchControlsRef}
      />
    </div>
  );
};
