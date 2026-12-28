// Reel: can Chase Sexton beat the Lawrences in 2027? (world 2027 pack, AMA rules, 100 Supercross seasons, seeds 1-100;
// the season he leads into the last race = seed 78). data/season.json comes straight from the simulated seasons.
import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, LineChart, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import d from '../data/season.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const PLACES = Object.entries(d.hist).map(([p, n]) => ({ p: Number(p), n }))
const mid = PLACES.filter(({ p }) => p >= 5 && p <= 10).reduce((s, { n }) => s + n, 0)
// Every season's finish, shuffled in a fixed order, so the columns grow together.
const ORDER = PLACES.flatMap(({ p, n }) => Array.from({ length: n }, (_, i) => ({ p, i }))).map((x, k) => ({ ...x, o: (k * 37) % d.seasons })).sort((a, b) => a.p - b.p || a.o - b.o)
  .map((x, _, all) => ({ ...x, i: all.filter((y) => y.p === x.p && y.o < x.o).length }))

/** One dot per season, stacked on the championship place he finished in. */
const Finishes: React.FC<{ full?: boolean }> = ({ full }) => {
  const fr = useCurrentFrame(), p = useIn(f(0.4)), W = 56.6
  return <div style={{ position: 'absolute', left: 74, top: 640, width: 850, height: 700 }}>
    {full && <div style={{ position: 'absolute', top: 0, left: 0, display: 'flex', alignItems: 'center', gap: 26, opacity: p }}>
      <div style={{ ...BC, fontSize: 150, lineHeight: 0.85, color: C.hot }}>{mid}</div><div style={{ ...BA, fontSize: 42, lineHeight: 1.15, color: C.fg }}>of {d.seasons} seasons<br /><span style={{ color: C.mut }}>5th to 10th</span></div></div>}
    {ORDER.map(({ p: place, i, o }) => {
      const t = full ? 1 : interpolate(fr, [6 + o * 1.05, 14 + o * 1.05], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
      const hot = place >= 5 && place <= 10
      return <div key={o} style={{ position: 'absolute', left: (place - 1) * W + 12, bottom: 70 + i * 29 + (1 - t) * 260, width: 32, height: 23, borderRadius: 12, opacity: t, background: full && !hot ? C.line : C.hot }} />
    })}
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 58, height: 3, background: C.line }} />
    {PLACES.map(({ p: place }) => <div key={place} style={{ position: 'absolute', left: (place - 1) * W, width: W, bottom: 8, textAlign: 'center', ...BC, fontSize: 38, color: place === 1 ? C.fg : C.mut }}>{place}</div>)}
    <div style={{ position: 'absolute', left: 0, bottom: -30, ...BA, fontSize: 30, color: C.mut }}>Championship finish, one dot per season</div>
  </div>
}

const Table: React.FC<{ rows: typeof d.final }> = ({ rows }) => <>{rows.slice(0, 4).map((r, i) => <Row key={r.name} pos={i + 1} name={r.name} sub={r.team} colors={r.colors} value={r.pts} diff={i ? r.pts - rows[0].pts : undefined} y={650 + i * 170} />)}</>

/** Sexton's points gap to Hunter Lawrence, drawn from round `a` to round `b` (0-based). */
const Gap: React.FC<{ a: number; b: number; dur: number; note: string }> = ({ a, b, dur, note }) => <Tween from={a} to={b} dur={dur}>{(u) => {
  const i = Math.min(b, Math.round(u)), v = d.gap[i]
  return <>
    <div style={{ position: 'absolute', left: 74, top: 590, display: 'flex', alignItems: 'center', gap: 28 }}>
      <div style={{ ...BC, fontSize: 170, lineHeight: 0.85, color: v >= 0 ? C.hot : C.bad, minWidth: 190 }}>{v > 0 ? '+' : '−'}{Math.abs(v)}</div>
      <div style={{ ...BA, fontSize: 40, lineHeight: 1.2, color: C.fg }}>points to Hunter<br /><span style={{ color: C.mut }}>{note}</span></div>
    </div>
    <LineChart values={d.gap} from={0} upTo={u} min={-52} max={16} top={780} zeroLabel="" color={() => (v >= 0 ? C.hot : C.bad)} />
  </>
}}</Tween>

const Odds: React.FC = () => {
  const p = useIn(4), q = useIn(f(2))
  const rows = [...d.champs, ['Chase Sexton', d.hist['1']]] as [string, number][]
  return <div style={{ position: 'absolute', left: 74, top: 640, width: 850 }}>
    {rows.map(([n, v], i) => { const me = i === rows.length - 1
      return <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 20, height: 96, marginTop: me ? 26 : 0, paddingTop: me ? 26 : 0, borderTop: me ? `3px solid ${C.line}` : 'none' }}>
        <div style={{ ...BA, fontSize: 42, color: me ? C.hot : C.fg, width: 330 }}>{n}</div>
        <div style={{ height: 52, borderRadius: 10, width: Math.max(v ? 8 : 0, (v / 62) * 380 * p), background: i ? C.mut : C.hot }} />
        <div style={{ ...BC, fontSize: 68, color: me ? C.hot : C.fg }}>{v}</div>
        {me && <div style={{ ...BA, fontSize: 38, color: C.mut, opacity: q, marginLeft: 10 }}>usual finish: 7th</div>}
      </div> })}
  </div>
}

const len = (a: string, b: string) => f(LINES[b].start - LINES[a].start)

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Sexton vs the Lawrences" sub="Supercross 2027 · 100 seasons" /><Finishes /></Scene>
  <Scene k="lean" until="snap"><Head text="Fifth to tenth" sub="450 Supercross" /><Finishes full /></Scene>
  <Scene k="snap" until="b1"><Head text="Leading. One race left." color={C.hot} sub="Season 78 of 100" /><Table rows={d.denver} /></Scene>
  <Scene k="b1" until="b2"><Head text="49 points down" color={C.bad} sub="How he got there" /><Gap a={0} b={7} dur={len('b1', 'b2') - 45} note="before Daytona" /></Scene>
  <Scene k="b2" until="b3"><Head text="Wins Denver" color={C.hot} sub="Round 16 of 17" /><Gap a={7} b={15} dur={len('b2', 'b3') - 14} note="after Denver" /></Scene>
  <Scene k="b3" until="b4"><Head text="Salt Lake City" sub="Last race" /><Gap a={15} b={16} dur={len('b3', 'b4') - 14} note="Hunter 2nd, Chase 7th" /></Scene>
  <Scene k="b4" until="pay"><Head text="Lost by one point" color={C.bad} sub="Final standings" /><Table rows={d.final} /></Scene>
  <Scene k="pay" until="end"><Head text="0 titles in 100" sub="Supercross titles won" /><Odds /></Scene>
  <Scene k="end"><EndCard line="Where do you have Chase?" /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
