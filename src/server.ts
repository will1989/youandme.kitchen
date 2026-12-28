import handler from '@tanstack/react-start/server-entry'

// You & Me Kitchen runs entirely in the browser: lessons, quizzes, cook-along timers,
// and progress all live on the client. The server only renders and serves the app.
export default {
  async fetch(request: Request): Promise<Response> {
    return await handler.fetch(request)
  },
}
