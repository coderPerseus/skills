import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, DISPLAY, RAD, Mark} from './theme';

/* hz cover: exactly three layers — issue line, one big bubble title (<=2 lines, <=8 chars each), small bubble + hz signature.
   3:4 (1080x1440) is the master; 4:3 (1200x900) and 16:9 (1920x1080) keep the title in the centre. */
const ISSUE = 'Tailscale · Mac + iPhone 实测';
const L1 = '多台电脑多个 AI';
const L2 = '一张网全串起来';

const Layout: React.FC<{title: number; issue: number; mark: number; gap: number; pad: string}> = ({title, issue, mark, gap, pad}) => (
  <AbsoluteFill style={{background: C.bg, alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap}}>
      <div style={{fontFamily: SANS, fontSize: issue, fontWeight: 500, color: C.sub}}>{ISSUE}</div>
      <div
        style={{
          background: C.claySoft,
          borderRadius: RAD.bubble,
          padding: pad,
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: title,
          lineHeight: 1.25,
          color: C.ink,
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {L1}
        <br />
        {L2}
      </div>
    </div>
    <div style={{position: 'absolute', bottom: mark * 1.6, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <Mark size={mark} word />
    </div>
  </AbsoluteFill>
);

export const Cover34: React.FC = () => <Layout title={108} issue={44} mark={52} gap={56} pad="60px 64px" />;
export const Cover43: React.FC = () => <Layout title={120} issue={36} mark={42} gap={40} pad="48px 64px" />;
export const Cover: React.FC = () => <Layout title={136} issue={40} mark={44} gap={44} pad="52px 72px" />;
