// Semua komposisi gaya ini. Video baru: tambah satu baris <Composition> di sini.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {K1Emu, K1_FRAMES} from './cartoon/K1Emu';
import {K2Bug, K2_FRAMES} from './cartoon/K2Bug';
import {K3Napoleon, K3_FRAMES} from './cartoon/K3Napoleon';

const Root = () => (
  <>
    <Composition id="K1" component={K1Emu} width={1080} height={1920} fps={30} durationInFrames={K1_FRAMES} />
    <Composition id="K2" component={K2Bug} width={1080} height={1920} fps={30} durationInFrames={K2_FRAMES} />
    <Composition id="K3" component={K3Napoleon} width={1080} height={1920} fps={30} durationInFrames={K3_FRAMES} />
  </>
);
registerRoot(Root);
