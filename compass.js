const face = document.querySelector('.dial svg')
const needle = face.querySelector('.needle')
const directions = [...document.querySelectorAll('input[name=b]')]
let pointer = null

// The home page needle makes one slow lap, then rests. Any interaction ends it.
const panel = document.querySelector('.cmp')
const find = panel.querySelector('.find')
let timer = null, step = 0, hovering = false
function tick() {
  if (hovering || document.hidden) return
  step += 1
  directions[step % 4].checked = true
  needle.style.transform = 'rotate(' + step * 90 + 'deg)'
  if (step === 4) setTimeout(stopTour, 1000)
}
function stopTour() {
  if (!panel.classList.contains('auto')) return
  clearInterval(timer)
  needle.style.transition = 'none'
  needle.style.removeProperty('transform')
  needle.getBoundingClientRect()
  needle.style.removeProperty('transition')
  panel.classList.remove('auto')
  find.setAttribute('aria-live', 'polite')
}
if ('auto' in panel.dataset && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  panel.classList.add('auto')
  find.setAttribute('aria-live', 'off')
  panel.addEventListener('pointerdown', stopTour, true)
  panel.addEventListener('focusin', stopTour)
  panel.addEventListener('pointerover', event => { hovering = event.pointerType === 'mouse' })
  panel.addEventListener('pointerleave', () => { hovering = false })
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting || !panel.classList.contains('auto')) return
    observer.disconnect()
    timer = setInterval(tick, 4000)
  }, {threshold: .6}).observe(face)
}

function rotate(event) {
  const box = face.getBoundingClientRect()
  const x = event.clientX - box.left - box.width / 2
  const y = event.clientY - box.top - box.height / 2
  if (Math.hypot(x, y) < 6) return
  const degrees = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360
  needle.style.transform = 'rotate(' + (degrees > 315 ? degrees - 360 : degrees) + 'deg)'
  directions[Math.round(degrees / 90) % 4].checked = true
}

face.addEventListener('pointerdown', event => {
  if (pointer !== null || event.button !== 0) return
  pointer = event.pointerId
  face.setPointerCapture(pointer)
  face.classList.add('dragging')
  rotate(event)
})
face.addEventListener('pointermove', event => {
  if (event.pointerId === pointer) rotate(event)
})
face.addEventListener('lostpointercapture', event => {
  if (event.pointerId !== pointer) return
  pointer = null
  face.classList.remove('dragging')
  needle.style.removeProperty('transform')
  directions.find(input => input.checked).focus({preventScroll:true})
})
for (const input of directions) {
  input.addEventListener('keydown', event => {
    const index = ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(event.key)
    if (index < 0) return
    event.preventDefault()
    directions[index].checked = true
    directions[index].focus({preventScroll:true})
  })
}

// The radios are fixed and invisible, so keyboard users need their label brought into view.
let keyboard = false
addEventListener('keydown', () => { keyboard = true }, true)
addEventListener('pointerdown', () => { keyboard = false }, true)
document.addEventListener('focusin', event => {
  if (keyboard && event.target.matches('input[type=radio]')) event.target.labels[0].scrollIntoView({block:'nearest', behavior:'instant'})
})
