// Reel: a Supercross title lost in a heat race. World 2027 pack, AMA ruleset, seed 10, 450 in ama-sx.
// Data: data/sx-heat-seed10.json from the seed finder; every number is from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, Row, Scene, Tween, f, useIn } from '../components'
import season from '../data/sx-heat-seed10.json'

type Rider = { name: string; age: number; nat: string; team: string; colors: { primary: string; secondary: string } }
const R = season.riders as Record<string, Rider>
const P = season.points as Record<string, number[]>
const A = 'r34', B = 'r8' // Roczen, H. Lawrence
const gaps = P[A].map((v, i) => v - P[B][i])
const venue = (i: number) => season.venues[i].split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')

const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 860 }) => {
  const pts = (id: string) => P[id][round] + (toRound !== undefined ? (P[id][toRound] - P[id][round]) * t : 0)
  const a = pts(A), b = pts(B), aFirst = a >= b
  const row = (id: string, first: boolean, diff: number) =>
    <Row pos={first ? 1 : 2} name={R[id].name} sub={`${R[id].team} · ${R[id].nat}`} colors={R[id].colors} value={pts(id)} diff={diff} y={first ? top : top + 175} />
  return <>{row(A, aFirst, a - b)}{row(B, !aFirst, b - a)}</>
}

const Pips: React.FC<{ n: number; label: string; top: number; color?: string }> = ({ n, label, top, color = C.warn }) => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top, left: 80, display: 'flex', gap: 18, alignItems: 'center' }}>
    {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: 110, height: 24, borderRadius: 12, background: fr > 25 + i * 5 ? color : C.line }} />)}
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color, marginLeft: 12 }}>{label}</div>
  </div>
}

const Hook = () => <>
  <div style={{ position: 'absolute', top: 300, left: 70, fontFamily: 'BC', fontWeight: 800, color: C.hot, fontSize: 300, lineHeight: 0.85 }}>+<Count to={gaps[13]} dur={20} /></div>
  <div style={{ position: 'absolute', top: 560, left: 80, fontFamily: 'BC', fontWeight: 800, fontSize: 100, color: C.fg, textTransform: 'uppercase' }}>points clear</div>
  <Pips n={3} label="3 rounds left" top={700} />
  <Table round={13} top={860} />
</>

/** A Supercross night's sessions; the rider's night stops at `stop`. */
const NIGHT = ['Qualifying', 'Heat 1', 'LCQ', 'Main event']
const Night: React.FC<{ stop: number; top?: number }> = ({ stop, top = 720 }) => <>{NIGHT.map((s, i) => {
  const p = useIn(8 + i * 6)
  const done = i < stop, crash = i === stop, gone = i > stop
  return <div key={s} style={{ position: 'absolute', left: 70, right: 160, top: top + i * 150, height: 120, opacity: p, background: C.card, border: `2px solid ${crash ? C.bad : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 34px', justifyContent: 'space-between' }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: gone ? C.mut : C.fg, textDecoration: gone ? 'line-through' : 'none' }}>{s}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 52, color: done ? C.good : crash ? C.bad : C.mut, textTransform: 'uppercase' }}>{done ? 'Done' : crash ? 'Crash' : 'Did not start'}</div>
  </div>
})}</>

const Out = () => <>{[14, 15, 16].map((i, j) => {
  const p = useIn(10 + j * 8)
  return <div key={i} style={{ position: 'absolute', left: 70, right: 160, top: 760 + j * 170, height: 140, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 34px', justifyContent: 'space-between' }}>
    <div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 32, color: C.mut }}>Round {i + 1}</div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 52, color: C.fg }}>{venue(i)}</div></div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 56, color: C.bad, textTransform: 'uppercase' }}>Injured · 0 pts</div>
  </div>
})}</>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Hook /></Scene>
  <Scene k="lean" until="snap"><Head text="15 rounds in the lead" sub="AMA Supercross · 450" /><Tween from={0} to={13} dur={f(2.6)}>{(u) => <LineChart values={gaps} from={0} upTo={u} min={-30} max={60} zeroLabel="level on points" />}</Tween></Scene>
  <Scene k="snap" until="b1"><Head text="No main event" color={C.bad} sub={`Round 15 · ${venue(14)}`} /><Night stop={1} /></Scene>
  <Scene k="b1" until="b2"><Head text="Out for the rest" color={C.bad} sub="Wet track · crash in heat 1" /><Out /></Scene>
  <Scene k="b2" until="pay"><Head text="2nd, 2nd, 2nd" color={C.warn} sub="Hunter Lawrence · last 3 rounds" /><Tween dur={f(3.6)}>{(t) => <Table round={13} toRound={16} t={t} />}</Tween></Scene>
  <Scene k="pay" until="end"><Head text="Champion by 19" color={C.hot} sub={`Round 17 · ${venue(16)}`} /><Table round={16} /></Scene>
  <Scene k="end">
    <Head text="Nobody scripted it" sub="The whole season · gap in points" />
    <Tween from={0} to={16} dur={f(2)}>{(u) => <LineChart values={gaps} from={0} upTo={u} min={-30} max={60} top={640} zeroLabel="level on points" color={() => C.hot} />}</Tween>
    <EndCard line="The heats are real races." delay={f(2.4)} />
  </Scene>
  <Captions endKey="end" />
</AbsoluteFill>
