import { nextTick, onMounted, onUnmounted } from 'vue'

const rotate = (angle) => `perspective(1200px) rotateY(${angle}deg)`

// Turns the .content of a dialog over like a card, following the finger.
// `canGo(step)` says if there is a card that way, and `go(step)` shows it: 1 is the
// next card, on a swipe to the left, and -1 the previous one. Returns the listeners
// for the dialog.
export function useSwipe(canGo, go) {
  let drag = null
  let swiped = false
  // True while the old card turns away
  let leaving = false
  let animation = null
  let mounted = true

  const content = () => document.querySelector('dialog[open] .content')

  // Resolves when done, or when something else takes over
  function turn(from, to, easing) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    animation?.cancel()
    content().style.transform = to ? rotate(to) : ''
    animation = content().animate([{ transform: rotate(from) }, { transform: rotate(to) }], {
      duration: still ? 0 : 60 + Math.abs(to - from) * 1.6,
      easing,
    })
    return animation.finished.catch(() => {})
  }

  async function flip(step, from = 0) {
    if (leaving || !canGo(step)) return
    leaving = true
    await turn(from, step * -90, 'ease-in')
    leaving = false
    if (!mounted) return
    go(step)
    await nextTick()
    content().closest('dialog').scrollTop = 0
    turn(step * 90, 0, 'ease-out')
  }

  function pointerdown(event) {
    if (!event.isPrimary || event.button) return
    swiped = false
    drag = { x: event.clientX, y: event.clientY, time: event.timeStamp, angle: 0 }
  }

  function pointermove(event) {
    if (!drag || leaving || !event.isPrimary) return
    const x = event.clientX - drag.x
    if (!swiped) {
      if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(event.clientY - drag.y)) return
      swiped = true
      event.currentTarget.setPointerCapture(event.pointerId)
      animation?.cancel()
    }
    // Barely gives way when there is no card on that side
    const angle = (x / content().offsetWidth) * (canGo(x < 0 ? 1 : -1) ? 110 : 20)
    drag.angle = Math.max(-80, Math.min(80, angle))
    content().style.transform = rotate(drag.angle)
  }

  function pointerup(event) {
    if (!drag || !event.isPrimary) return
    const { x, time, angle } = drag
    drag = null
    if (!swiped || leaving) return
    const distance = event.clientX - x
    const step = distance < 0 ? 1 : -1
    const quick = Math.abs(distance) > 30 && Math.abs(distance) / (event.timeStamp - time) > 0.4
    const far = Math.abs(distance) > content().offsetWidth * 0.25
    if (event.type === 'pointerup' && canGo(step) && (quick || far)) flip(step, angle)
    else turn(angle, 0, 'ease-out')
  }

  // A mouse also clicks after a swipe, which would close the card. Keys have no `detail`.
  function clickCapture(event) {
    if (swiped && event.detail) event.stopImmediatePropagation()
  }

  function keydown(event) {
    if (event.key === 'ArrowRight') flip(1)
    if (event.key === 'ArrowLeft') flip(-1)
  }
  onMounted(() => window.addEventListener('keydown', keydown))
  onUnmounted(() => {
    mounted = false
    window.removeEventListener('keydown', keydown)
  })

  return { pointerdown, pointermove, pointerup, pointercancel: pointerup, clickCapture }
}
