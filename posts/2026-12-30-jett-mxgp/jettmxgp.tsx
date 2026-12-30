import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, LineChart, PcNotice, Row, Scene, Tween, f } from '../components'
import d from '../data/jettmxgp.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
type Col = { primary: string; secondary: string }
// Reel: Jett Lawrence next to Jeffrey Herlings at Honda HRC in MXGP (world 2027 pack, seeds 1-100; he and Tom Vialle swap
// seats). Points per round are seed 23, straight from the sim.
const HONDA: Col = { primary: '#cc0000', secondary: '#00a19c' }
const gap = d.jett.map((p, i) => p - d.herlings[i])

const Plate: React.FC<{ n: string; name: string; from: string; y: number; at: number; dir: number; val?: string }> = ({ n, name, from, y, at, dir, val }) => {
  const p = ease(useCurrentFrame(), at, at + 12)
  return <div style={{ position: 'absolute', top: y, left: 70, width: W, height: 300, opacity: p, transform: `translateX(${(1 - p) * 260 * dir}px)`, borderRadius: 28, background: C.card, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
    <div style={{ width: 300, height: '100%', background: HONDA.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 220, color: '#fff', borderRight: `10px solid ${HONDA.secondary}` }}>{n}</div>
    <div style={{ paddingLeft: 40 }}><div style={{ ...BC, fontSize: 74, lineHeight: 0.95, color: C.fg }}>{name}</div><div style={{ ...BA, fontSize: 38, color: C.mut, marginTop: 12 }}>{from}</div></div>
    {val && <div style={{ position: 'absolute', right: 34, ...BC, fontSize: 130, color: C.hot }}>{val}</div>}
  </div>
}
const Bars = () => {
  const fr = useCurrentFrame()
  return <>{d.titles.map(([n, v], i) => {
    const at = i === 0 ? f(LINES.lean.dur * 0.45) : i === 1 ? f(LINES.lean.dur * 0.78) : f(LINES.lean.dur * 0.85), p = ease(fr, at, at + 18)
    return <div key={n as string} style={{ position: 'absolute', left: 70, top: 640 + i * 142, width: W }}>
      <div style={{ ...BA, fontSize: 40, color: i < 2 ? C.fg : C.mut }}>{n}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 76 }}>
        <div style={{ height: 60, borderRadius: 10, width: Math.max(8, 700 * ((v as number) / 73) * p), background: i === 0 ? C.hot : i === 1 ? C.fg : C.mut }} />
        <div style={{ ...BC, fontSize: 72, color: i === 0 ? C.hot : C.fg, opacity: p }}>{Math.round((v as number) * p)}</div>
      </div>
    </div>
  })}</>
}
const STOPS = [['Lommel', 'Belgium', 14], ['Uddevalla', 'Sweden', 15], ['Arnhem', 'Netherlands', 16]] as const
const Hurt = () => {
  const fr = useCurrentFrame(), D = LINES.snap.dur
  return <>{STOPS.map(([v, c, r], i) => {
    const p = ease(fr, [0, f(D * 0.38), f(D * 0.7)][i], [0, f(D * 0.38), f(D * 0.7)][i] + 9), out = i > 0
    return <div key={v} style={{ position: 'absolute', left: 70, top: 660 + i * 220, width: W, height: 190, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `3px solid ${out && p > 0.5 ? C.bad : C.line}`, padding: '0 38px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div><div style={{ ...BC, fontSize: 82, color: C.fg, lineHeight: 1 }}>{v}</div><div style={{ ...BA, fontSize: 34, color: C.mut }}>Round {r} · {c}</div></div>
      <div style={{ ...BC, fontSize: 84, color: out ? C.bad : C.good, opacity: p }}>{['2–2', 'HURT', 'OUT'][i]}</div>
    </div>
  })}</>
}
const Dip = () => {
  const fr = useCurrentFrame(), u = ease(fr, 0, f(LINES.b1.dur * 0.7), 9, 15)
  return <>
    <LineChart values={gap.slice(0, 16)} from={0} upTo={u} min={-45} max={60} top={760} />
    <div style={{ position: 'absolute', top: 590, left: 70, ...BC, fontSize: 170, lineHeight: 0.9, color: u > 14 ? C.bad : C.hot }}>{(() => { const i = Math.floor(u), v = Math.round(gap[i] + ((gap[i + 1] ?? gap[i]) - gap[i]) * (u - i)); return `${v < 0 ? '−' : '+'}${Math.abs(v)}` })()}<span style={{ ...BA, fontSize: 42, color: C.mut, marginLeft: 24 }}>points to Herlings</span></div>
  </>
}
const LAST = [['Afyonkarahisar', 'Türkiye'], ['Ziyang', 'China'], ['Hidden Valley', 'Australia'], ['Payerne', 'Switzerland']] as const
const Eight = () => {
  const fr = useCurrentFrame(), step = f(LINES.b2.dur * 0.85) / 8
  return <>{LAST.map(([v, c], i) => <div key={v} style={{ position: 'absolute', left: 70, top: 650 + i * 178, width: W, height: 158, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `2px solid ${C.line}`, padding: '0 28px 0 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <div><div style={{ ...BC, fontSize: 66, color: C.fg, lineHeight: 1 }}>{v}</div><div style={{ ...BA, fontSize: 32, color: C.mut }}>{c}</div></div>
    <div style={{ display: 'flex', gap: 16 }}>{[0, 1].map((m) => { const p = ease(fr, (i * 2 + m) * step, (i * 2 + m) * step + 5); return <div key={m} style={{ width: 118, height: 118, borderRadius: 18, border: `3px solid ${p > 0.5 ? C.hot : C.line}`, background: p > 0.5 ? C.hot : 'transparent', transform: `scale(${0.85 + 0.15 * p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 92, color: C.bg }}>{p > 0.5 ? 1 : ''}</div> })}</div>
  </div>)}</>
}
const Final = () => <Tween dur={24}>{(t) => <>
  <Row pos={1} name="Jett Lawrence" sub="Honda HRC" colors={HONDA} value={977 + 60 * t} y={700} />
  <Row pos={2} name="Jeffrey Herlings" sub="Honda HRC" colors={HONDA} value={987 + 45 * t} diff={10 - 15 * t} y={880} />
</>}</Tween>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Jett in MXGP?" sub="World championship 2027" /><Plate n="18" name="Jett Lawrence" from="AMA Supercross" y={640} at={0} dir={-1} /><Plate n="84" name="Jeffrey Herlings" from="MXGP" y={980} at={f(1.1)} dir={1} /></Scene>
  <Scene k="lean" until="snap"><Head text="MXGP titles" sub="100 seasons, same Honda" /><Bars /></Scene>
  <Scene k="snap" until="b1"><Head text="Then he’s hurt" color={C.bad} sub="One of those seasons" /><Hurt /></Scene>
  <Scene k="b1" until="b2"><Head text="35 points down" color={C.bad} sub="Four rounds left" /><Dip /></Scene>
  <Scene k="b2" until="b3"><Head text="Eight from eight" sub="Jett’s last four rounds" /><Eight /></Scene>
  <Scene k="b3" until="pay"><Head text="Champion by five" color={C.hot} sub="After round 20" /><Final /></Scene>
  <Scene k="pay" until="end"><Head text="Your pick?" sub="Titles in 100 seasons" /><Plate n="18" name="Jett" from="Lawrence" val="73" y={640} at={0} dir={-1} /><Plate n="84" name="Jeffrey" from="Herlings" val="21" y={980} at={4} dir={1} /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
