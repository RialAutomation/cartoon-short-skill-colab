import React from "react";
import { Composition } from "remotion";
import { LookTest } from "./Look";
export const Root: React.FC = () => (
  <>
    <Composition id="Look" component={LookTest} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
