// Cards the Storyteller can hold up to a player. Add a string to add a card.
export const cards = [
  'This is your Demon',
  'These are your Demons',
  'These are your Minions',
  'These characters are not in play',
  'You are',
  'This player is',
  'This character selected you',
  'Do you want to use your ability?',
  'Did you nominate today?',
  'Did you vote today?',
  'You are good',
  'You are evil',
]

// Cards with a number to choose: "Select N ..."
export const selectCards = ['player', 'character']
export const selectCounts = [1, 2, 3, 4, 5]

export const selectText = (count, noun) => `Select ${count} ${noun}${count === 1 ? '' : 's'}`
