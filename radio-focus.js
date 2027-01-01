// The radios are fixed and invisible, so keyboard users need their label brought into view.
let keyboard = false
addEventListener('keydown', () => { keyboard = true }, true)
addEventListener('pointerdown', () => { keyboard = false }, true)
document.addEventListener('focusin', event => {
  if (keyboard && event.target.matches('input[type=radio]')) event.target.labels[0].scrollIntoView({block:'nearest', behavior:'instant'})
})
