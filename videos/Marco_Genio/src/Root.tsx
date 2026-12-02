import React from "react";
import { Composition } from "remotion";
import { MarcoGenio } from "./Scene";
import { DUR } from "./story";
export const Root: React.FC = () => (
  <Composition id="MarcoGenio" component={MarcoGenio} durationInFrames={DUR} fps={30} width={720} height={1280} />
);
