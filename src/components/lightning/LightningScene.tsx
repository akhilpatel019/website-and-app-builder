import { Canvas } from "@react-three/fiber";
import { useState } from "react";

import { World } from "./World";

/** The 3D lightning scene. Browser only: load it with React.lazy behind <ClientOnly>. */
export default function LightningScene({
  playing,
  onStrike,
}: {
  playing: boolean;
  /** Called once each time a bolt hits the rod. */
  onStrike: () => void;
}) {
  const [ready, setReady] = useState(false);
  return (
    <div className="h-full w-full" data-scene-ready={ready ? "" : undefined}>
      <Canvas
        flat
        dpr={[1, 1.75]}
        camera={{ fov: 40, near: 0.1, far: 140, position: [0, 3, 10] }}
        onCreated={() => setReady(true)}
      >
        <World playing={playing} onStrike={onStrike} />
      </Canvas>
    </div>
  );
}
