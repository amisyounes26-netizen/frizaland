import { onRequestPost as childLogin } from './functions/api/child-login'
import { onRequestPost as createChild } from './functions/api/create-child'

const routes = { '/api/child-login': childLogin, '/api/create-child': createChild }

export default {
  async fetch(request, env) {
    const handler = routes[new URL(request.url).pathname]
    if (handler && request.method === 'POST') return handler({ request, env })
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 })
  },
}
