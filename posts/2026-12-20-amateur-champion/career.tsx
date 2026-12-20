// Reel: an amateur who never won a title becomes a pro champion. World 2027 pack, AMA ruleset, seed 3 (6 seasons of sim). All numbers from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Scene, useIn, f } from '../components'
import d from '../data/career.json'

const Step: React.FC<{ i: number; y: number; top: number }> = ({ i, y, top }) => {
  const p = useIn(i * 6), s = d.steps.find((x) => x.y === y)!
  const col = s.pos === 1 ? C.good : s.pos <= 3 ? C.hot : C.fg
  return <div style={{ position: 'absolute', top, left: 70, right: 160, height: 150, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px' }}>
    <div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: C.fg }}>{s.cls}</div>
      <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 34, color: C.mut }}>{s.y} · age {s.age}</div></div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 84, color: col }}>{s.pos === 1 ? 'Champion' : `P${s.pos}`}</div>
  </div>
}
const Big: React.FC<{ text: React.ReactNode; label: string; top: number; color?: string }> = ({ text, label, top, color = C.fg }) => {
  const p = useIn(4)
  return <div style={{ position: 'absolute', top, left: 80, opacity: p, display: 'flex', alignItems: 'baseline', gap: 28 }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 230, lineHeight: 0.85, color }}>{text}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 54, color: C.fg, maxWidth: 480 }}>{label}</div>
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Never won" sub="An amateur title · Marco Kruger" /><Step i={0} y={2028} top={700} /><Step i={1} y={2032} top={880} /></Scene>
  <Scene k="lean" until="snap"><Head text="Age twelve" sub="Amateur nationals" /><Step i={0} y={2027} top={700} /></Scene>
  <Scene k="snap" until="b1"><Head text="Still climbing" color={C.hot} sub="Supermini · Schoolboy" /><Step i={0} y={2028} top={700} /><Step i={1} y={2031} top={880} /></Scene>
  <Scene k="b1" until="b2"><Head text="Pro at seventeen" color={C.good} sub="250 Pro Motocross" /><Big text={<>+<Count to={d.mx.pts - d.mx.second} dur={24} /></>} label="points to second" top={720} color={C.good} /></Scene>
  <Scene k="b2" until="close"><Head text="Supercross: close" color={C.warn} sub="Same year" /><Big text={d.sx.lead - d.sx.pts} label="points short" top={720} color={C.warn} /></Scene>
  <Scene k="close" until="end"><Head text="Still twelve" sub="The next champion" /><Step i={0} y={2027} top={700} /></Scene>
  <Scene k="end"><Head text="Find him early" sub="Free demo" /><EndCard line="Who's your next champion?" delay={f(1.4)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
