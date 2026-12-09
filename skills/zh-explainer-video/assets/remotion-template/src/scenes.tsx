/**
 * Scene components, one per `scene` id in script.json. Replace these examples with real scenes.
 *
 * Timing model: inside a scene, voice line i starts at frame useScene().lines[i].
 *  - useAt(i, delayFrames, durFrames)  → 0→1 spring that starts when line i is spoken
 *  - useSince(i)                       → frames since line i started (negative before)
 *  - <Cuts plan={[[lineIdx, <Shot/>], [lineIdx, <Shot/>, frameOffset]]}/> → crossfaded sub-shots
 * Inside a Cut, line indices stay the scene's indices (the context is shifted for you).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, SERIF, Cuts, Pic, Card, Center, Row, useAt, useEnter, Question, Foot, Count} from './theme';
import {Bot} from './parts';

// ---- pattern 1: full-bleed AI illustration with a big title over the empty side ----
const Hero: React.FC = () => {
  const t = useEnter(6, 20);
  return (
    <AbsoluteFill>
      <Pic src="img/hero.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.04, 1.12]} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(243,238,227,0.92) 0%, rgba(243,238,227,0.5) 32%, rgba(243,238,227,0) 55%)'}} />
      <div style={{position: 'absolute', left: 110, top: 320, fontFamily: SERIF, opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>
        <div style={{fontSize: 96, fontWeight: 700}}>一句话钩子</div>
        <div style={{fontSize: 130, fontWeight: 700, color: C.clay}}>关键词</div>
      </div>
    </AbsoluteFill>
  );
};

// ---- pattern 2: reveal items in sync with the voice ----
const Reveal: React.FC = () => {
  const items = ['第一点', '第二点', '第三点'];
  return (
    <Row gap={40}>
      {items.map((t, i) => {
        const e = useAt(i + 1, 0, 18); // item i appears when line i+1 is spoken
        return (
          <Card key={t} w={480} h={300} e={e} style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontSize: 52, fontWeight: 900}}>{t}</div>
          </Card>
        );
      })}
    </Row>
  );
};

// ---- pattern 3: data bar with count-up and a quiet source line ----
const Bars: React.FC = () => {
  const g = useAt(0, 0, 34);
  return (
    <Center>
      <div style={{display: 'flex', gap: 80, alignItems: 'flex-end', height: 600}}>
        {[['之前', 0.31, '#D9CFBD'], ['之后', 0.61, C.clay]].map(([n, v, col]) => (
          <div key={n as string} style={{textAlign: 'center', fontFamily: SANS}}>
            <div style={{fontSize: 60, fontWeight: 900}}><Count to={v as number} p={g} dec={2} /></div>
            <div style={{width: 220, height: (v as number) * 800 * g, background: col as string, borderRadius: 14}} />
            <div style={{fontSize: 34, fontWeight: 800, marginTop: 12}}>{n as string}</div>
          </div>
        ))}
      </div>
      <Foot>数据：原文 Figure X</Foot>
    </Center>
  );
};

const Intro: React.FC = () => (
  <Cuts
    plan={[
      [0, <Hero key="a" />],
      [1, <Question key="q" q="先问你一个问题？" sub="小副标题" subAt={2} />],
      [3, <Bars key="b" />],
    ]}
  />
);

const Outro: React.FC = () => {
  const a = useEnter(0, 20);
  const b = useAt(1, 0, 20);
  return (
    <Center>
      <div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: a}}>
        <Bot size={150} />
        <div style={{fontFamily: SERIF, fontSize: 110, fontWeight: 700}}>感谢观看</div>
      </div>
      <div style={{position: 'absolute', top: 700, fontFamily: SERIF, fontSize: 72, fontWeight: 700, color: C.clay, opacity: b}}>我们下期再见</div>
    </Center>
  );
};

export const SCENES: Record<string, React.FC> = {
  intro: Intro,
  points: Reveal,
  outro: Outro,
};
