// The setup rules for the bag: how many tokens of each team go in

// Players: [Townsfolk, Outsiders, Minions, Demons]. More than 15 join as Travellers.
const table = {
  5: [3, 0, 1, 1],
  6: [3, 1, 1, 1],
  7: [5, 0, 1, 1],
  8: [5, 1, 1, 1],
  9: [5, 2, 1, 1],
  10: [7, 0, 2, 1],
  11: [7, 1, 2, 1],
  12: [7, 2, 2, 1],
  13: [9, 0, 3, 1],
  14: [9, 1, 3, 1],
  15: [9, 2, 3, 1],
}
export const fewestPlayers = 5
export const mostPlayers = 15
export const bagTeams = ['townsfolk', 'outsider', 'minion', 'demon']

// Characters whose player must not see their token, or who have no player. A token
// of this team goes in the bag instead.
const swaps = { drunk: 'townsfolk', marionette: 'townsfolk', lunatic: 'demon', lilmonsta: 'minion' }

// Reads the script format's `special` list: 'disabled' stays out of the bag, and
// 'duplicate' can go in more than once
export const bagRule = (special) =>
  ['disabled', 'duplicate'].find(
    (rule) => Array.isArray(special) && special.some((s) => s?.type === 'selection' && s.name === `bag-${rule}`),
  )

// Checks `picks`, a list of { character, count }, for a number of players
export function checkBag(players, picks) {
  const targets = Object.fromEntries(bagTeams.map((team, i) => [team, table[players][i]]))
  const counts = Object.fromEntries(bagTeams.map((team) => [team, 0]))
  const notes = []
  let tokens = 0
  // True when a character leaves the numbers up to the Storyteller
  let flexible = false

  for (const { character, count } of picks) {
    const { id, name, ability, team } = character
    if (!(team.id in counts)) continue
    counts[team.id] += count

    const swap = swaps[id]
    if (swap || character.bag === 'disabled') {
      if (swap) targets[swap] += 1
      else flexible = true
      const extra = { townsfolk: 'Townsfolk ', minion: 'Minion ', demon: 'Demon ' }[swap] ?? ''
      notes.push({ name, text: `stays out of the bag. Put in 1 extra ${extra}token instead.` })
      continue
    }
    tokens += count

    // Abilities end with their effect on setup, such as [+2 Outsiders]
    const effect = ability.match(/\[([^\]]+)\]\s*$/)?.[1]
    if (!effect) continue
    notes.push({ name, text: effect })
    const change = effect.match(/^([+-]\d+) (Outsider|Minion)s?$/)
    if (change) {
      targets[change[2].toLowerCase()] += Number(change[1])
      targets.townsfolk -= Number(change[1])
    } else if (effect === 'No Demon') {
      targets.townsfolk += targets.demon
      targets.demon = 0
    } else flexible = true
  }
  // There cannot be fewer than none, for example with the Vigormortis at 7 players
  for (const team of ['outsider', 'minion']) {
    if (targets[team] < 0) {
      targets.townsfolk += targets[team]
      targets[team] = 0
    }
  }
  return { targets, counts, notes, tokens, flexible }
}

// Night order steps to hide when only `picks` are in play
export function stepsNotInPlay(players, picks, nights) {
  const inPlay = new Set(picks.map((pick) => pick.character.id))
  // The evil team only meets with 7 or more players, and never around Lil' Monsta
  const evilMeets = players >= 7 && !inPlay.has('lilmonsta')
  const steps = Object.values(nights).flat()
  return [...new Set(steps.filter((s) => (s.character ? !inPlay.has(s.id) : s.team && !evilMeets)).map((s) => s.id))]
}
