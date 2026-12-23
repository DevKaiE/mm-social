// "Title forces the move up" reel. Data: AMA seed 41, world 2027 pack (storyfinder output, Cole Davies).
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, useIn } from '../components'

const card = (y: number, delay: number, title: string, big: string, sub: string, hot = false): React.ReactNode => {
  const Card = () => { const p = useIn(delay); return <div style={{ position: 'absolute', top: y, left: 70, right: 160, padding: '34px 40px', borderRadius: 22, background: C.card, border: `2px solid ${hot ? C.hot : C.line}`, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 38, color: C.mut }}>{title}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 130, lineHeight: 1, color: hot ? C.hot : C.fg }}>{big}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.fg }}>{sub}</div></div> }
  return <Card key={title} />
}

const Seasons: React.FC = () => {
  const p = useIn(4)
  const dot = (n: number, title: string, last: boolean) => <div key={n} style={{ flex: 1, textAlign: 'center', padding: '44px 0', borderRadius: 22, background: C.card, border: `2px solid ${last ? C.hot : C.line}` }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 110, color: last ? C.hot : C.fg }}>{n}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 38, color: title ? C.warn : C.mut }}>{title || 'Season'}</div></div>
  return <div style={{ position: 'absolute', top: 640, left: 70, right: 160, opacity: p }}>
    <div style={{ display: 'flex', gap: 22 }}>{dot(1, '', false)}{dot(2, '', false)}{dot(3, 'Title no. 2', true)}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 96, color: C.hot, marginTop: 50 }}>Time to move up</div></div>
}

const Move: React.FC = () => {
  const p = useIn(4)
  const box = (t: string, sub: string, on: boolean) => <div style={{ flex: 1, textAlign: 'center', padding: '50px 0', borderRadius: 22, background: on ? C.hot : C.card, border: `2px solid ${on ? C.hot : C.line}` }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 150, color: on ? C.bg : C.mut }}>{t}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 38, color: on ? C.bg : C.mut }}>{sub}</div></div>
  return <div style={{ position: 'absolute', top: 600, left: 70, right: 160 }}>
    <div style={{ display: 'flex', gap: 22, opacity: p, alignItems: 'center' }}>{box('250', 'Seat now empty', false)}<div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 110, color: C.hot }}>→</div>{box('450', 'Cole Davies', true)}</div></div>
}

const Plan: React.FC = () => {
  const p = useIn(4)
  return <div style={{ position: 'absolute', top: 640, left: 70, right: 160, opacity: p }}>
    <div style={{ padding: '46px 44px', borderRadius: 22, background: C.card, border: `2px dashed ${C.hot}` }}>
      <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut }}>Your 250 seat next year</div>
      <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 150, color: C.hot, lineHeight: 1 }}>Who rides it?</div></div></div>
}

const Keep: React.FC = () => {
  const p = useIn(4)
  const pill = (t: string, on: boolean) => <div style={{ flex: 1, textAlign: 'center', padding: '30px 0', borderRadius: 18, fontFamily: 'BC', fontWeight: 800, fontSize: 70, background: on ? C.hot : C.card, color: on ? C.bg : C.mut, border: `2px solid ${on ? C.hot : C.line}` }}>{t}</div>
  return <div style={{ position: 'absolute', top: 680, left: 70, right: 160, opacity: p }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut, marginBottom: 20 }}>Not ready for the 450?</div>
    <div style={{ display: 'flex', gap: 24 }}>{pill('Promote', false)}{pill('Keep outdoors', true)}</div></div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Double champion" sub="Cole Davies · Yamaha Star Racing" />{card(620, 4, '250 SUPERCROSS · WEST', '+76', 'Title, his second')}{card(1010, 14, '250 OUTDOORS', '+78', 'Title, his second')}</Scene>
  <Scene k="lean" until="snap"><Head text="Two titles each" sub="Points ahead of second place" />{card(620, 4, '250 SUPERCROSS · WEST', '237 pts', '76 clear of second')}{card(1010, 14, '250 OUTDOORS', '483 pts', '78 clear of second', true)}</Scene>
  <Scene k="snap" until="b1"><Head text="That's the limit" color={C.hot} sub="Two titles, three seasons" /><Seasons /></Scene>
  <Scene k="b1" until="b2"><Head text="Up to the 450" sub="Off-season" /><Move /></Scene>
  <Scene k="b2" until="close"><Head text="Plan a year early" sub="Management" /><Plan /></Scene>
  <Scene k="close" until="end"><Head text="Or keep him" sub="Outdoor seat" /><Keep /></Scene>
  <Scene k="end"><Head text="Titles have a cost" /><EndCard line="Free demo in bio." delay={f2(0.6)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
const f2 = (s: number) => Math.round(s * 30)
