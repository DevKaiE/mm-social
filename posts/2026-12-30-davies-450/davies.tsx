import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, LineChart, PcNotice, Row, Scene, Tween, f } from '../components'
import d from '../data/davies.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
type Col = { primary: string; secondary: string }
// Reel: Cole Davies moved up to the 450 next to Haiden Deegan (world 2027 pack, AMA Supercross, seeds 1-100).
// finishes = seasons he ends 1st..12th, last = 13th or lower; the season shown is seed 25.
const YAM: Col = { primary: '#1239a0', secondary: '#000000' }, HONDA: Col = { primary: '#e60012', secondary: '#ffffff' }
const gap = d.davies.map((p, i) => p - d.deegan[i])

const Switch = () => {
  const fr = useCurrentFrame(), p = ease(fr, f(1.1), f(1.6))
  const box = (t: string, on: number, x: number) => <div style={{ position: 'absolute', left: x, top: 700, width: 405, height: 330, borderRadius: 34, boxSizing: 'border-box', background: on > 0.5 ? C.hot : C.card, border: `3px solid ${on > 0.5 ? C.hot : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 210, color: on > 0.5 ? C.bg : C.mut }}>{t}</div>
  return <>{box('250', 1 - p, 70)}{box('450', p, 515)}
    <div style={{ position: 'absolute', left: 70 + 445 * p, top: 1070, width: 405, textAlign: 'center' }}><div style={{ ...BC, fontSize: 88, color: C.fg, lineHeight: 1 }}>Davies</div><div style={{ ...BA, fontSize: 40, color: C.mut }}>#5 · age 19</div></div></>
}
const Team = () => {
  const fr = useCurrentFrame()
  return <>{[['38', 'Haiden Deegan', '450'], ['5', 'Cole Davies', 'up from the 250']].map(([n, name, s], i) => { const at = i ? 4 : f(LINES.lean.dur * 0.22), p = ease(fr, at, at + 12)
    return <div key={n} style={{ position: 'absolute', left: 70 + i * 435, top: 680, width: 415, height: 600, borderRadius: 30, overflow: 'hidden', background: YAM.primary, opacity: p, transform: `translateY(${(1 - p) * 120}px)`, textAlign: 'center', border: `3px solid ${i ? C.hot : C.line}`, boxSizing: 'border-box' }}>
      <div style={{ ...BC, fontSize: 330, lineHeight: 1.1, color: '#fff' }}>{n}</div>
      <div style={{ position: 'absolute', bottom: 0, width: '100%', background: '#000', padding: '24px 0 28px' }}><div style={{ ...BC, fontSize: 64, color: '#fff' }}>{name}</div><div style={{ ...BA, fontSize: 34, color: C.mut }}>{s}</div></div>
    </div> })}</>
}
const Spread = () => {
  const fr = useCurrentFrame(), D = LINES.snap.dur, on = ease(fr, f(D * 0.72), f(D * 0.8))
  return <div style={{ position: 'absolute', left: 70, top: 660, width: W, height: 660, display: 'flex', alignItems: 'flex-end', gap: 9 }}>
    {d.finishes.map((v, i) => { const p = ease(fr, i * 2, i * 2 + 14), nine = i === 8 && on > 0.5
      return <div key={i} style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ ...BC, fontSize: 46, color: i === 0 ? C.bad : nine ? C.hot : C.fg, opacity: p }}>{v}</div>
        <div style={{ height: Math.max(6, v * 29 * p), borderRadius: '10px 10px 0 0', background: i === 0 ? C.bad : nine ? C.hot : '#3A424E' }} />
        <div style={{ ...BA, fontSize: 30, color: nine ? C.hot : C.mut, marginTop: 10 }}>{i === 12 ? '13+' : i + 1}</div>
      </div> })}
  </div>
}
const Ten = () => {
  const p = ease(useCurrentFrame(), 4, 26)
  return <><div style={{ position: 'absolute', top: 690, left: 70, display: 'flex', alignItems: 'baseline', gap: 30 }}><div style={{ ...BC, fontSize: 380, lineHeight: 0.85, color: C.hot }}>{Math.round(10 * p)}</div><div style={{ ...BA, fontSize: 50, color: C.mut }}>of 100 seasons</div></div>
    <div style={{ position: 'absolute', top: 1120, left: 70, width: W, height: 110, borderRadius: 20, overflow: 'hidden', background: C.card, border: `2px solid ${C.line}`, boxSizing: 'border-box' }}><div style={{ width: `${10 * p}%`, height: '100%', background: C.hot }} /></div>
  </>
}
const Lead = () => {
  const u = ease(useCurrentFrame(), 0, f(LINES.b2.dur * 0.8), 0, 15), v = gap[Math.round(u)]
  return <><LineChart values={gap.slice(0, 16)} from={0} upTo={u} min={-18} max={20} top={770} zeroLabel="Level with Deegan" />
    <div style={{ position: 'absolute', top: 600, left: 70, ...BC, fontSize: 170, lineHeight: 0.9, color: v >= 0 ? C.hot : C.bad }}>{v >= 0 ? '+' : '−'}{Math.abs(v)}</div></>
}
const Final = () => <Tween dur={28}>{(t) => <>
  <Row pos={1} name="Jett Lawrence" sub="Honda HRC" colors={HONDA} value={323 + 22 * t} y={680} />
  <Row pos={2} name="Cole Davies" sub="Yamaha Star Racing" colors={YAM} value={279 + 18 * t} y={865} />
  <Row pos={3} name="Haiden Deegan" sub="Yamaha Star Racing" colors={YAM} value={275} y={1050} />
</>}</Tween>
const Vote = () => {
  const fr = useCurrentFrame()
  return <>{[['450', 'Move up now', 0.1], ['250', 'One more year', 0.6]].map(([n, t, a], i) => { const at = f(LINES.pay.dur * (a as number)), p = ease(fr, at, at + 10)
    return <div key={n as string} style={{ position: 'absolute', left: 70, top: 660 + i * 320, width: W, height: 290, boxSizing: 'border-box', borderRadius: 30, background: C.card, border: `4px solid ${p > 0.5 ? C.hot : C.line}`, display: 'flex', alignItems: 'center', gap: 44, padding: '0 44px', opacity: 0.35 + 0.65 * p }}>
      <div style={{ ...BC, fontSize: 190, color: C.hot }}>{n}</div><div style={{ ...BC, fontSize: 84, lineHeight: 0.95, color: C.fg }}>{t}</div>
    </div> })}</>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Davies on a 450 now?" sub="AMA Supercross 2027" /><Switch /></Scene>
  <Scene k="lean" until="snap"><Head text="Next to Deegan" sub="Yamaha Star Racing" /><Team /></Scene>
  <Scene k="snap" until="b1"><Head text="Zero titles" color={C.bad} sub="Final position, 100 seasons" /><Spread /></Scene>
  <Scene k="b1" until="b2"><Head text="Ahead of Deegan" sub="Final standings" /><Ten /></Scene>
  <Scene k="b2" until="b3"><Head text="His best season" sub="Davies vs Deegan, points" /><Lead /></Scene>
  <Scene k="b3" until="pay"><Head text="Second overall" color={C.hot} sub="After round 17" /><Final /></Scene>
  <Scene k="pay" until="end"><Head text="Your call" sub="Cole Davies, 2027" /><Vote /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
