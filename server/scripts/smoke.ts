// End-to-end checks against a running API: npm run dev, then npm run smoke.
const BASE = process.env.API_URL ?? 'http://localhost:4000'

interface Result {
  status: number
  body: unknown
}

let failures = 0

async function call(method: string, path: string, body?: unknown, token?: string): Promise<Result> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  return { status: res.status, body: text ? (JSON.parse(text) as unknown) : null }
}

function check(label: string, ok: boolean, detail?: unknown) {
  if (!ok) failures++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`)
  if (!ok && detail !== undefined) console.log('      ', JSON.stringify(detail))
}

const get = (value: unknown, ...keys: string[]): unknown =>
  keys.reduce<unknown>((acc, key) => (acc as Record<string, unknown> | null)?.[key], value)
const count = (value: unknown) => (Array.isArray(value) ? value.length : -1)

const validDesign = {
  title: 'Kamar Kos 3x3',
  room_width: 300,
  room_length: 300,
  room_height: 280,
  layout: {
    doors: [{ id: 'door-1', wall: 'south', offset: 30, width: 80, swingDirection: 'inward', hingeSide: 'left' }],
    windows: [{ id: 'win-1', wall: 'east', offset: 80, width: 120, sillHeight: 90, height: 110 }],
    items: [
      {
        instanceId: 'item-1',
        furnitureId: 'bed-queen',
        name: 'Kasur Queen',
        width: 160,
        depth: 200,
        height: 45,
        color: '#6f5f4c',
        isFloorRug: false,
        x: -65,
        z: -45.5,
        rotationY: 0,
      },
    ],
  },
}

async function main() {
  const health = await call('GET', '/health')
  check('GET /health returns 200', health.status === 200, health)

  const furniture = await call('GET', '/furniture')
  const catalogSize = count(get(furniture.body, 'furniture'))
  check('GET /furniture returns 11 seeded presets', furniture.status === 200 && catalogSize === 11, furniture.status)

  const stamp = Date.now()
  const password = 'password-123'
  const regA = await call('POST', '/auth/register', { email: `a.${stamp}@example.test`, password, name: 'A' })
  const regB = await call('POST', '/auth/register', { email: `b.${stamp}@example.test`, password })
  check('register user A -> 201', regA.status === 201, regA)
  check('register user B -> 201', regB.status === 201, regB)
  check('register response has no password_hash', !JSON.stringify(regA.body).includes('password'), regA.body)

  const dup = await call('POST', '/auth/register', { email: `A.${stamp}@example.test`, password })
  check('duplicate email (case-insensitive) -> 409', dup.status === 409, dup)
  const shortPw = await call('POST', '/auth/register', { email: `c.${stamp}@example.test`, password: 'short' })
  check('password under 8 chars -> 400', shortPw.status === 400, shortPw)

  const badLogin = await call('POST', '/auth/login', { email: `a.${stamp}@example.test`, password: 'wrong-password' })
  check('login with wrong password -> 401', badLogin.status === 401, badLogin)
  const loginA = await call('POST', '/auth/login', { email: `a.${stamp}@example.test`, password })
  check('login A -> 200 with token', loginA.status === 200 && typeof get(loginA.body, 'token') === 'string', loginA)

  const tokenA = String(get(loginA.body, 'token'))
  const tokenB = String(get(regB.body, 'token'))

  const me = await call('GET', '/auth/me', undefined, tokenA)
  check('GET /auth/me returns A', me.status === 200 && get(me.body, 'user', 'email') === `a.${stamp}@example.test`, me)
  check('GET /auth/me has no password_hash', !JSON.stringify(me.body).includes('password'), me.body)
  const noToken = await call('GET', '/auth/me')
  check('GET /auth/me without token -> 401', noToken.status === 401, noToken)
  const forged = await call('GET', '/auth/me', undefined, `${tokenA}x`)
  check('GET /auth/me with tampered token -> 401', forged.status === 401, forged)

  const created = await call('POST', '/designs', validDesign, tokenA)
  const designId = String(get(created.body, 'design', 'id'))
  const slug = String(get(created.body, 'design', 'share_slug'))
  check('A creates design -> 201', created.status === 201 && /^[0-9a-f-]{36}$/.test(designId), created)
  check('share_slug is 12 url-safe chars', /^[A-Za-z0-9_-]{12}$/.test(slug), slug)
  check('new design is_public defaults to false', get(created.body, 'design', 'is_public') === false, created.body)

  const listA = await call('GET', '/designs', undefined, tokenA)
  const listB = await call('GET', '/designs', undefined, tokenB)
  check('A lists 1 design', count(get(listA.body, 'designs')) === 1, listA)
  check('B lists 0 designs', count(get(listB.body, 'designs')) === 0, listB)

  const getB = await call('GET', `/designs/${designId}`, undefined, tokenB)
  check('B GET A design -> 404', getB.status === 404, getB)
  const putB = await call('PUT', `/designs/${designId}`, { title: 'hijacked' }, tokenB)
  check('B PUT A design -> 404', putB.status === 404, putB)
  const delB = await call('DELETE', `/designs/${designId}`, undefined, tokenB)
  check('B DELETE A design -> 404', delB.status === 404, delB)
  const stillThere = await call('GET', `/designs/${designId}`, undefined, tokenA)
  check('A design unchanged after B attempts', get(stillThere.body, 'design', 'title') === validDesign.title, stillThere)

  const sharePrivate = await call('GET', `/designs/share/${slug}`)
  check('share link while private -> 404', sharePrivate.status === 404, sharePrivate)

  const publish = await call('PUT', `/designs/${designId}`, { is_public: true }, tokenA)
  check('A sets is_public true -> 200', publish.status === 200 && get(publish.body, 'design', 'is_public') === true, publish)
  const sharePublic = await call('GET', `/designs/share/${slug}`)
  const sharedJson = JSON.stringify(sharePublic.body)
  check('share link while public -> 200', sharePublic.status === 200, sharePublic)
  check('share response hides owner and design id', !sharedJson.includes('user_id') && !sharedJson.includes(designId) && !sharedJson.includes('@example.test'), sharePublic.body)

  const invalidCases: [string, unknown][] = [
    ['room_width below 150', { ...validDesign, room_width: 100 }],
    ['room_height above 500', { ...validDesign, room_height: 600 }],
    ['non-integer room_length', { ...validDesign, room_length: 300.5 }],
    ['door width 40', { ...validDesign, layout: { ...validDesign.layout, doors: [{ ...validDesign.layout.doors[0], width: 40 }] } }],
    ['door wall "up"', { ...validDesign, layout: { ...validDesign.layout, doors: [{ ...validDesign.layout.doors[0], wall: 'up' }] } }],
    ['door past wall end', { ...validDesign, layout: { ...validDesign.layout, doors: [{ ...validDesign.layout.doors[0], offset: 250 }] } }],
    ['rotationY 45', { ...validDesign, layout: { ...validDesign.layout, items: [{ ...validDesign.layout.items[0], rotationY: 45 }] } }],
    ['color not hex', { ...validDesign, layout: { ...validDesign.layout, items: [{ ...validDesign.layout.items[0], color: 'red' }] } }],
    ['unknown layout key', { ...validDesign, layout: { ...validDesign.layout, extra: 1 } }],
    ['201 items', { ...validDesign, layout: { ...validDesign.layout, items: Array.from({ length: 201 }, (_, i) => ({ ...validDesign.layout.items[0], instanceId: `i-${i}` })) } }],
    ['duplicate instanceId', { ...validDesign, layout: { ...validDesign.layout, items: [validDesign.layout.items[0], validDesign.layout.items[0]] } }],
    ['title over 100 chars', { ...validDesign, title: 'x'.repeat(101) }],
  ]
  for (const [label, payload] of invalidCases) {
    const res = await call('POST', '/designs', payload, tokenA)
    const hasDetails = Array.isArray(get(res.body, 'details'))
    check(`invalid payload rejected 400: ${label}`, res.status === 400 && hasDetails, res)
  }

  const shrink = await call('PUT', `/designs/${designId}`, { room_length: 150 }, tokenA)
  check('PUT room_length 150 that pushes the east window past its wall -> 400', shrink.status === 400, shrink)

  const unpublish = await call('PUT', `/designs/${designId}`, { is_public: false }, tokenA)
  const shareAfter = await call('GET', `/designs/share/${slug}`)
  check('share link closes again after is_public false', unpublish.status === 200 && shareAfter.status === 404, shareAfter)

  const delA = await call('DELETE', `/designs/${designId}`, undefined, tokenA)
  check('A DELETE own design -> 204', delA.status === 204, delA)
  const gone = await call('GET', `/designs/${designId}`, undefined, tokenA)
  check('deleted design -> 404', gone.status === 404, gone)

  const badId = await call('GET', '/designs/not-a-uuid', undefined, tokenA)
  check('malformed design id -> 404', badId.status === 404, badId)
  const unknownRoute = await call('GET', '/nope')
  check('unknown route -> 404 JSON', unknownRoute.status === 404 && get(unknownRoute.body, 'status') === 404, unknownRoute)

  console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`)
  process.exitCode = failures === 0 ? 0 : 1
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
