const face = document.querySelector('.dial svg')
const needle = face.querySelector('.needle')
const directions = [...document.querySelectorAll('input[name=b]')]
let pointer = null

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
