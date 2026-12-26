import { createServer } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import { pathToFileURL } from 'node:url'

// Bind to loopback behind an authenticated reverse proxy. The proxy supplies
// the service token after validating the browser session.
export function gateway({ key, token, send = fetch, clock = Date.now }) {
  let reset = 0
  let count = 0
  return createServer(async (req, res) => {
    const reply = (status, body = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(body))
    }
    if (req.url !== '/api/ai' || req.method !== 'POST') return reply(404)
    if (!key || !token || token.length < 32) return reply(503)
    const actual = Buffer.from(req.headers.authorization || '')
    const expected = Buffer.from('Bearer ' + token)
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return reply(401)
    if (req.headers['sec-fetch-site'] === 'cross-site') return reply(403)
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return reply(415)
    if (clock() >= reset) { reset = clock() + 60000; count = 0 }
    if (++count > 20) return reply(429)
    let data
    try {
      const chunks = []
      let size = 0
      for await (const part of req) {
        size += part.length
        if (size > 32768) return reply(413)
        chunks.push(part)
      }
      data = JSON.parse(Buffer.concat(chunks).toString())
    } catch { return reply(400) }
    const messages = data?.messages
    if (!Array.isArray(messages) || !messages.length || messages.length > 21 ||
      messages.some(m => !['system', 'user', 'assistant'].includes(m?.role) ||
        typeof m.content !== 'string' || !m.content.trim() || m.content.length > 12000)) return reply(400)
    const json = data.response_format?.type === 'json_object'
    try {
      const upstream = await send('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b', messages: messages.map(({role, content}) => ({role, content})),
          temperature: json ? 0.3 : 0.7, max_tokens: json ? 1600 : 800,
          ...(json ? { response_format: { type: 'json_object' } } : {})
        })
      })
      if (!upstream.ok) return reply(upstream.status === 429 ? 429 : 502)
      const content = (await upstream.json()).choices?.[0]?.message?.content
      if (typeof content !== 'string') return reply(502)
      return reply(200, { choices: [{ message: { content } }] })
    } catch { return reply(502) }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  gateway({key: process.env.GROQ_API_KEY, token: process.env.LEO_PROXY_TOKEN}).listen(8787, '127.0.0.1')
}
