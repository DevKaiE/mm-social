// Reel: both Coenen brothers win Anaheim 1. World 2027 pack, AMA ruleset. 100 seeds of round 1; seed 96 shown. All numbers from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Scene, useIn, f } from '../components'
import d from '../data/coenen.json'

const Podium: React.FC<{ rows: string[][]; top?: number; label: string }> = ({ rows, top = 700, label }) => <>
  <div style={{ position: 'absolute', top: top - 70, left: 80, fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</div>
  {rows.map((r, i) => <div key={r[0]} style={{ position: 'absolute', left: 70, right: 160, top: top + i * 175, height: 150, background: C.card, border: `2px solid ${i === 0 ? C.hot : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px' }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 70, color: i === 0 ? C.hot : C.mut, width: 60 }}>{i + 1}</div>
    <div style={{ width: 22, height: 96, borderRadius: 8, background: `linear-gradient(${r[3]} 50%, ${r[4]} 50%)`, border: `2px solid ${C.line}` }} />
    <div style={{ flex: 1 }}><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: C.fg }}>{r[0]}</div><div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 32, color: C.mut }}>{r[2]} · {r[1]}</div></div>
  </div>)}
</>
const Big: React.FC<{ n: number; label: string; top: number; color?: string }> = ({ n, label, top, color = C.fg }) => {
  const p = useIn(6)
  return <div style={{ position: 'absolute', top, left: 80, opacity: p, display: 'flex', alignItems: 'baseline', gap: 28 }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 230, lineHeight: 0.85, color }}><Count to={n} dur={22} /></div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 54, color: C.fg, maxWidth: 520 }}>{label}</div>
  </div>
}
const Split: React.FC = () => <>
  <Big n={d.sachaWins} label="Sacha wins the 250" top={700} />
  <Big n={d.lucasWins} label="Lucas wins the 450" top={1000} />
</>
const Tally: React.FC<{ both?: boolean }> = ({ both }) => <>
  <div style={{ position: 'absolute', top: 660, left: 80, width: 800, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
    {Array.from({ length: d.sims }, (_, i) => <div key={i} style={{ width: 68, height: 60, borderRadius: 12, background: both && i === 95 ? C.hot : C.line, boxShadow: both && i === 95 ? `0 0 30px ${C.hot}` : 'none' }} />)}
  </div>
  <div style={{ position: 'absolute', top: 590, left: 80, fontFamily: 'Barlow', fontWeight: 600, fontSize: 38, color: C.mut }}>100 simulated Anaheim 1 nights</div>
</>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="100 simulations" sub="Anaheim 1 · world 2027 pack" /><Tally /></Scene>
  <Scene k="lean" until="snap"><Head text="Wins in 100 runs" sub="Anaheim 1 main events" /><Split /></Scene>
  <Scene k="snap" until="b1"><Head text="Same night: once" color={C.hot} sub="Seed 96" /><Tally both /></Scene>
  <Scene k="b1" until="b2"><Head text="Sacha, 250" color={C.hot} sub="Heat 2 win · main win" /><Podium rows={d.main250} label="250 main event" /></Scene>
  <Scene k="b2" until="pay"><Head text="Lucas, 450" color={C.hot} sub="Heat 1 win · main win" /><Podium rows={d.main450} label="450 main event" /></Scene>
  <Scene k="pay" until="end"><Head text="1 in 100" color={C.hot} sub="Both Coenens win Anaheim 1" /><Tally both /></Scene>
  <Scene k="end"><Head text="Could it happen?" sub="Tell me below" /><EndCard line="Could both Coenens win Anaheim 1?" delay={f(1.6)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
