import React from "react";
import { Composition } from "remotion";
import { LookTest } from "./Look";
import { Film, FRAMES, FPS } from "./film/Film";
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FRAMES} fps={FPS} width={1440} height={2560} />
    <Composition id="Look" component={LookTest} durationInFrames={1} fps={30} width={1440} height={2560} />
  </>
);
