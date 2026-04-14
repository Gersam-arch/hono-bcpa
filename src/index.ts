import { Hono } from 'hono'
import { serve } from '@hono/node-server'

type User = {
  id: string
  name: string
  email: string
  password: string
}

type PublicUser = Omit<User, 'password'>

const users: User[] = []
const app = new Hono()

const sanitizeUser = (user: User): PublicUser => {
  const { password, ...publicUser } = user
  return publicUser
}

app.get('/', (c) => c.json({ message: 'Welcome to Hono Auth API' }))

app.get('/users', (c) => {
  return c.json(users.map(sanitizeUser))
})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find((item) => item.id === id)
  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }
  return c.json(sanitizeUser(user))
})

app.post('/signup', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return c.json({ error: 'Invalid request body' }, 400)
  }

  const { name, email, password } = body as {
    name?: string
    email?: string
    password?: string
  }

  if (!name || !email || !password) {
    return c.json({ error: 'name, email, and password are required' }, 400)
  }

  if (users.some((user) => user.email === email)) {
    return c.json({ error: 'Email already in use' }, 409)
  }

  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10)

  const newUser: User = { id, name, email, password }
  users.push(newUser)

  return c.json(sanitizeUser(newUser), 201)
})

app.post('/signin', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return c.json({ error: 'Invalid request body' }, 400)
  }

  const { email, password } = body as {
    email?: string
    password?: string
  }

  if (!email || !password) {
    return c.json({ error: 'email and password are required' }, 400)
  }

  const user = users.find((item) => item.email === email)
  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  return c.json({ message: 'Signin successful', user: sanitizeUser(user) })
})

serve(app)
