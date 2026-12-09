import React from 'react';
import {Composition} from 'remotion';
import {Main, TOTAL_SEC} from './Main';
import {Cover, Cover43, Cover34} from './Cover';
import {FPS} from './theme';
export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={Math.ceil(TOTAL_SEC * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Cover43" component={Cover43} durationInFrames={1} fps={30} width={1440} height={1080} />
    <Composition id="Cover34" component={Cover34} durationInFrames={1} fps={30} width={1080} height={1440} />
  </>
);
