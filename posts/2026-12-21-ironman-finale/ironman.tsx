// Reel: AMA 250 Motocross finale at Ironman (world 2027 pack, AMA seed 13). All numbers from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, PcNotice, Row, Scene, Tween, f } from '../components'
import season from '../data/ironman-seed13.json'

type Rider = { name: string; age: number; nat: string; team: string; colors: { primary: string; secondary: string } }
const R = season.riders as Record<string, Rider>
const P = season.points as Record<string, number[]>
const A = 'r9', B = 'r15' // Coenen, Davies
const venue = (i: number) => season.venues[i].split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const gaps = P[A].map((v, i) => v - P[B][i])

const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 820 }) => {
  const pts = (id: string) => P[id][round] + (toRound !== undefined ? (P[id][toRound] - P[id][round]) * t : 0)
  const a = pts(A), b = pts(B), aFirst = a >= b
  const row = (id: string, first: boolean, diff: number) =>
    <Row pos={first ? 1 : 2} name={R[id].name} sub={`${R[id].team} · ${R[id].nat} · ${R[id].age}`} colors={R[id].colors} value={pts(id)} diff={diff} y={first ? top : top + 175} />
  return <>{row(A, aFirst, a - b)}{row(B, !aFirst, b - a)}</>
}
const Big: React.FC<{ text: React.ReactNode; label: string; top: number; color?: string }> = ({ text, label, top, color = C.fg }) =>
  <div style={{ position: 'absolute', top, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 260, lineHeight: 0.85, color }}>{text}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 54, color: C.fg, maxWidth: 480 }}>{label}</div>
  </div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="23 points clear" sub="AMA 250 Motocross · one round left" /><Table round={9} top={760} /></Scene>
  <Scene k="lean" until="snap"><Head text="Moto 1: crash" color={C.bad} sub="Coenen · lap 17 of 21" /><Big text="0" label="points for Coenen" top={760} color={C.bad} /><Big text="25" label="points for Davies" top={1080} /></Scene>
  <Scene k="snap" until="b1"><Head text="Starts from 28th" color={C.warn} sub="Last in moto 1 = last gate pick" /><Big text="P28" label="on the gate, moto 2" top={760} color={C.warn} /></Scene>
  <Scene k="b1" until="b2"><Head text="Davies is ahead" sub="Title standings after moto 1" /><Big text="+2" label="Davies, in the title" top={760} /></Scene>
  <Scene k="b2" until="b3"><Head text="Coenen wins moto 2" sub={`Round 28 · ${venue(10)}`} /><Big text="14 s" label="clear of Davies" top={760} color={C.hot} /></Scene>
  <Scene k="b3" until="close"><Head text="Champion by 1" color={C.hot} sub="AMA 250 Motocross · final points" /><Tween dur={f(1.8)}>{(t) => <Table round={9} toRound={10} t={t} />}</Tween></Scene>
  <Scene k="close" until="end"><Head text="23 gone. 1 left." sub="Season gap in points" /><Tween from={0} to={10} dur={f(2)}>{(u) => <LineChart values={gaps} from={0} upTo={u} min={-30} max={30} top={640} zeroLabel="level on points" color={() => C.hot} />}</Tween></Scene>
  <Scene k="end"><Head text="One simulated season" sub="AMA 250 · world 2027 pack" /><EndCard line="Could you hold the lead?" delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
