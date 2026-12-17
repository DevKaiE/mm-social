// Reel: race fatigue, moto 2 carry-over, deep sand (design §9.4, §17.1). No numbers beyond the stated rules.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, Scene, Tween, f } from '../components'

const Bar: React.FC<{ label: string; t: number; v: number; y: number; color: string }> = ({ label, t, v, y, color }) =>
  <div style={{ position: 'absolute', left: 70, right: 160, top: y }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 44, color: C.mut, marginBottom: 12, textTransform: 'uppercase' }}>{label}</div>
    <div style={{ height: 90, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18 }}><div style={{ width: `${Math.min(1, v * t) * 100}%`, height: '100%', background: color, borderRadius: 16 }} /></div>
  </div>
const Legs: React.FC<{ fit: number; unfit: number; label?: string }> = ({ fit, unfit, label = 'legs used up' }) =>
  <Tween dur={f(1.5)}>{(t) => <><Bar label={`Fit rider · ${label}`} t={t} v={fit} y={760} color={C.good} /><Bar label={`Unfit rider · ${label}`} t={t} v={unfit} y={1000} color={C.bad} /></>}</Tween>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Moto 2 is where it's decided" sub="Race fatigue" /></Scene>
  <Scene k="lean" until="snap"><Head text="Every lap costs legs" sub="Moto 1" /><Legs fit={0.3} unfit={0.5} /></Scene>
  <Scene k="snap" until="b1"><Head text="Moto 2 starts tired" color={C.bad} sub="Half the damage carries over" /><Legs fit={0.4} unfit={0.7} /></Scene>
  <Scene k="b1" until="b2"><Head text="Fitness decides who fades" sub="End of moto 2" /><Legs fit={0.45} unfit={0.95} /></Scene>
  <Scene k="b2" until="pay"><Head text="Deep sand doubles it" color={C.warn} sub="Soil changes the race" /><Legs fit={0.75} unfit={1} label="deep sand" /></Scene>
  <Scene k="pay" until="end"><Head text="Fast one or finisher?" color={C.hot} sub="Training week" /></Scene>
  <Scene k="end"><EndCard line="Race fatigue, every lap." delay={f(0.3)} /></Scene>
  <Captions endKey="end" />
</AbsoluteFill>
