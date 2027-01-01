import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'

// Runs the real API against a small fake Supabase that records every request.
const ALICE_ID = '11111111-1111-4111-8111-111111111111'
const BOB_ID = '22222222-2222-4222-8222-222222222222'
const USERS = {
    'alice-token': { id: ALICE_ID, email: 'alice@example.com', aud: 'authenticated' },
    'bob-token': { id: BOB_ID, email: 'bob@example.com', aud: 'authenticated' },
}

let calls = []
let rows = []
let api
let baseUrl

const fakeSupabase = http.createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const url = new URL(req.url, 'http://fake')
    const token = req.headers.authorization?.replace('Bearer ', '')
    calls.push({ method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), token, body: body ? JSON.parse(body) : null })

    const reply = (status, data) => {
        res.writeHead(status, { 'Content-Type': 'application/json' })
        res.end(data === undefined ? '' : JSON.stringify(data))
    }

    if (url.pathname === '/auth/v1/user' && req.method === 'GET') {
        return USERS[token] ? reply(200, USERS[token]) : reply(403, { code: 403, error_code: 'bad_jwt', msg: 'invalid JWT' })
    }
    if (url.pathname.startsWith('/auth/v1/admin/users/')) return reply(200, { id: url.pathname.split('/').pop() })
    if (url.pathname === '/auth/v1/logout') return reply(204)
    if (url.pathname === '/auth/v1/recover') return reply(200, {})
    if (url.pathname === '/rest/v1/diagnoses') return reply(200, rows)
    return reply(404, { msg: `Unexpected request: ${req.method} ${url.pathname}` })
})

const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server.address().port)))

before(async () => {
    process.env.SUPABASE_URL = `http://127.0.0.1:${await listen(fakeSupabase)}`
    process.env.SUPABASE_ANON_KEY = 'anon-key'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key'
    process.env.CLIENT_URL = 'https://client.example/'
    delete process.env.HF_TOKEN
    const { default: app } = await import('../app.js')
    api = http.createServer(app)
    baseUrl = `http://127.0.0.1:${await listen(api)}`
})

after(() => {
    for (const server of [api, fakeSupabase]) {
        server?.close()
        server?.closeAllConnections()
    }
})

beforeEach(() => {
    calls = []
    rows = []
})

async function request(method, path, { token, body } = {}) {
    const res = await fetch(baseUrl + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    })
    return { status: res.status, data: await res.json() }
}

const databaseCalls = () => calls.filter(c => c.path.startsWith('/rest/'))
const adminCalls = () => calls.filter(c => c.path.startsWith('/auth/v1/admin/'))

const PRIVATE_ROUTES = [
    ['GET', '/api/auth/me'],
    ['POST', '/api/auth/logout'],
    ['PUT', '/api/auth/profile'],
    ['POST', '/api/auth/change-password'],
    ['DELETE', '/api/auth/history'],
    ['DELETE', '/api/auth/account'],
    ['POST', '/api/diagnose'],
    ['POST', '/api/diagnose/save'],
    ['GET', '/api/diagnoses'],
    ['PUT', '/api/diagnoses/some-id'],
    ['DELETE', '/api/diagnoses/some-id'],
]

for (const [method, path] of PRIVATE_ROUTES) {
    test(`${method} ${path} rejects missing and invalid tokens`, async () => {
        const body = method === 'GET' ? undefined : { userId: ALICE_ID, displayName: 'x', note: 'x', imageUrl: 'x' }
        assert.equal((await request(method, path, { body })).status, 401)
        assert.equal((await request(method, path, { body, token: 'forged' })).status, 401)
        assert.deepEqual(databaseCalls(), [])
        assert.deepEqual(adminCalls(), [])
    })
}

test('a user only reads their own history', async () => {
    rows = [{ id: 'd1' }]
    const { status, data } = await request('GET', '/api/diagnoses?filter=healthy', { token: 'bob-token' })
    assert.equal(status, 200)
    assert.deepEqual(data.data, rows)
    assert.equal(databaseCalls()[0].query.user_id, `eq.${BOB_ID}`)
    assert.equal(databaseCalls()[0].query.type, 'eq.healthy')
})

test('an unknown history filter is ignored', async () => {
    await request('GET', '/api/diagnoses?filter=anything', { token: 'bob-token' })
    assert.equal(databaseCalls()[0].query.type, undefined)
})

test('a user ID in the request body never overrides the logged-in user', async () => {
    const token = 'bob-token'
    await request('PUT', '/api/diagnoses/d1', { token, body: { userId: ALICE_ID, note: 'hi' } })
    await request('DELETE', '/api/diagnoses/d1', { token, body: { userId: ALICE_ID } })
    await request('DELETE', '/api/auth/history', { token, body: { userId: ALICE_ID } })
    await request('DELETE', '/api/auth/account', { token, body: { userId: ALICE_ID } })
    await request('PUT', '/api/auth/profile', { token, body: { userId: ALICE_ID, displayName: 'Bob' } })

    assert.equal(databaseCalls().length, 4)
    for (const call of databaseCalls()) assert.equal(call.query.user_id, `eq.${BOB_ID}`)
    assert.deepEqual(adminCalls().map(c => `${c.method} ${c.path}`), [
        `DELETE /auth/v1/admin/users/${BOB_ID}`,
        `PUT /auth/v1/admin/users/${BOB_ID}`,
    ])
})

test('saving a diagnosis stores the logged-in user and the scan type', async () => {
    rows = [{ id: 'd1' }]
    const save = body => request('POST', '/api/diagnose/save', { token: 'bob-token', body: { userId: ALICE_ID, imageUrl: 'x', ...body } })
    await save({ hasLeaf: true, diagnosis: { disease: 'Leaf Rust' } })
    await save({ hasLeaf: true, diagnosis: { disease: 'Healthy' } })
    await save({ hasLeaf: false, diagnosis: null })
    assert.deepEqual(databaseCalls().map(c => c.body.type), ['diseased', 'healthy', 'no_leaf'])
    assert.deepEqual([...new Set(databaseCalls().map(c => c.body.user_id))], [BOB_ID])
})

test('changing a diagnosis that is not yours returns 404', async () => {
    assert.equal((await request('PUT', '/api/diagnoses/d1', { token: 'bob-token', body: { note: 'x' } })).status, 404)
    assert.equal((await request('DELETE', '/api/diagnoses/d1', { token: 'bob-token' })).status, 404)
})

test('logout ends only the session that asked for it', async () => {
    assert.equal((await request('POST', '/api/auth/logout', { token: 'bob-token' })).status, 200)
    const [logout] = calls.filter(c => c.path === '/auth/v1/logout')
    assert.equal(logout.token, 'bob-token')
    assert.equal(logout.query.scope, 'local')
})

test('password reset changes the password of the token owner', async () => {
    const reset = accessToken => request('POST', '/api/auth/reset-password', { body: { accessToken, password: 'new-password' } })
    assert.equal((await reset('forged')).status, 400)
    assert.deepEqual(adminCalls(), [])
    assert.equal((await reset('alice-token')).status, 200)
    assert.equal(adminCalls()[0].path, `/auth/v1/admin/users/${ALICE_ID}`)
    assert.equal(adminCalls()[0].body.password, 'new-password')
})

test('forgot password sends the configured link and does not reveal accounts', async () => {
    const { status, data } = await request('POST', '/api/auth/forgot-password', { body: { email: 'nobody@example.com' } })
    assert.equal(status, 200)
    assert.match(data.message, /^If an account exists/)
    assert.equal(calls[0].path, '/auth/v1/recover')
    assert.equal(calls[0].query.redirect_to, 'https://client.example/reset-password')
})

test('bad input gets a JSON error instead of a crash', async () => {
    assert.equal((await request('POST', '/api/auth/login')).status, 400)
    const invalid = await request('POST', '/api/auth/login', { body: '{"email":' })
    assert.equal(invalid.status, 400)
    assert.equal(invalid.data.error.code, 'REQUEST_ERROR')
    assert.equal((await request('POST', '/api/diagnose', { token: 'bob-token', body: {} })).data.error.code, 'MISSING_IMAGE')
})
