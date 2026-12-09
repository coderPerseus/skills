import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, SANS, SERIF} from './theme';

const Dots = () => <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(31,30,29,0.07) 1.4px, transparent 1.4px)', backgroundSize: '38px 38px'}} />;
const Glow = () => <AbsoluteFill style={{background: 'radial-gradient(700px 520px at 72% 55%, rgba(217,119,87,0.16), transparent 70%)'}} />;
const Art: React.FC<{w: number; style: React.CSSProperties}> = ({w, style}) => (
  <div style={{position: 'absolute', width: w, height: w * 0.5628, borderRadius: 36, overflow: 'hidden', boxShadow: '0 40px 100px rgba(60,40,20,0.25)', outline: '8px solid #fff', ...style}}>
    <Img src={staticFile('img/dream.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);
const Kicker: React.FC<{size: number}> = ({size}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: SANS, fontSize: size, fontWeight: 700, color: C.clay}}>
    <span style={{width: 16, height: 16, borderRadius: 16, background: C.clay}} />
    Anthropic 新文章解读
  </div>
);
const Pill: React.FC<{size: number}> = ({size}) => (
  <div style={{display: 'flex'}}>
    <div style={{background: C.ink, color: '#fff', fontFamily: SANS, fontSize: size, fontWeight: 800, padding: '12px 32px', borderRadius: 20}}>智能体记忆 · 通俗讲解</div>
  </div>
);

export const Cover: React.FC = () => (
  <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
    <Dots />
    <Glow />
    <Art w={960} style={{right: 70, top: 270}} />
    <div style={{position: 'absolute', left: 96, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30}}>
      <Kicker size={38} />
      <div style={{fontFamily: SERIF, fontWeight: 900, lineHeight: 1.1, color: C.ink, fontSize: 150}}>让 AI<br />睡一觉</div>
      <div style={{fontFamily: SERIF, fontWeight: 900, color: C.clay, fontSize: 118, lineHeight: 1.1}}>记性更好了</div>
      <Pill size={50} />
    </div>
  </AbsoluteFill>
);

export const Cover43: React.FC = () => (
  <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
    <Dots />
    <Glow />
    <Art w={820} style={{right: 64, bottom: 64}} />
    <div style={{position: 'absolute', left: 80, top: 80, display: 'flex', flexDirection: 'column', gap: 22}}>
      <Kicker size={34} />
      <div style={{fontFamily: SERIF, fontWeight: 900, lineHeight: 1.1, color: C.ink, fontSize: 138}}>让 AI 睡一觉</div>
      <div style={{fontFamily: SERIF, fontWeight: 900, color: C.clay, fontSize: 118, lineHeight: 1.1}}>记性更好了</div>
      <Pill size={42} />
    </div>
  </AbsoluteFill>
);
