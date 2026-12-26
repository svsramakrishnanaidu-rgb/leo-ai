import test from 'node:test'
import assert from 'node:assert/strict'
import { gateway } from './gateway.mjs'

test('requires authentication, limits input and calls, and strips provider metadata', async t => {
  const token = 't'.repeat(36)
  let calls = 0
  const server = gateway({ token, key: 'fake', send: async (_, init) => {
    calls++
    assert.equal(init.headers.Authorization, 'Bearer fake')
    assert.equal(JSON.parse(init.body).model, 'openai/gpt-oss-120b')
    return Response.json({private: 'hidden', choices:[{message:{content:'ok'}}]})
  } })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const post = (body, auth=token) => fetch('http://127.0.0.1:' + server.address().port + '/api/ai', {
    method: 'POST', headers: {'Content-Type':'application/json', Authorization:'Bearer '+auth},
    body: JSON.stringify(body)
  })
  const body = {messages:[{role:'user',content:'test'}],model:'override'}
  assert.equal((await post(body,'wrong')).status,401)
  assert.equal((await post({messages:[]})).status,400)
  assert.equal((await post('a'.repeat(33000))).status,413)
  assert.equal(calls,0)
  assert.deepEqual(await (await post(body)).json(),{choices:[{message:{content:'ok'}}]})
  for(let i=0;i<17;i++) assert.equal((await post(body)).status,200)
  assert.equal((await post(body)).status,429)
  assert.equal(calls,18)
})
