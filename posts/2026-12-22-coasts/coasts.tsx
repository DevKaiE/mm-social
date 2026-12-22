// 250SX East/West Showdown reel. Data: AMA seed 6 on the world 2027 pack (storyfinder output, riders only).
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import data from '../data/coasts.json'

const R = data.riders as Record<string, { name: string; age: number; nat: string; team: string; colors: { primary: string; secondary: string } }>
const WEST = ['Anaheim 1', 'San Diego', 'Anaheim 2', 'San Antonio', 'Glendale', 'Arlington', 'Seattle', 'Pittsburgh', 'Denver', 'Salt Lake City']
const EAST = ['Tampa', 'Glendale', 'Detroit', 'Daytona', 'Indianapolis', 'Foxborough', 'Baltimore', 'East Rutherford', 'Pittsburgh', 'Salt Lake City']
const SHARED = ['Glendale', 'Pittsburgh', 'Salt Lake City']

/** Two columns of rounds; `show` picks what is lit: one coast, both, or only the shared nights. */
const Lanes: React.FC<{ show: 'west' | 'both' | 'shared' }> = ({ show }) => {
  const p = useIn(4)
  const col = (title: string, list: string[], x: number, on: boolean) => <div style={{ position: 'absolute', top: 540, left: x, width: 430, opacity: p }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 64, color: on ? C.fg : C.line, marginBottom: 14 }}>{title}</div>
    {list.map((v) => {
      const shared = SHARED.includes(v)
      const lit = show === 'shared' ? shared : on
      return <div key={v} style={{ fontFamily: 'Barlow', fontWeight: shared ? 700 : 500, fontSize: 36, padding: '5px 18px', marginBottom: 7, borderRadius: 12, background: lit ? C.card : 'transparent', border: `2px solid ${lit && shared ? C.hot : lit ? C.line : 'transparent'}`, color: lit ? (shared ? C.hot : C.fg) : C.line }}>{v}</div>
    })}
  </div>
  return <>{col('250 WEST', WEST, 70, true)}{col('250 EAST', EAST, 560, show !== 'west')}</>
}

const Toggle: React.FC = () => {
  const p = useIn(6)
  const pill = (t: string, on: boolean) => <div style={{ flex: 1, textAlign: 'center', padding: '28px 0', borderRadius: 18, fontFamily: 'BC', fontWeight: 800, fontSize: 80, background: on ? C.hot : C.card, color: on ? C.bg : C.mut, border: `2px solid ${on ? C.hot : C.line}` }}>{t}</div>
  return <div style={{ position: 'absolute', top: 760, left: 70, right: 160, opacity: p }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut, marginBottom: 20 }}>Division · Riders screen</div>
    <div style={{ display: 'flex', gap: 24 }}>{pill('WEST', true)}{pill('EAST', false)}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.warn, marginTop: 28 }}>Locked once he has raced a round</div>
  </div>
}

const rider = (id: string, pos: number, value: number, diff: number, y: number) =>
  <Row pos={pos} name={R[id].name} sub={`${R[id].team} · ${R[id].nat} · ${R[id].age}`} colors={R[id].colors} value={value} diff={diff} y={y} />

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Half a season" sub="250 supercross" /><Lanes show="west" /></Scene>
  <Scene k="lean" until="snap"><Head text="Two coasts" sub="10 rounds each" /><Lanes show="both" /></Scene>
  <Scene k="snap" until="b1"><Head text="3 shared nights" color={C.hot} sub="East/West Showdown" /><Lanes show="shared" /></Scene>
  <Scene k="b1" until="b2"><Head text="Led West by 2" sub="Into the finale · Salt Lake City" />{rider('r11', 1, 178, 2, 760)}{rider('r9', 2, 176, -2, 935)}</Scene>
  <Scene k="b2" until="close"><Head text="Title by 3" color={C.hot} sub="Finale won by Coenen" />
    <Tween dur={f(2)}>{(t) => <>{rider('r9', 1, 176 + 25 * t, 3 * t, 760)}{rider('r11', 2, 178 + 20 * t, -3 * t, 935)}</>}</Tween>
    <Row pos={1} name={R.r16.name} sub="East champion · Yamaha Star" colors={R.r16.colors} value={190} y={1110} />
  </Scene>
  <Scene k="close" until="end"><Head text="Pick his coast" sub="Before he races" /><Toggle /></Scene>
  <Scene k="end"><Head text="Two coasts, one class" /><EndCard line="Free demo in bio." delay={f(0.6)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
