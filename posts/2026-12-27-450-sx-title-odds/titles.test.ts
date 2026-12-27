import { it } from 'vitest'
import { writeFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, playSeason } from '@/test/helpers'
import { playerSeason, findRuleset, riderStandings } from '@/game/core'

it('titles', () => {
  const builtIns = builtInPacksOf(gameData)
  const parsed = parsePack(readFileSync('packs/world-2027-v1.json', 'utf8'), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data
  const packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset('ama', data).manufacturerIds?.[0]
  const out: unknown[] = []
  for (let seed = 1; seed <= Number(process.env.SEEDS ?? 40); seed++) {
    const end = playSeason(testGame({ seed, rulesetId: 'ama', ...(mfr && { manufacturerId: mfr }), ...(packs && { packs }) }, data), data)
    const season = playerSeason(end)
    const res: Record<string, unknown> = {}
    for (const champ of new Set(season.calendar.map((c) => c.championshipId))) {
      const st = riderStandings(season, '450', champ)
      if (st.length) res[champ] = st.slice(0, 3).map((r) => [end.riders[r.id]?.name, r.points])
    }
    out.push({ seed, rounds: season.calendar.length, res })
  }
  writeFileSync('/tmp/titles.json', JSON.stringify(out))
}, 3000000)
