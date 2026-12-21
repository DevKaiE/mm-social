// Reel: base world seed 3, 250 title, Santoro vs Murray. Numbers from the sim (storyfinder).
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import d from '../data/santoro.json'

const A = d.A as (number | null)[], B = d.B as (number | null)[], ra = d.ra, rb = d.rb
const gaps = A.map((v, i) => (v !== null && B[i] !== null && i >= 7 ? v - (B[i] as number) : 0))

const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 820 }) => {
  const at = (a: (number | null)[]) => (a[round] ?? 0) + (toRound !== undefined ? ((a[toRound] ?? 0) - (a[round] ?? 0)) * t : 0)
  const a = at(A), b = at(B), aFirst = a >= b
  const row = (r: typeof ra, first: boolean, v: number, diff: number) =>
    <Row pos={first ? 1 : 2} name={r.name} sub={`${r.team} · ${r.nat} · ${r.age}`} colors={r.colors} value={v} diff={diff} y={first ? top : top + 175} />
  return <>{row(ra, aFirst, a, a - b)}{row(rb, !aFirst, b, b - a)}</>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="One crash" color={C.bad} sub="250 title · 2 rounds left" /><Table round={16} /></Scene>
  <Scene k="lean" until="snap"><Head text="Led since round 8" sub="Gap in points, Santoro vs Murray" /><Tween from={7} to={16} dur={f(3.2)}>{(u) => <LineChart values={gaps} from={7} upTo={u} min={-80} max={80} zeroLabel="level on points" />}</Tween></Scene>
  <Scene k="snap" until="b1"><Head text="Out for five rounds" color={C.bad} sub="Crash in qualifying · Nakano" /><Tween dur={f(2.4)}>{(t) => <Table round={16} toRound={17} t={t} />}</Tween></Scene>
  <Scene k="b1" until="b2"><Head text="Two rounds, no points" color={C.bad} sub="Santoro stays on 790" /><Tween dur={f(2)}>{(t) => <Table round={17} toRound={18} t={t} />}</Tween></Scene>
  <Scene k="b2" until="b3"><Head text="Murray takes the lead" color={C.hot} sub="Second at Nakano" /><Table round={17} /></Scene>
  <Scene k="b3" until="close"><Head text="Champion by 70" sub="Final round" /><Table round={18} top={800} /></Scene>
  <Scene k="close" until="end"><Head text="Qualifying counts" sub="One crash" /><div style={{ position: 'absolute', top: 700, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 300, lineHeight: 0.85, color: C.hot }}><Count to={70} dur={18} /></div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 64, color: C.fg }}>points</div></div></Scene>
  <Scene k="end"><Head text="Run your own season" sub="Free demo" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
