// Reel: can Jett Lawrence repeat his 22-0 summer? (world 2027 pack, AMA rules, seeds 1-100; best season = seed 15).
// data/perfect.json comes straight from the simulated seasons.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Row, Scene, f, useIn } from '../components'
import d from '../data/perfect.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const

/** The 22 motos of a summer, two per round. Tiles from `from` on appear one by one; earlier ones are already there. */
const Motos: React.FC<{ results: (number | null)[]; from?: number; step?: number; focus?: number }> = ({ results, from = 0, step = 3, focus }) => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 690, left: 74, width: 840, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14 }}>
    {results.map((p, i) => {
      const on = p !== null && (i < from || fr >= (i - from) * step), win = p === 1, hit = i === focus && on
      return <div key={i} style={{ height: 138, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 88,
        background: !on ? 'transparent' : win ? C.hot : 'rgba(255,154,160,.16)', border: `3px solid ${!on ? C.line : win ? C.hot : C.bad}`, color: win ? C.bg : C.bad,
        opacity: focus !== undefined && !hit ? 0.45 : 1, boxShadow: hit ? `0 0 50px ${C.bad}` : 'none' }}>{on ? p : ''}</div>
    })}
  </div>
}

/** One dot per simulated summer; the ones without a moto 1 win go out (53 beaten, 5 out injured). */
const Dots: React.FC = () => {
  const fr = useCurrentFrame()
  const out = Math.min(d.noFirstWin, Math.max(0, Math.round((fr - f(1.9)) * 1.6)))
  return <div style={{ position: 'absolute', top: 690, left: 74, width: 850 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(15, 1fr)', gap: 13 }}>
      {Array.from({ length: d.seasons }, (_, i) => <div key={i} style={{ height: 44, borderRadius: 22, background: i < out ? 'transparent' : C.hot, border: `3px solid ${i < out ? C.bad : C.hot}` }} />)}
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 24, marginTop: 40 }}><div style={{ ...BC, fontSize: 170, lineHeight: 0.9, color: C.bad }}>{out}</div><div style={{ ...BA, fontSize: 48, color: C.fg }}>didn't win moto 1</div></div>
  </div>
}

const Deegan: React.FC = () => {
  const p = useIn(f(0.3))
  return <div style={{ position: 'absolute', left: 74, right: 166, top: 1288 + (1 - p) * 30, opacity: p, ...BA, fontSize: 40, color: C.fg, textAlign: 'center' }}>Moto 19: Deegan 1st, Jett 2nd</div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="snap"><Head text="Jett went 22-0. Again?" sub="Real life · Outdoors 2023" /><Motos results={Array(22).fill(1)} from={6} step={3} /></Scene>
  <Scene k="snap" until="b1"><Head text="Over after one moto" color={C.bad} sub="100 simulated summers" /><Dots /></Scene>
  <Scene k="b1" until="b2"><Head text="His best summer" sub="Finish per moto" /><Motos results={d.motos.map((p, i) => (i < 3 ? p : null))} step={f(0.65)} /></Scene>
  <Scene k="b2" until="b3"><Head text="15 in a row" color={C.hot} sub="Hangtown to Unadilla" /><Motos results={d.motos.map((p, i) => (i < 18 ? p : null))} from={3} step={3} /></Scene>
  <Scene k="b3" until="pay"><Head text="Deegan ends it" color={C.bad} sub="Budds Creek · moto 1" /><Motos results={d.motos.map((p, i) => (i < 19 ? p : null))} from={18} step={6} focus={18} /><Deegan /></Scene>
  <Scene k="pay" until="end"><Head text="19 wins. Not perfect." sub="450 Pro Motocross · final" />{d.final.map((r, i) => <Row key={r.name} pos={i + 1} name={r.name} sub={r.team} colors={r.colors} value={r.pts} diff={i ? r.pts - d.final[0].pts : undefined} y={720 + i * 175} />)}</Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
