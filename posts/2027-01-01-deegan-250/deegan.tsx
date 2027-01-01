import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, LineChart, PcNotice, Row, Scene, f } from '../components'
import d from '../data/deegan.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
// Reel: Haiden Deegan back in the 250 class (world 2027 pack, AMA rules, seeds 1-200). 450 title count: the same pack
// unchanged, same seeds. Perfect season = seed 159, lost title = seed 93, straight from the sim.
const YAM = { primary: '#1239a0', secondary: '#000000' }, KTM = { primary: '#ff6600', secondary: '#1e2a5a' }
const gap = d.deegan.map((p, i) => p - d.coenen[i])

const Plate = () => {
  const fr = useCurrentFrame(), p = ease(fr, 0, 12), t = ease(fr, f(LINES.hook.dur * 0.5), f(LINES.hook.dur * 0.5) + 14)
  return <>
    <div style={{ position: 'absolute', left: 70, top: 640, width: W, height: 470, borderRadius: 32, overflow: 'hidden', background: YAM.primary, border: `3px solid ${C.line}`, boxSizing: 'border-box', transform: `scale(${0.92 + 0.08 * p})` }}>
      <div style={{ ...BC, fontSize: 420, lineHeight: '440px', color: '#fff', textAlign: 'center' }}>38</div>
    </div>
    <div style={{ position: 'absolute', left: 70, top: 1140, width: W, display: 'flex', gap: 24 }}>
      {(['450', '250'] as const).map((c, i) => { const on = i ? t : 1 - t; return <div key={c} style={{ flex: 1, height: 150, borderRadius: 24, background: on > 0.5 ? C.hot : C.card, border: `3px solid ${on > 0.5 ? C.hot : C.line}`, ...BC, fontSize: 110, lineHeight: '146px', textAlign: 'center', color: on > 0.5 ? C.bg : C.mut, boxSizing: 'border-box' }}>{c}</div> })}
    </div>
  </>
}
const Titles = () => {
  const fr = useCurrentFrame(), D = LINES.lean.dur
  return <>{([['250 West', d.west, D * 0.3, C.hot], ['450 class', d.sx450, D * 0.78, C.fg]] as const).map(([n, v, at, c], i) => { const p = ease(fr, f(at), f(at) + 20); return <div key={n} style={{ position: 'absolute', left: 70, top: 660 + i * 320, width: W }}>
    <div style={{ ...BA, fontSize: 46, color: C.mut }}>{n}</div>
    <div style={{ ...BC, fontSize: 170, lineHeight: 1, color: c }}>{Math.round(v * p)}<span style={{ ...BA, fontSize: 44, color: C.mut, marginLeft: 22 }}>of 200</span></div>
    <div style={{ height: 34, borderRadius: 17, background: C.card, border: `2px solid ${C.line}`, overflow: 'hidden' }}><div style={{ height: '100%', width: `${(v / 200) * 100 * p}%`, background: c }} /></div>
  </div> })}</>
}
const Perfect = () => {
  const fr = useCurrentFrame(), D = LINES.snap.dur
  const block = (n: number, top: number, at: number, span: number, label: string) => <div style={{ position: 'absolute', left: 70, top, width: W }}>
    <div style={{ ...BA, fontSize: 42, color: C.mut, marginBottom: 14 }}>{label}</div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{Array.from({ length: n }, (_, i) => { const a = f(at) + (i * f(span)) / n, p = ease(fr, a, a + 5); return <div key={i} style={{ width: 68, height: 84, borderRadius: 12, boxSizing: 'border-box', background: p > 0.5 ? C.hot : C.card, border: `2px solid ${p > 0.5 ? C.hot : C.line}`, ...BC, fontSize: 62, lineHeight: '80px', textAlign: 'center', color: C.bg }}>{p > 0.5 ? 1 : ''}</div> })}</div>
  </div>
  return <>{block(10, 660, D * 0.32, D * 0.25, 'Supercross West, 10 rounds')}{block(22, 860, D * 0.64, D * 0.28, 'Outdoors, 22 motos')}</>
}
const Gap: React.FC<{ a: number; b: number; secs: number }> = ({ a, b, secs }) => {
  const fr = useCurrentFrame(), u = ease(fr, 6, f(secs), a, b), i = Math.floor(u), v = Math.round(gap[i] + ((gap[i + 1] ?? gap[i]) - gap[i]) * (u - i))
  return <>
    <div style={{ position: 'absolute', top: 590, left: 70, ...BC, fontSize: 170, lineHeight: 0.9, color: C.bad }}>{v < 0 ? '−' : '+'}{Math.abs(v)}<span style={{ ...BA, fontSize: 42, color: C.mut, marginLeft: 24 }}>points to Coenen</span></div>
    <LineChart values={gap} from={0} upTo={u} min={-105} max={15} top={770} />
  </>
}
const Final = () => {
  const fr = useCurrentFrame(), D = LINES.b2.dur, flat = d.motoWins.flat(); let n = 0
  return <>
    <div style={{ position: 'absolute', left: 70, top: 600, width: W, display: 'flex', flexWrap: 'wrap', gap: 10 }}>{flat.map((w, i) => { if (w) n++; const a = (i * f(D * 0.42)) / 22, p = ease(fr, a, a + 5) > 0.5; return <div key={i} style={{ width: 68, height: 84, borderRadius: 12, boxSizing: 'border-box', background: p && w ? C.hot : C.card, border: `2px solid ${p && w ? C.hot : C.line}`, ...BC, fontSize: 62, lineHeight: '80px', textAlign: 'center', color: p && w ? C.bg : C.mut }}>{p ? (w ? 1 : '–') : ''}</div> })}</div>
    <div style={{ opacity: ease(fr, f(D * 0.5), f(D * 0.5) + 10) }}>
      <Row pos={1} name="Sacha Coenen" sub="KTM Racing" colors={KTM} value={d.coenen[10]} y={940} />
      <Row pos={2} name="Haiden Deegan" sub="Yamaha Star Racing" colors={YAM} value={d.deegan[10]} diff={gap[10]} y={1110} />
    </div>
  </>
}
const Ask = () => { const fr = useCurrentFrame(); return <>{([['250 West titles', '185'], ['450 SX titles', '17']] as const).map(([l, v], i) => <div key={l} style={{ position: 'absolute', left: 70 + i * 435, top: 680, width: 415, height: 480, borderRadius: 32, background: C.card, border: `3px solid ${i ? C.line : C.hot}`, boxSizing: 'border-box', textAlign: 'center', opacity: ease(fr, i * 5, i * 5 + 9) }}>
  <div style={{ ...BC, fontSize: 230, lineHeight: '350px', color: i ? C.fg : C.hot }}>{v}</div><div style={{ ...BA, fontSize: 40, color: C.mut }}>{l}</div></div>)}</> }

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Deegan on a 250" sub="Can anyone beat him?" /><Plate /></Scene>
  <Scene k="lean" until="snap"><Head text="Supercross titles" sub="200 seasons each" /><Titles /></Scene>
  <Scene k="snap" until="b1"><Head text="Nobody does" color={C.hot} sub="1 season in 200" /><Perfect /></Scene>
  <Scene k="b1" until="b2"><Head text="Hurt early" color={C.bad} sub="250 outdoors, another season" /><Gap a={0} b={1.99} secs={LINES.b1.dur * 0.8} /></Scene>
  <Scene k="b2" until="pay"><Head text="16 wins. No title." sub="250 outdoors, final round" /><Final /></Scene>
  <Scene k="pay" until="end"><Head text="Ready for the 450" sub="How many titles does he win?" /><Ask /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
