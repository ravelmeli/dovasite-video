import React from 'react';
import { Composition } from 'remotion';
import { Video, schema } from './Video';
import { TOTAL } from './timeline';
import { FPS, H, W } from './theme';

export const Root: React.FC = () => (
  <Composition
    id="FacebookVsSite"
    component={Video}
    schema={schema}
    defaultProps={{ bgm: true }}
    durationInFrames={TOTAL}
    fps={FPS}
    width={W}
    height={H}
  />
);
