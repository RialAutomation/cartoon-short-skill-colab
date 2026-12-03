import React from "react";
import { Composition } from "remotion";

import { Film, FRAMES, FPS } from "./film/Film";
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={1440} height={2560} />
  </>
);
