// Reel: a chain of silly-season moves around PMG Suzuki. World 2027 pack, AMA ruleset, seed 5. All moves from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, useIn, f } from '../components'

const Card: React.FC<{ i: number; top: number; label: string; value: string; color?: string; sub?: string }> = ({ i, top, label, value, color = C.fg, sub }) => {
  const p = useIn(i * 6)
  return <div style={{ position: 'absolute', top, left: 70, right: 160, height: 160, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px' }}>
    <div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 48, color: C.fg }}>{label}</div>
      {sub && <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 32, color: C.mut }}>{sub}</div>}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 80, color }}>{value}</div>
  </div>
}
export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Two in, one out" sub="PMG Suzuki" /><Card i={0} top={700} label="Signed" value="2" color={C.good} /><Card i={1} top={900} label="Left" value="1" color={C.bad} /></Scene>
  <Scene k="lean" until="snap"><Head text="Two stars sign" color={C.good} sub="PMG Suzuki" /><Card i={0} top={700} label="Chase Sexton" sub="From Quad Lock Honda" value="In" color={C.good} /><Card i={1} top={900} label="Sacha Coenen" sub="From KTM · 250" value="In" color={C.good} /></Scene>
  <Scene k="snap" until="b1"><Head text="Then one leaves" color={C.hot} sub="PMG Suzuki" /><Card i={0} top={700} label="Cullin Park" sub="To Yamaha Star · 250" value="Out" color={C.bad} /></Scene>
  <Scene k="b1" until="b2"><Head text="Yamaha Star reacts" sub="Cooper leaves for Kawasaki" /><Card i={0} top={700} label="Justin Cooper" sub="To Kawasaki · 450" value="Out" color={C.bad} /><Card i={1} top={900} label="Cole Davies" sub="250 champion, to 450" value="Up" color={C.good} /></Scene>
  <Scene k="b2" until="close"><Head text="Kawasaki loses one" sub="Six teams moved" /><Card i={0} top={700} label="Garrett Marchbanks" sub="To Beta Racing" value="Out" color={C.bad} /><Card i={1} top={900} label="Justin Cooper" sub="From Yamaha Star" value="In" color={C.good} /></Scene>
  <Scene k="close" until="end"><Head text="One seat pulls another" sub="Silly season" /><Card i={0} top={700} label="Teams touched" value="6" color={C.hot} /><Card i={1} top={900} label="Riders moved" value="6" color={C.hot} /></Scene>
  <Scene k="end"><Head text="Run your own market" sub="Free demo" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
