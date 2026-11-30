export const toastEvent = 'educontrol:toast'

export function showToast(message, type = 'success') {
  window.dispatchEvent(
    new CustomEvent(toastEvent, {
      detail: { message, type },
    }),
  )
}
