import { genericArt } from './official'

// Cards the Storyteller can hold up to a player. `art` is optional.
export const cards = [
  { text: 'This is your Demon', art: genericArt('demon') },
  { text: 'These are your Demons', art: genericArt('demon') },
  { text: 'These are your Minions', art: genericArt('minion') },
  { text: 'These characters are not in play', art: genericArt('townsfolk') },
  { text: 'You are', art: genericArt('custom') },
  { text: 'This player is', art: genericArt('custom') },
  { text: 'This character selected you', art: genericArt('custom') },
  { text: 'You are good', art: genericArt('good') },
  { text: 'You are evil', art: genericArt('evil') },
  { text: 'Do you want to use your ability?' },
  { text: 'Did you nominate today?' },
  { text: 'Did you vote today?' },
]

// Cards with a number to choose: "Select N ..."
export const selectCards = ['player', 'character']
export const selectCounts = [1, 2, 3, 4, 5]

export const selectText = (count, noun) => `Select ${count} ${noun}${count === 1 ? '' : 's'}`
