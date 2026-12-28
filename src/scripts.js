import { bagRule } from './bag.js'
import { genericArt, teams } from './official.js'

// Reads the official script format, including homebrew characters:
// https://github.com/ThePandemoniumInstitute/botc-release/blob/main/script-schema.json

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const imageUrl = (value) => {
  const url = text(Array.isArray(value) ? value[0] : value)
  return /^(https?:\/\/|data:image\/)/i.test(url) ? url : ''
}

// Older tools write IDs such as "fortune_teller" or "pit-hag"
export const normaliseId = (id) => text(id).toLowerCase().replace(/[^a-z0-9]/g, '')

// What tells the characters of a script apart
export const entryKey = (entry) => normaliseId(entry.id || entry.name)

const idList = (value) => (Array.isArray(value) ? value.map(normaliseId).filter(Boolean) : [])
const nights = ['firstNight', 'otherNight']
const without = (object, keys) => Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key)))

// Turns script JSON into { name, author, logo, firstNight, otherNight, entries },
// or throws an Error with a message for the user. The nights are lists of IDs, and
// empty unless the script has its own order. An entry is { id } for an official
// character. Homebrew also has { name, team, ability, image }, and for each night
// it wakes on a position and a reminder, such as firstNight and firstNightReminder.
// `bag` is its rule from bag.js, if any. `extra` has the fields that this app does
// not use, so that saving the script as a file keeps them.
export function parseScript(json, fallbackName = 'Custom script') {
  let data
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('This is not valid JSON. Export the script as JSON and try again.')
  }
  if (!Array.isArray(data)) throw new Error('This is not a script. The JSON should be a list of characters.')

  const meta = data.find((item) => item?.id === '_meta') ?? {}
  const entries = data
    .filter((item) => item !== meta)
    .map((item) => {
      if (typeof item === 'string') return { id: item }
      const entry = { id: text(item?.id) }
      if (text(item?.name) && text(item?.ability)) {
        entry.name = text(item.name)
        entry.ability = text(item.ability)
        entry.team = text(item.team).toLowerCase()
        entry.image = imageUrl(item.image)
        entry.bag = bagRule(item.special)
        entry.extra = without(item, ['id', 'name', 'ability', 'team', 'image', ...nights.flatMap((n) => [n, `${n}Reminder`])])
        for (const night of nights) {
          if (Number.isFinite(item[night])) entry[night] = item[night]
          entry[`${night}Reminder`] = text(item[`${night}Reminder`])
        }
      }
      return entry
    })
    .filter((entry) => entry.id || entry.name)
  if (!entries.length) throw new Error('This script has no characters.')

  return {
    name: text(meta.name) || fallbackName,
    author: text(meta.author),
    logo: imageUrl(meta.logo),
    firstNight: idList(meta.firstNight),
    otherNight: idList(meta.otherNight),
    extra: without(meta, ['id', 'name', 'author', 'logo', ...nights]),
    entries,
  }
}

// The reverse of parseScript: a script as JSON for other tools and devices
export function scriptJson(script) {
  const meta = { ...script.extra, id: '_meta', name: script.name, author: script.author, logo: script.logo }
  for (const night of nights) if (script[night]?.length) meta[night] = script[night]

  const entries = script.entries.map((entry) => {
    if (!entry.name) return entry.id
    const { extra, bag, ...character } = entry
    // Scripts saved before the app kept `extra` only have the rule
    const special = bag && !extra ? [{ type: 'selection', name: `bag-${bag}` }] : undefined
    return { special, ...extra, ...character, id: entry.id || entryKey(entry) }
  })
  // Leaves out empty texts, which other tools may refuse
  return JSON.stringify([meta, ...entries], (key, value) => (value === '' ? undefined : value), 2)
}

// Steps of the night that belong to no single character
const steps = {
  dusk: { name: 'Dusk', reminder: 'Everyone closes their eyes.' },
  minioninfo: {
    name: 'Minion info',
    team: teams.find((t) => t.id === 'minion'),
    reminder:
      'With 7 or more players: wake all Minions. Show *THIS IS YOUR DEMON* and point to the Demon. If there are several Minions, let them see each other.',
  },
  demoninfo: {
    name: 'Demon info',
    team: teams.find((t) => t.id === 'demon'),
    reminder:
      'With 7 or more players: wake the Demon. Show *THESE ARE YOUR MINIONS* and point to all Minions. Show *THESE CHARACTERS ARE NOT IN PLAY* and 3 good characters that are not in play.',
  },
  dawn: { name: 'Dawn', reminder: 'Wait a moment, then everyone opens their eyes.' },
}

// The steps of `night` ('firstNight' or 'otherNight') for a script's characters
function nightOrder(night, script, characters, nightSheet) {
  const official = nightSheet[night]
  const own = script[night] ?? []

  const waking = characters.flatMap((c) => {
    const inOfficial = official.indexOf(c.id)
    // Homebrew positions count along the official sheet, starting at 1
    const position = inOfficial >= 0 ? inOfficial : c[night] > 0 ? c[night] - 0.5 : -1
    if (position < 0 && !own.includes(c.id)) return []
    return [{ id: c.id, name: c.name, team: c.team, art: c.art, reminder: c[`${night}Reminder`], position, character: c }]
  })
  const general = Object.entries(steps)
    .filter(([id]) => official.includes(id))
    .map(([id, step]) => ({ id, ...step, art: step.team && genericArt(step.team), position: official.indexOf(id) }))

  const order = [...general, ...waking].sort((a, b) => a.position - b.position)
  if (!own.length) return order

  // The script's own order. Whatever it left out, such as characters added later,
  // goes after the step it would follow on the official sheet.
  const listed = own.flatMap((id) => order.find((step) => step.id === id) ?? [])
  const dawn = order.find((step) => step.id === 'dawn')
  if (dawn && !listed.includes(dawn)) listed.push(dawn)
  for (const step of order.filter((s) => !listed.includes(s))) {
    const before = listed.filter((s) => s.position >= 0 && s.position <= step.position)
    const last = before.reduce((a, b) => (b.position >= a.position ? b : a), { position: -1 })
    listed.splice(listed.indexOf(last) + 1, 0, step)
  }
  return listed
}

// Groups a script's characters by team, and lists who wakes in `nights`.
// `unknown` lists what could not be shown.
export function resolveScript(script, { roles, nightSheet }) {
  const unknown = []
  let characters

  if (script.edition) {
    // The built-in scripts leave out Travellers
    characters = roles.filter((role) => role.edition === script.edition && role.team.id !== 'traveller')
  } else {
    const byId = new Map(roles.map((role) => [role.id, role]))
    const seen = new Set()
    characters = script.entries.flatMap((entry) => {
      const key = entryKey(entry)
      if (seen.has(key)) return []
      seen.add(key)

      const official = byId.get(key)
      if (!entry.name) {
        if (!official) unknown.push(entry.id)
        return official ?? []
      }
      const team = teams.find((t) => t.id === entry.team) ?? official?.team
      if (!team) {
        unknown.push(entry.name)
        return []
      }
      return {
        ...entry,
        id: key,
        homebrew: !official,
        team,
        art: entry.image || official?.art || genericArt(team),
        ownArt: Boolean(entry.image),
        bag: entry.bag ?? official?.bag,
        firstNightReminder: entry.firstNightReminder || official?.firstNightReminder,
        otherNightReminder: entry.otherNightReminder || official?.otherNightReminder,
      }
    })
  }

  return {
    unknown,
    // Saved before the app kept wake times, so homebrew is missing from the nights
    outdated: !script.edition && !script.firstNight && characters.some((c) => c.homebrew),
    nights: Object.fromEntries(nights.map((night) => [night, nightOrder(night, script, characters, nightSheet)])),
    teams: teams
      .map((team) => ({ ...team, characters: characters.filter((c) => c.team.id === team.id) }))
      .filter((team) => team.characters.length),
  }
}
