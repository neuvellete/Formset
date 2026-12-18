// A Home Screen launch always goes directly to the planner. Avoid assuming
// that iOS transfers storage or offline files from the Safari tab.
(() => {
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches
  const welcome = document.getElementById('iosWelcome')
  const app = document.getElementById('app')
  const status = document.getElementById('iosStatus')
  const guide = location.hash === '#install'
  let skipped = false
  try { skipped = sessionStorage.getItem('formset_preview') === '1' } catch {}
  function showInstructions(show) {
    welcome.hidden = !show
    app.hidden = show
    window.scrollTo(0,0)
  }
  showInstructions(!standalone && (guide || (!state.profile && !skipped)))
  document.getElementById('iosOpen').addEventListener('click', () => {
    try { sessionStorage.setItem('formset_preview','1') } catch {}
    if (guide) history.replaceState(null,'',location.pathname)
    showInstructions(false)
  })
  function report(ready) {
    if(status.dataset.iosOffline === 'ready')return
    status.dataset.iosOffline = ready ? 'ready' : 'unavailable'
    status.textContent = ready ? 'Offline files ready on this device' : 'Offline files unavailable. Reopen online to try again.'
    if(standalone && (first || !ready))toast(ready ? 'Formset is ready offline' : status.textContent)
  }
  let first = true
  if(!('serviceWorker' in navigator) || !isSecureContext) return report(false)
  const workers = navigator.serviceWorker
  first = !workers.controller
  const timeout = setTimeout(()=>report(false),30000)
  async function enableOffline() {
    try {
      if(!workers.controller) await workers.register('./sw.js',{scope:'./',updateViaCache:'none'})
      const registration = await workers.ready
      if(registration.scope !== new URL('./',location.href).href) throw Error('Unexpected scope')
      // The worker activates only after every core file has been verified.
      report(true)
    } catch { report(false) }
    finally {clearTimeout(timeout)}
  }
  enableOffline()
})()
