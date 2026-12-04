import React from 'react';
import { Composition } from 'remotion';
import current from './generated/current.json';
import type { VideoProps } from './types';
import { ProductVideo } from './Video';
import {
  ActionLibraryShowcase,
  CharacterRigBlueprint,
  CharacterVarietyShowcase,
  ClassicPosesShowcase,
  HandFingerShowcase,
} from './characters/RigShowcase';

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ProductVideo"
      component={ProductVideo as unknown as React.FC<Record<string, unknown>>}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={300}
      defaultProps={current as unknown as Record<string, unknown>}
      calculateMetadata={({ props }) => {
        const p = props as unknown as VideoProps;
        return { durationInFrames: Math.ceil((p.timeline.duration + 0.4) * FPS) };
      }}
    />
    <Composition
      id="CharacterRigBlueprint"
      component={CharacterRigBlueprint}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={150}
    />
    <Composition
      id="HandFingerShowcase"
      component={HandFingerShowcase}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={120}
    />
    <Composition
      id="ActionLibraryShowcase"
      component={ActionLibraryShowcase}
      width={1920}
      height={1760}
      fps={FPS}
      durationInFrames={150}
    />
    <Composition
      id="ClassicPosesShowcase"
      component={ClassicPosesShowcase}
      width={1920}
      height={1200}
      fps={FPS}
      durationInFrames={120}
    />
    <Composition
      id="CharacterVarietyShowcase"
      component={CharacterVarietyShowcase}
      width={1920}
      height={1360}
      fps={FPS}
      durationInFrames={150}
    />
  </>
);
