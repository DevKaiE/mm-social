// Reel: gate pick in moto 2 follows the moto 1 result. World 2027 pack, AMA ruleset, seed 2, Washougal 450 (round 25). Numbers from the sim.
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
const L = 'Lucas Coenen'
export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Crash, then last gate" sub="Moto 2 gate pick = moto 1 result" /><Card i={0} top={700} label="Moto 1" sub="Crash" value="DNF" color={C.bad} /><Card i={1} top={900} label="Moto 2 gate" sub="Picked in moto 1 order" value="Last" color={C.warn} /></Scene>
  <Scene k="lean" until="snap"><Head text="Washougal · 450" sub={L} /><Card i={0} top={700} label="Moto 1 start" sub="Gate pick 1" value="P1" color={C.good} /><Card i={1} top={900} label="Moto 1 finish" sub="Crashed" value="P30" color={C.bad} /></Scene>
  <Scene k="snap" until="b1"><Head text="Gate 30. He won it." color={C.hot} sub="Moto 2" /><Card i={0} top={700} label="Moto 2 gate" value="30" color={C.warn} /><Card i={1} top={900} label="Moto 2 finish" value="P1" color={C.good} /></Scene>
  <Scene k="b1" until="b2"><Head text="The gate is a small bonus" sub="Starts and engine count more" /><Card i={0} top={700} label="Starts rating" value="×0.6" /><Card i={1} top={900} label="Engine" value="×0.3" /><Card i={2} top={1100} label="Gate bonus" value="max 8" color={C.warn} /></Scene>
  <Scene k="b2" until="b3"><Head text="Gate 30, first corner 12th" color={C.hot} sub={L} /><Card i={0} top={700} label="Gate" value="30" color={C.warn} /><Card i={1} top={900} label="First corner" value="P12" /><Card i={2} top={1100} label="Finish" value="P1" color={C.good} /></Scene>
  <Scene k="b3" until="close"><Head text="Best gates, P2 and P3" sub="Moto 2" /><Card i={0} top={700} label="Hunter Lawrence" sub="Gate 2" value="P2" /><Card i={1} top={900} label="Jett Lawrence" sub="Gate 1" value="P3" /></Scene>
  <Scene k="close" until="end"><Head text="Crash costs the gate" sub="Not the race" /><Card i={0} top={700} label="Gate" value="Lost" color={C.warn} /><Card i={1} top={900} label="Race" value="Open" color={C.good} /></Scene>
  <Scene k="end"><Head text="Run your own gate" sub="Free demo" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
