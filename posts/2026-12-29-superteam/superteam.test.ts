import { it } from 'vitest'
import { writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, playSeason, startNextSeason } from '@/test/helpers'
import { playerSeason, findRuleset, riderStandings, riderContract, seatIn, preContractOf } from '@/game/core'
import { moraleBreakdown } from '@/game/people'
it('super', () => {
  const builtIns = builtInPacksOf(gameData)
  const raw = JSON.parse(readFileSync('packs/world-2027-v1.json', 'utf8'))
  if (process.env.SUPER) {
    const T = raw.data.grid.ama.teams, h = T.find((t: any) => t.id === 'honda-hrc-ama').riders['450'], y = T.find((t: any) => t.id === 'star-yamaha').riders['450']
    y.splice(y.indexOf('haiden-deegan'), 1); h.push('haiden-deegan')
  }
  const parsed = parsePack(JSON.stringify(raw), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data, packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset('ama', data).manufacturerIds?.[0]
  const out = process.env.OUT!
  writeFileSync(out, '')
  for (let seed = Number(process.env.FROM); seed <= Number(process.env.TO); seed += 4) {
    let g: any = testGame({ seed, rulesetId: 'ama', ...(mfr && { manufacturerId: mfr }), packs }, data)
    const ids = ['Jett Lawrence', 'Hunter Lawrence', 'Haiden Deegan'].map((n) => (Object.values(g.riders) as any[]).find((r) => r.name === n)!.id)
    const seasons: any[] = []
    let err = null
    const snap = (w: any, id: string) => {
      const r = w.riders[id]; if (!r) return null
      const c: any = riderContract(w, id), t = c && w.teams[c.teamId]
      let b: any = null; try { b = moraleBreakdown(r, t, w, data).map((x: any) => [x.label, Math.round(x.value)]) } catch { /* no main seat */ }
      const seat: any = t && seatIn(t, c.seatId)?.seat, pc: any = preContractOf(w, id)
      return { team: t?.baseName ?? null, rank: seat?.rank ?? null, cls: r.classId, morale: r.morale == null ? null : Math.round(r.morale), sal: c?.salaryPerSeason, con: c, pc: pc && w.teams[pc.teamId]?.baseName, amb: r.ambitions, b }
    }
    try {
      for (let y = 0; y < Number(process.env.YEARS ?? 3); y++) {
        const start = ids.map((i) => snap(g, i))
        if (seed <= 1 && y === 0) console.log(JSON.stringify(Object.values(g.contracts).filter((c: any) => ids.includes(c.riderId))), JSON.stringify(start))
        const end: any = playSeason(g, data), season = playerSeason(end)
        const res: any = {}
        for (const champ of new Set(season.calendar.map((c) => c.championshipId))) {
          const st = riderStandings(season, '450', champ)
          res[champ] = { top: st.slice(0, 5).map((q) => [end.riders[q.id]?.name, q.points]), pos: ids.map((i) => st.find((x) => x.id === i)?.position ?? null) }
        }
        seasons.push({ year: end.year, start, fin: ids.map((i) => snap(end, i)), res })
        g = startNextSeason(end, data).state
      }
      seasons.push({ year: g.year, start: ids.map((i) => snap(g, i)) })
    } catch (e) { err = String((e as Error).stack).slice(0, 400) }
    appendFileSync(out, JSON.stringify({ seed, err, seasons }) + '\n')
  }
}, 30000000)
