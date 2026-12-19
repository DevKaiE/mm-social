// Reel: the parts of a rider's offer score (§5.3 offerScoreBreakdown: salary capped, bike, reputation, seat rank, bonds D-494, ambitions §17.6, outgrown class D-406). Illustrative bars, no invented numbers.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, useIn, f } from '../components'

type T = [label: string, value: number]
const all: T[] = [['Salary', 0.55], ['Bike', 0.4], ['Team reputation', 0.3], ['Seat rank', 0.25], ['Team bond', 0.2], ['Brand bond', 0.15], ['Ambitions', -0.45], ['Outgrown class', -0.35]]
const Bar: React.FC<{ t: T; y: number; hot: boolean; delay: number }> = ({ t: [label, v], y, hot, delay }) => {
  const p = useIn(delay)
  const col = v > 0 ? C.good : C.bad
  return <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: 92, opacity: p * (hot ? 1 : 0.4), display: 'flex', alignItems: 'center' }}>
    <div style={{ width: 400, fontFamily: 'Barlow', fontWeight: 600, fontSize: 44, color: C.fg }}>{label}</div>
    <div style={{ position: 'relative', flex: 1, height: 44 }}>
      <div style={{ position: 'absolute', left: '50%', top: -10, bottom: -10, width: 3, background: C.mut }} />
      <div style={{ position: 'absolute', top: 0, height: 44, borderRadius: 8, background: col, width: `${Math.abs(v) * 50 * p}%`, left: v > 0 ? '50%' : `${50 - Math.abs(v) * 50 * p}%` }} />
    </div>
  </div>
}
const Card: React.FC<{ n: number; hot: string[]; total?: boolean }> = ({ n, hot, total }) => <>
  <div style={{ position: 'absolute', left: 70, right: 160, top: 600, fontFamily: 'BC', fontWeight: 800, fontSize: 52, color: C.mut, textTransform: 'uppercase' }}>Your offer</div>
  {all.slice(0, n).map((t, i) => <Bar key={t[0]} t={t} y={680 + i * 88} hot={hot.includes(t[0])} delay={hot.includes(t[0]) ? hot.indexOf(t[0]) * 6 : 0} />)}
  {total && <Refused />}
</>
const Refused = () => { const p = useIn(f(0.6)); return <div style={{ position: 'absolute', left: 70, right: 160, top: 600, textAlign: 'right', opacity: p, fontFamily: 'BC', fontWeight: 800, fontSize: 52, color: C.bad, textTransform: 'uppercase' }}>Offer refused</div> }

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Over ten parts" sub="What a rider weighs" /><Card n={1} hot={['Salary']} /></Scene>
  <Scene k="lean" until="b1"><Head text="Money tops out" color={C.warn} sub="Salary" /><Card n={1} hot={['Salary']} /></Scene>
  <Scene k="b1" until="b2"><Head text="Bike, name, seat" sub="The team" /><Card n={4} hot={['Bike', 'Team reputation', 'Seat rank']} /></Scene>
  <Scene k="b2" until="snap"><Head text="Loyalty pulls" color={C.good} sub="Team and brand bond" /><Card n={6} hot={['Team bond', 'Brand bond']} /></Scene>
  <Scene k="snap" until="b3"><Head text="Aim too low" color={C.bad} sub="His ambitions" /><Card n={7} hot={['Ambitions']} /></Scene>
  <Scene k="b3" until="pay"><Head text="Too good for you" color={C.bad} sub="Outgrown the class" /><Card n={8} hot={['Outgrown class']} /></Scene>
  <Scene k="pay" until="end"><Head text="See why" color={C.hot} sub="Every part, in the offer" /><Card n={8} hot={all.map(t => t[0])} total /></Scene>
  <Scene k="end"><EndCard line="Every offer is a negotiation." delay={f(0.3)} /></Scene>
  <Captions endKey="end" />
  <PcNotice />
</AbsoluteFill>
