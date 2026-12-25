// Generic data-driven reel: scenes and riders come from src/data/gen.json (numbers from the sim, storyfinder).
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Row, Scene, Tween, f } from '../components'
import d from '../data/gen.json'

type Rider = { name: string; team: string; nat: string; age: number; colors: { primary: string; secondary: string }; p: (number | null)[] }
type Spec = { k: string; until?: string; head: string; sub?: string; hot?: boolean; table?: { ids: number[]; round: number; toRound?: number }; big?: { n: number; label: string }; cmp?: { l: string; a: string; b: string }[]; heads?: string[]; range?: { l: string; lo: number; hi: number; t: string; hot?: boolean }[]; bars?: { l: string; v: number; t: string; hot?: boolean }[]; card?: { title: string; text: string; answers: string[]; pick?: number; outcome?: string }; steps?: { l: string; on?: boolean }[] }
const R = d.riders as Rider[]
const S = d.scenes as Spec[]

const Table: React.FC<{ ids: number[]; round: number; toRound?: number; t?: number; top?: number }> = ({ ids, round, toRound, t = 0, top = 760 }) => {
  const at = (a: (number | null)[], r: number) => a[Math.min(r, a.length - 1)] ?? 0
  const rows = ids.map((i) => ({ ...R[i], v: at(R[i].p, round) + (toRound !== undefined ? (at(R[i].p, toRound) - at(R[i].p, round)) * t : 0) })).sort((a, b) => b.v - a.v)
  return <>{rows.map((s, i) => <Row key={s.name} pos={i + 1} name={s.name.trim()} sub={`${s.team} · ${s.nat} · ${s.age}`} colors={s.colors} value={Math.round(s.v)} diff={Math.round(s.v - rows[0].v)} y={top + i * 175} />)}</>
}
const Big: React.FC<{ n: number; label: string }> = ({ n, label }) => <div style={{ position: 'absolute', top: 700, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 300, lineHeight: 0.85, color: C.hot }}><Count to={n} dur={18} /></div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 64, color: C.fg }}>{label}</div></div>
const Cmp: React.FC<{ rows: { l: string; a: string; b: string }[]; heads?: string[] }> = ({ rows, heads = ['2027', '2026'] }) => <div style={{ position: 'absolute', top: 700, left: 80, right: 140 }}>
  <div style={{ display: 'flex', fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut, padding: '0 0 16px' }}><div style={{ flex: 1 }} /><div style={{ width: 230, textAlign: 'center' }}>{heads[0]}</div><div style={{ width: 230, textAlign: 'center' }}>{heads[1]}</div></div>
  {rows.map((r) => <div key={r.l} style={{ display: 'flex', alignItems: 'center', background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, marginBottom: 16, padding: '26px 28px', fontFamily: 'Barlow', fontWeight: 600, fontSize: 46, color: C.fg }}><div style={{ flex: 1 }}>{r.l}</div><div style={{ width: 230, textAlign: 'center', fontFamily: 'BC', fontWeight: 800, fontSize: 72, color: C.hot }}>{r.a}</div><div style={{ width: 230, textAlign: 'center', fontFamily: 'BC', fontWeight: 800, fontSize: 72, color: C.mut }}>{r.b}</div></div>)}
</div>

const Bars: React.FC<{ rows: { l: string; v: number; t: string; hot?: boolean }[] }> = ({ rows }) => <div style={{ position: 'absolute', top: 700, left: 80, right: 140 }}>
  {rows.map((r) => <div key={r.l} style={{ marginBottom: 44 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Barlow', fontWeight: 600, fontSize: 48, color: C.fg, marginBottom: 12 }}><div>{r.l}</div><div style={{ fontFamily: 'BC', fontWeight: 800, color: r.hot ? C.hot : C.mut }}>{r.t}</div></div>
    <div style={{ height: 44, borderRadius: 22, background: C.card, border: `2px solid ${C.line}` }}><Tween dur={f(1)}>{(t) => <div style={{ height: '100%', width: `${r.v * 100 * t}%`, borderRadius: 22, background: r.hot ? C.hot : C.mut }} />}</Tween></div></div>)}
</div>
const Range: React.FC<{ rows: { l: string; lo: number; hi: number; t: string; hot?: boolean }[] }> = ({ rows }) => <div style={{ position: 'absolute', top: 700, left: 80, right: 140 }}>
  {rows.map((r) => <div key={r.l} style={{ marginBottom: 50 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Barlow', fontWeight: 600, fontSize: 48, color: C.fg, marginBottom: 12 }}><div>{r.l}</div><div style={{ fontFamily: 'BC', fontWeight: 800, color: r.hot ? C.hot : C.mut }}>{r.t}</div></div>
    <div style={{ position: 'relative', height: 44, borderRadius: 22, background: C.card, border: `2px solid ${C.line}` }}><Tween dur={f(1)}>{(t) => <div style={{ position: 'absolute', top: 0, height: '100%', left: `${(50 - (50 - r.lo) * t)}%`, width: `${(r.hi - r.lo) * t}%`, minWidth: 8, borderRadius: 22, background: r.hot ? C.hot : C.mut }} />}</Tween></div></div>)}
</div>
const Card: React.FC<NonNullable<Spec['card']>> = ({ title, text, answers, pick, outcome }) => <div style={{ position: 'absolute', top: 660, left: 80, right: 140, background: C.card, border: `2px solid ${C.line}`, borderRadius: 28, padding: 44 }}>
  <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 64, color: C.fg, lineHeight: 1.05 }}>{title}</div>
  <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 40, color: C.mut, margin: '20px 0 34px', lineHeight: 1.25 }}>{text}</div>
  {answers.map((a, i) => <div key={a} style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 44, color: pick === i ? C.bg : C.fg, background: pick === i ? C.hot : 'transparent', border: `2px solid ${pick === i ? C.hot : C.line}`, borderRadius: 18, padding: '22px 28px', marginBottom: 16 }}>{a}</div>)}
  {outcome && <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.warn, marginTop: 24 }}>{outcome}</div>}
</div>
const Steps: React.FC<{ rows: { l: string; on?: boolean }[] }> = ({ rows }) => <div style={{ position: 'absolute', top: 700, left: 80, right: 140 }}>
  {rows.map((r, i) => <div key={r.l} style={{ display: 'flex', alignItems: 'center', gap: 28, background: C.card, border: `2px solid ${r.on ? C.hot : C.line}`, borderRadius: 18, marginBottom: 18, padding: '30px 30px', fontFamily: 'Barlow', fontWeight: 600, fontSize: 46, color: r.on ? C.fg : C.mut }}><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 64, color: r.on ? C.hot : C.mut, width: 60 }}>{i + 1}</div>{r.l}</div>)}
</div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  {S.map((s) => <Scene key={s.k} k={s.k} until={s.until}>
    <Head text={s.head} sub={s.sub} color={s.hot ? C.hot : C.fg} />
    {s.table && (s.table.toRound !== undefined ? <Tween dur={f(3)}>{(t) => <Table {...s.table!} t={t} />}</Tween> : <Table {...s.table} />)}
    {s.big && <Big {...s.big} />}
    {s.cmp && <Cmp rows={s.cmp} heads={s.heads} />}
    {s.range && <Range rows={s.range} />}
    {s.bars && <Bars rows={s.bars} />}
    {s.card && <Card {...s.card} />}
    {s.steps && <Steps rows={s.steps} />}
  </Scene>)}
  <Scene k="end"><Head text="Run your own season" sub="Free demo" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
