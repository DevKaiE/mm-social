import { it } from 'vitest'
import { writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, playSeason, startNextSeason } from '@/test/helpers'
import { playerSeason, findRuleset, riderStandings } from '@/game/core'
import { riderCareerTable } from '@/game/racing'
import { riderRating } from '@/game/people'
import { teamName } from '@/game/teams'
it('sexton', () => {
  const builtIns = builtInPacksOf(gameData)
  const parsed = parsePack(readFileSync('packs/world-2027-v1.json', 'utf8'), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data, packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset('ama', data).manufacturerIds?.[0]
  const out = process.env.OUT!
  writeFileSync(out, '')
  const step = Number(process.env.STEP ?? 4)
  for (let seed = Number(process.env.FROM); seed <= Number(process.env.TO); seed += step) {
    const t0 = performance.now()
    let g = testGame({ seed, rulesetId: 'ama', ...(mfr && { manufacturerId: mfr }), packs }, data)
    const S = Object.values(g.riders).find((r: any) => r.name === 'Chase Sexton')!.id
    const seasons: any[] = []
    let last: any = null, end: any = null, err: string | null = null
    try {
      for (let y = 0; y < 16; y++) {
        end = playSeason(g, data)
        const r = end.riders[S], season = playerSeason(end)
        const res: any = {}
        for (const champ of new Set(season.calendar.map((c) => c.championshipId))) {
          const st = riderStandings(season, '450', champ)
          const team = (id: string) => { for (const x of season.rounds) for (const c of x.classes) { const e = c.entries.find((q) => q.riderId === id); if (e) return end.teams[e.teamId]?.baseName } return null }
          const p = st.find((x) => x.id === S)
          const races = season.rounds.flatMap((x, i) => season.calendar[i].championshipId !== champ ? [] : x.classes.filter((c) => c.classId === '450').map((c) => ({ v: season.calendar[i].venueId, r: c.races.filter((s) => s.sessionId === 'main' || /moto/i.test(s.sessionId) || s.overall).map((s) => [s.sessionId, s.rows.find((q) => q.riderId === S)?.position ?? null, end.riders[s.rows[0].riderId]?.name]) , inj: end.log ? undefined : undefined })))
          res[champ] = { top: st.slice(0, 5).map((q) => [end.riders[q.id]?.name, q.points, team(q.id)]), pos: p?.position ?? null, pts: p?.points ?? null, races: y === 0 ? races : undefined }
        }
        const teamId = season.rounds.flatMap((x) => x.classes.flatMap((c) => c.entries)).find((e) => e.riderId === S)?.teamId
        seasons.push({ year: end.year, age: r.age, team: teamId ? end.teams[teamId]?.baseName : null, tn: teamId ? teamName(end.teams[teamId], data) : null, mf: teamId ? end.teams[teamId]?.manufacturerId : null, rating: Math.round(riderRating(r.attributes, data.balance)), cls: r.classId, res })
        last = riderCareerTable(end, end.player.seriesId, data, S)
        const next = startNextSeason(end, data)
        const ret = next.events.find((e: any) => e.type === 'retired' && e.riderId === S)
        if (ret || !next.state.riders[S]) { const p = riderCareerTable(next.state, end.player.seriesId, data, S); last = p ?? last; seasons.at(-1).left = ret ? 'retired' : 'gone'; break }
        g = next.state
      }
    } catch (e) { err = String((e as Error).stack).slice(0, 400) }
    const riderLines = last && [...last.lines, ...(last.lines.length ? [] : last.current)]
    appendFileSync(out, JSON.stringify({ seed, err, ms: Math.round(performance.now() - t0), seasons, lines: riderLines, preGame: last?.preGame, totals: last?.totals }) + '\n')
  }
}, 30000000)
