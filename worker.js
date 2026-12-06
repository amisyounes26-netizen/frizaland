import { onRequestPost as createChild } from './functions/api/create-child'

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/create-child' && request.method === 'POST') return createChild({ request, env })
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 })
  },
}
