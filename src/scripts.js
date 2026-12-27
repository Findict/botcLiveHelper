import { genericArt, teams } from './official.js'

// Reads the official script format, including homebrew characters:
// https://github.com/ThePandemoniumInstitute/botc-release/blob/main/script-schema.json

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const imageUrl = (value) => {
  const url = text(Array.isArray(value) ? value[0] : value)
  return /^(https?:\/\/|data:image\/)/i.test(url) ? url : ''
}

// Older tools write IDs such as "fortune_teller" or "pit-hag"
const normaliseId = (id) => text(id).toLowerCase().replace(/[^a-z0-9]/g, '')

// Turns script JSON into { name, author, logo, entries }, or throws an Error
// with a message for the user. An entry is { id } for an official character,
// or { id, name, team, ability, image } for homebrew.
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
      }
      return entry
    })
    .filter((entry) => entry.id || entry.name)
  if (!entries.length) throw new Error('This script has no characters.')

  return { name: text(meta.name) || fallbackName, author: text(meta.author), logo: imageUrl(meta.logo), entries }
}

// Groups a script's characters by team. `unknown` lists what could not be shown.
export function resolveScript(script, roles) {
  const unknown = []
  let characters

  if (script.edition) {
    // The built-in scripts leave out Travellers
    characters = roles.filter((role) => role.edition === script.edition && role.team.id !== 'traveller')
  } else {
    const byId = new Map(roles.map((role) => [role.id, role]))
    const seen = new Set()
    characters = script.entries.flatMap((entry) => {
      const key = normaliseId(entry.id || entry.name)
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
        id: key,
        name: entry.name,
        ability: entry.ability,
        team,
        art: entry.image || official?.art || genericArt(team),
        ownArt: Boolean(entry.image),
      }
    })
  }

  return {
    unknown,
    teams: teams
      .map((team) => ({ ...team, characters: characters.filter((c) => c.team.id === team.id) }))
      .filter((team) => team.characters.length),
  }
}
