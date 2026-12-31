import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Scene, f } from '../components'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
// Reel: Suzuki offers Jett Lawrence 1.5 x his asking salary and its first seat, in July, as if his Honda deal ran out that season.
// World 2027 pack, AMA seeds 1-100, each played twice: Jett first at Honda, or equal with Hunter. Medians: pay $2.19M, offer $4.6M; morale 58 / 39.
const RED = '#e60012', SUZ = '#f4d000'
const Plate: React.FC<{ no: string; name: string; bg: string; fg?: string; w: number; h: number; style?: React.CSSProperties }> = ({ no, name, bg, fg = '#fff', w, h, style }) =>
  <div style={{ width: w, height: h, borderRadius: 30, overflow: 'hidden', background: bg, position: 'relative', textAlign: 'center', border: `4px solid ${C.fg}`, boxSizing: 'border-box', ...style }}>
    <div style={{ ...BC, fontSize: h * 0.68, lineHeight: 1.05, color: fg }}>{no}</div>
    <div style={{ ...BC, fontSize: h * 0.16, lineHeight: 1.3, color: '#fff', background: 'rgba(0,0,0,.5)', position: 'absolute', bottom: 0, left: 0, right: 0 }}>{name}</div>
  </div>
const Money = () => {
  const fr = useCurrentFrame(), D = LINES.hook.dur, p = ease(fr, f(D * 0.38), f(D * 0.62))
  return <>
    <Plate no="18" name="Lawrence" bg={RED} w={380} h={430} style={{ position: 'absolute', left: 70, top: 690 }} />
    <div style={{ position: 'absolute', left: 490, top: 690, width: 430 }}>
      <div style={{ ...BA, fontSize: 40, color: C.mut }}>Honda pays him</div>
      <div style={{ ...BC, fontSize: 130, lineHeight: 1, color: C.fg }}>$2.2M</div>
      <div style={{ ...BA, fontSize: 40, color: C.mut, marginTop: 44, opacity: p }}>The offer</div>
      <div style={{ ...BC, fontSize: 178, lineHeight: 1, color: C.hot, opacity: p }}>${ease(fr, f(D * 0.38), f(D * 0.68), 2.2, 4.6).toFixed(1)}M</div>
    </div>
  </>
}
const Offer = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', left: 70, top: 640, width: 850, height: 670, borderRadius: 34, background: C.card, border: `3px solid ${C.line}`, boxSizing: 'border-box', padding: 44 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginBottom: 26 }}><div style={{ width: 28, height: 92, borderRadius: 8, background: `linear-gradient(${SUZ} 50%, #1100ff 50%)` }} /><div style={{ ...BC, fontSize: 92, color: C.fg }}>PMG Suzuki</div></div>
    {[['Salary per season', '$4.6M', C.fg], ['Length', '2 seasons', C.fg], ['Seat', 'Number one', C.hot]].map(([k, v, col], i) => { const p = ease(fr, 4 + i * 14, 16 + i * 14)
      return <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 148, borderTop: `2px solid ${C.line}`, opacity: p }}><span style={{ ...BA, fontSize: 46, color: C.mut }}>{k}</span><span style={{ ...BC, fontSize: 92, color: col }}>{v}</span></div> })}
  </div>
}
const Dots: React.FC<{ left: number; k: string; label: string; from: number }> = ({ left, k, label, from }) => {
  const fr = useCurrentFrame(), D = f(LINES[k].dur), n = ease(fr, D * from, D * 0.95, 0, 100)
  // The one that gets away as number one is seed 89.
  const gone = (i: number) => left === 100 || i === 88
  const c = left === 100 ? Math.round(n) : n >= 89 ? 1 : 0
  return <>
    {Array.from({ length: 100 }, (_, i) => { const on = i < n; const col = on ? (gone(i) ? SUZ : RED) : C.card
      return <div key={i} style={{ position: 'absolute', left: 70 + (i % 10) * 51, top: 700 + Math.floor(i / 10) * 58, width: 42, height: 46, borderRadius: 10, background: col, border: `2px solid ${on ? col : C.line}`, boxSizing: 'border-box' }} /> })}
    <div style={{ position: 'absolute', left: 610, top: 760, width: 310, textAlign: 'center' }}>
      <div style={{ ...BC, fontSize: left === 100 ? 210 : 280, lineHeight: 0.95, color: SUZ }}>{c}</div>
      <div style={{ ...BA, fontSize: 42, color: C.mut, marginTop: 24 }}>{label}</div>
    </div>
  </>
}
const Seats: React.FC<{ still?: boolean }> = () => {
  const fr = useCurrentFrame(), D = f(LINES.b1.dur), p = ease(fr, D * 0.6, D * 0.75)
  return <>{[['18', 'Jett', 'Number one', 70], ['96', 'Hunter', 'Number two', 505]].map(([no, name, seat, x]) => <div key={no} style={{ position: 'absolute', left: x as number, top: 650, width: 415 }}>
    <Plate no={no as string} name={name as string} bg={RED} w={415} h={430} />
    <div style={{ position: 'relative', height: 150, marginTop: 28, borderRadius: 26, background: C.card, border: `4px solid ${p > 0.5 ? C.warn : C.line}`, textAlign: 'center' }}>
      <div style={{ ...BC, position: 'absolute', inset: 0, fontSize: 80, lineHeight: '142px', color: C.fg, opacity: 1 - p }}>{seat}</div>
      <div style={{ ...BC, position: 'absolute', inset: 0, fontSize: 80, lineHeight: '142px', color: C.warn, opacity: p }}>Equal</div>
    </div>
  </div>)}</>
}
const Morale = () => {
  const fr = useCurrentFrame()
  return <>{([['As number one', 0.58, C.good, 2], ['Equal with Hunter', 0.39, C.bad, 24]] as const).map(([l, v, col, at], i) => { const p = ease(fr, at, at + 24)
    return <div key={l} style={{ position: 'absolute', left: 70, top: 680 + i * 290, width: 850 }}>
      <div style={{ ...BA, fontSize: 50, color: C.fg, marginBottom: 16 }}>{l}</div>
      <div style={{ height: 130, borderRadius: 24, background: C.card, border: `2px solid ${C.line}`, overflow: 'hidden' }}><div style={{ height: '100%', width: `${v * p * 100}%`, background: col }} /></div>
    </div> })}</>
}
const Choice = () => {
  const fr = useCurrentFrame(), p = ease(fr, 6, 20)
  return <>
    <div style={{ position: 'absolute', left: 70, top: 640, width: 850, height: 130, borderRadius: 26, border: `4px dashed ${C.hot}`, ...BC, fontSize: 84, lineHeight: '120px', textAlign: 'center', color: C.hot, boxSizing: 'border-box' }}>One number one seat</div>
    {[['18', 'Jett', 70, -1], ['96', 'Hunter', 505, 1]].map(([no, name, x, s]) => <Plate key={no as string} no={no as string} name={name as string} bg={RED} w={415} h={490} style={{ position: 'absolute', left: x as number, top: 830, opacity: p, transform: `translateX(${(1 - p) * 60 * (s as number)}px)` }} />)}
  </>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Quit Honda for double?" sub="100 seasons" /><Money /></Scene>
  <Scene k="lean" until="snap"><Head text="Suzuki’s offer" sub="July, contract year" /><Offer /></Scene>
  <Scene k="snap" until="b1"><Head text="Honda keeps him" sub="Jett is Honda’s number one" /><Dots left={1} k="snap" label="time he left in 100" from={0.15} /></Scene>
  <Scene k="b1" until="b2"><Head text="One thing changes" color={C.warn} sub="Same 100 seasons" /><Seats /></Scene>
  <Scene k="b2" until="b3"><Head text="Gone every time" color={C.hot} sub="Jett and Hunter equal" /><Dots left={100} k="b2" label="times he left in 100" from={0.1} /></Scene>
  <Scene k="b3" until="pay"><Head text="He wants to be first" sub="Jett’s morale in July" /><Morale /></Scene>
  <Scene k="pay" until="end"><Head text="Who gets it?" sub="Your team" /><Choice /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
