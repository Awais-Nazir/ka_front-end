// Runs independently of stylesheets and hydration after the embed origin check.
(() => {
  const { origin, color, ink, icon } = document.currentScript.dataset
  if (origin && parent !== window) {
    parent.postMessage({ channel: 'folio-widget', type: 'launcher', color, ink, icon }, origin)
  }
})()
