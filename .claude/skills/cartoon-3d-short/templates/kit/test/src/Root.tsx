import React from "react";
import { Composition } from "remotion";
import { KitTest } from "./Kit";
import { CornerTest } from "./Corner";
import { StationTest } from "./Station";
import { StoreTest } from "./Store";
import { HouseTest } from "./House";
import { BankTest } from "./Bank";
import { TrainTest } from "./Train";
import { KidsTest } from "./Kids";
export const Root: React.FC = () => (
  <>
    <Composition id="Kit" component={KitTest} durationInFrames={90} fps={30} width={720} height={1280} />
    <Composition id="Corner" component={CornerTest} durationInFrames={1} fps={30} width={720} height={1280} />
    <Composition id="Station" component={StationTest} durationInFrames={1} fps={30} width={720} height={1280} />
    <Composition id="Store" component={StoreTest} durationInFrames={1} fps={30} width={720} height={1280} />
    <Composition id="House" component={HouseTest} durationInFrames={1} fps={30} width={720} height={1280} />
    <Composition id="Bank" component={BankTest} durationInFrames={1} fps={30} width={720} height={1280} />
    <Composition id="Kids" component={KidsTest} durationInFrames={1} fps={30} width={720} height={1280} />
    <Composition id="Train" component={TrainTest} durationInFrames={1} fps={30} width={720} height={1280} />
  </>
);
