import { reactive } from 'vue'
import { officialScripts } from './official.js'
import { parseScript, scriptJson } from './scripts.js'

// Sends a script straight from one device to another. PeerJS's public server only
// brings the two together by the code: https://peerjs.com

// Every app that uses that server shares its IDs
const prefix = 'botc-live-helper-'
// No vowels, so that a code is never a word
const letters = 'BCDFGHJKLMNPQRSTVWXZ'
export const codeLength = 4
export const cleanCode = (text) => text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, codeLength)
const newCode = () => Array.from({ length: codeLength }, () => letters[Math.floor(Math.random() * letters.length)]).join('')

const offline = 'Could not reach the sharing service. Check your connection.'

// Only loaded when someone shares
const loadPeer = async () => (await import('peerjs')).Peer

// Offers a script until `stop` is called. `state` has the code once there is one, how
// many players accepted, and an error to show.
export function share(script) {
  const message = script.edition ? { edition: script.edition } : { id: script.id, json: scriptJson(script) }
  const state = reactive({ code: '', accepted: 0, error: '' })
  let peer = null
  let stopped = false

  async function start() {
    state.error = ''
    const code = newCode()
    let Peer
    try {
      Peer = await loadPeer()
    } catch {
      state.error = offline
      return
    }
    if (stopped) return

    const own = (peer = new Peer(prefix + code, { debug: 0 }))
    own.on('open', () => (state.code = code))
    own.on('connection', (connection) => {
      connection.on('open', () => connection.send(message))
      let accepted = false
      connection.on('data', (data) => {
        if (data !== 'accepted' || accepted) return
        accepted = true
        state.accepted += 1
      })
    })
    // For example when the phone was locked. The code stays the same.
    own.on('disconnected', () => setTimeout(() => own.disconnected && !own.destroyed && own.reconnect(), 2000))
    own.on('error', ({ type }) => {
      if (state.code || stopped) return
      if (type === 'unavailable-id') start()
      else state.error = offline
    })
  }
  start()

  return {
    state,
    retry: start,
    stop() {
      stopped = true
      peer?.destroy()
    },
  }
}

// Turns what the other device sent into { official } or { script }. It can be
// anything, so it goes through the same checks as an imported file.
function read(data) {
  const official = officialScripts.find((s) => s.id === data?.edition)
  if (official) return { official }
  // The same ID each time, so that sharing a script again updates it
  const id = `shared-${String(data?.id).replace(/^shared-/, '').slice(0, 60)}`
  return { script: { id, ...parseScript(data?.json) } }
}

// Asks for the script behind a code, and calls `onScript` or `onError` once
export function join(code, { onScript, onError }) {
  let peer = null
  let connection = null
  let done = false

  function finish(callback, value) {
    if (done) return
    done = true
    clearTimeout(timer)
    if (callback !== onScript) peer?.destroy()
    callback?.(value)
  }
  const unreachable = 'Could not reach the other device. Ask the Storyteller to keep the code on the screen, then try again.'
  const timer = setTimeout(() => finish(onError, unreachable), 20_000)

  loadPeer()
    .then((Peer) => {
      if (done) return
      peer = new Peer({ debug: 0 })
      peer.on('open', () => {
        if (done || connection) return
        connection = peer.connect(prefix + code, { reliable: true })
        connection.on('error', () => finish(onError, unreachable))
        connection.on('data', (data) => {
          let received
          try {
            received = read(data)
          } catch {
            return finish(onError, 'The other device did not send a script that this app can read.')
          }
          finish(onScript, received)
        })
      })
      peer.on('error', ({ type }) =>
        finish(onError, type === 'peer-unavailable' ? `There is no script with the code ${code}. Check the letters.` : offline),
      )
    })
    .catch(() => finish(onError, offline))

  return {
    // Tells the Storyteller, who sees how many players have it
    accept() {
      connection?.send('accepted')
      setTimeout(() => peer?.destroy(), 2000)
    },
    stop() {
      finish()
      peer?.destroy()
    },
  }
}
