import React from 'react';
import { Composition } from 'remotion';
import current from './generated/current.json';
import type { VideoProps } from './types';
import { ProductVideo } from './Video';

const FPS = 30;

export const RemotionRoot: React.FC = () => (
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
);
