// Confidence reel: Jett Lawrence's climb vs Carson Mumford's slide, AMA world-2027 pack seed 4, outdoors (values = confidence - 50 after each round).
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LineChart, PcNotice, Scene, Tween, f, useIn } from '../components'
import d from '../data/conf.json'

const Arrow: React.FC<{ up: boolean; x: number; delay: number }> = ({ up, x, delay }) => {
  const p = useIn(delay)
  return <div style={{ position: 'absolute', top: 760, left: x, width: 380, textAlign: 'center', opacity: p, transform: `scale(${0.7 + 0.3 * p})`, fontFamily: 'BC', fontWeight: 800, fontSize: 420, lineHeight: 1, color: up ? C.good : C.bad }}>{up ? '▲' : '▼'}</div>
}
const Pair: React.FC<{ rows: { l: string; a: string; hot?: boolean }[]; top?: number }> = ({ rows, top = 760 }) => <div style={{ position: 'absolute', top, left: 80, right: 140 }}>
  {rows.map((r, i) => <div key={r.l} style={{ display: 'flex', alignItems: 'center', background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, marginBottom: 20, padding: '30px 34px', fontFamily: 'Barlow', fontWeight: 600, fontSize: 46, color: C.fg }}>
    <div style={{ flex: 1 }}>{r.l}</div><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 84, color: r.hot ? C.good : C.bad }}>{r.a}</div></div>)}
</div>
const Big: React.FC<{ n: string; label: string }> = ({ n, label }) => <div style={{ position: 'absolute', top: 700, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}>
  <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 300, lineHeight: 0.85, color: C.bad }}>{n}</div>
  <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 56, color: C.fg, maxWidth: 420 }}>{label}</div></div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Confidence" sub="What you see on the rider card" /><Arrow up x={80} delay={6} /><Arrow up={false} x={560} delay={16} /></Scene>
  <Scene k="lean" until="snap"><Head text="Jett Lawrence" color={C.good} sub="450 · outdoors · 15 wins in 22 motos" />
    <Tween dur={f(5)}>{(t) => <LineChart values={d.jett} from={0} upTo={t * (d.jett.length - 1)} min={-50} max={50} zeroLabel="neutral" color={() => C.good} />}</Tween></Scene>
  <Scene k="snap" until="b1"><Head text="Carson Mumford" color={C.bad} sub="250 · outdoors · every round lower" />
    <Tween dur={f(3.4)}>{(t) => <LineChart values={d.mum} from={0} upTo={t * (d.mum.length - 1)} min={-50} max={50} zeroLabel="neutral" color={() => C.bad} />}</Tween></Scene>
  <Scene k="b1" until="b2"><Head text="What it changes" sub="Confidence at its high and low" />
    <Pair rows={[{ l: 'Jett · pace', a: '+2.5', hot: true }, { l: 'Mumford · pace', a: '−2.3' }, { l: 'Mumford · crash chance', a: '+39%' }]} /></Scene>
  <Scene k="b2" until="close"><Head text="One crash" color={C.warn} sub="Jett · final round" /><Big n="−8" label="confidence, from one crash" /></Scene>
  <Scene k="close" until="end"><Head text="Streaks are real." color={C.hot} sub="So are spirals." /></Scene>
  <Scene k="end"><EndCard line="Form follows a rider from race to race." delay={f(0.3)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
