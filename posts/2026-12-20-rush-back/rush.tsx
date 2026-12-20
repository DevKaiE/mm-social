// Reel: Haiden Deegan rushes back from injury (§9.5). World 2027 pack, AMA ruleset, seed 7. All numbers from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Row, Scene, useIn, f } from '../components'
import d from '../data/rush.json'

const Card: React.FC<{ top?: number }> = ({ top = 700 }) => {
  const p = useIn(4)
  return <div style={{ position: 'absolute', top, left: 70, right: 160, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: '34px 36px', display: 'flex', gap: 30, alignItems: 'center' }}>
    <div style={{ width: 26, height: 150, borderRadius: 8, background: `linear-gradient(${d.colors.primary} 50%, ${d.colors.secondary} 50%)`, border: `2px solid ${C.line}` }} />
    <div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 62, color: C.fg }}>{d.rider}</div>
      <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 36, color: C.mut }}>{d.team} · 450</div>
      <div style={{ marginTop: 14, display: 'inline-block', fontFamily: 'Barlow', fontWeight: 600, fontSize: 34, color: C.bad, border: `2px solid ${C.bad}`, borderRadius: 12, padding: '4px 16px' }}>Injured</div></div>
  </div>
}
const Rounds: React.FC<{ marks: string[]; top?: number }> = ({ marks, top = 720 }) => <>{d.sxOut.map((r, i) => {
  const p = useIn(4 + i * 5), m = marks[i]
  const col = m === 'Out' ? C.bad : m === 'Knock' ? C.warn : C.good
  return <div key={r} style={{ position: 'absolute', top: top + i * 170, left: 70, right: 160, height: 145, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px' }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 52, color: C.fg }}>{r}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 60, color: col, textTransform: 'uppercase' }}>{m}</div>
  </div>
})}</>
const Decision: React.FC<{ top?: number }> = ({ top = 680 }) => {
  const p = useIn(4), pick = useIn(f(1.2))
  return <div style={{ position: 'absolute', top, left: 70, right: 160, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: 36 }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 34, color: C.mut, letterSpacing: 2, textTransform: 'uppercase' }}>Decision</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: C.fg, margin: '12px 0 30px' }}>Haiden Deegan wants to race Salt Lake City</div>
    {['Let him race', 'Keep him out'].map((o, i) => <div key={o} style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 46, padding: '22px 28px', marginTop: 18, borderRadius: 16,
      border: `3px solid ${i === 0 && pick > 0.5 ? C.hot : C.line}`, color: i === 0 && pick > 0.5 ? C.hot : C.fg }}>{o}</div>)}
  </div>
}
const Big: React.FC<{ text: React.ReactNode; label: string; top: number; color?: string }> = ({ text, label, top, color = C.fg }) => {
  const p = useIn(4)
  return <div style={{ position: 'absolute', top, left: 80, opacity: p, display: 'flex', alignItems: 'baseline', gap: 28 }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 230, lineHeight: 0.85, color }}>{text}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 54, color: C.fg, maxWidth: 480 }}>{label}</div>
  </div>
}
const Outdoors: React.FC<{ upTo: number }> = ({ upTo }) => <div style={{ position: 'absolute', top: 640, left: 70, right: 160, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
  {d.mx.map(([v, pos], i) => {
    const p = useIn(i * 3), on = i < upTo
    const col = pos === null ? C.bad : (pos as number) <= 3 ? C.good : C.fg
    return <div key={v as string} style={{ opacity: on ? p : 0.15, height: 108, background: C.card, border: `2px solid ${C.line}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
      <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 36, color: C.fg }}>{v}</div>
      <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 48, color: col }}>{pos === null ? '0 pts' : `P${pos}`}</div>
    </div>
  })}
</div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Race him hurt?" sub="World 2027 pack · sim season" /><Card /></Scene>
  <Scene k="lean" until="snap"><Head text="Crash in the main" color={C.bad} sub="Pittsburgh supercross" /><Rounds marks={['Out', 'Out', 'Out']} /></Scene>
  <Scene k="snap" until="b1"><Head text="He asks to race" color={C.hot} sub="Two rounds early" /><Decision /></Scene>
  <Scene k="b1" until="b2"><Head text="Salt Lake City" sub="Racing on a knock" /><Big text={`P${d.slcPos}`} label="overall" top={720} color={C.hot} /><Big text={<>+<Count to={d.slcPoints} dur={18} /></>} label="points" top={1010} /></Scene>
  <Scene k="b2" until="b3"><Head text="The knock stays" color={C.warn} sub="Slower · crashes hurt more" /><Rounds marks={['Out', 'Raced', 'Knock']} /></Scene>
  <Scene k="b3" until="b4"><Head text="Down again" color={C.bad} sub="Fox Raceway · moto 1" /><Outdoors upTo={3} /></Scene>
  <Scene k="b4" until="close"><Head text="Too late" sub="450 outdoors · final" />{d.mxTop.map((r, i) => <Row key={r[0] as string} pos={i + 1} name={r[0] as string} sub={r[1] as string} colors={{ primary: r[3] as string, secondary: r[4] as string }} value={r[2] as number} y={600 + i * 152} />)}</Scene>
  <Scene k="close" until="end"><Head text="Your rider asks" sub="You decide" /><Decision /></Scene>
  <Scene k="end"><Head text="Would you?" sub="Tell me below" /><EndCard line="Would you let him race hurt?" delay={f(1.4)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
