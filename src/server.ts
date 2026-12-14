import handler from '@tanstack/react-start/server-entry'

// Wokwise runs entirely in the browser: lessons, quizzes, cook-along timers,
// and progress all live on the client. The server only renders and serves the app.
export default {
  // Keep the optional Worker env parameter so the unused template module types
  // stay valid; the product itself needs no server-side bindings.
  async fetch(request: Request, _env?: unknown): Promise<Response> {
    return await handler.fetch(request)
  },
}
