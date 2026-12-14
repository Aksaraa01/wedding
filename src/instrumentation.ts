// Background workers must run on exactly ONE origin.
//
// `startWpSyncWorker` reclaims jobs left in `processing` by the previous process
// and then drains `wp_sync_jobs`; `startProjectCompletionScheduler` sweeps
// projects at WIB midnight; `startReengageWorker` sends CS WhatsApp messages.
// Two live origins would steal each other's jobs and send duplicate messages to
// real customers.
//
// The standby on Fly.io is an env-var-free clone of this app, and Fly injects
// `FLY_APP_NAME` into every machine. The VPS never has that variable (it is set
// neither in `.env.production` nor in `ecosystem.prod.config.js`), so this gate
// is inert in production and cannot be switched on by copying an env file.
// `STANDBY_ORIGIN=1` covers an image run somewhere other than Fly.
const standbyOrigin = process.env.STANDBY_ORIGIN === "1" || Boolean(process.env.FLY_APP_NAME)

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (standbyOrigin) {
      console.log("[standby] background workers disabled on this origin")
      return
    }
    const { startWpSyncWorker } = await import("@/lib/wpSyncWorker")
    // Reclaims jobs left in `processing` by the previous process before the
    // deploy reload, then starts polling. A failure here must not take the app
    // down: the worker is not on any request path.
    startWpSyncWorker().catch((err) => console.error("[wpSync] start failed", err))
    const { startProjectCompletionScheduler } = await import("@/lib/projectCompletion")
    startProjectCompletionScheduler()
    const { startReengageWorker } = await import("@/lib/cs/reengage")
    startReengageWorker()
  }
}
