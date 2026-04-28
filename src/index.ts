import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { db } from './db/index'
import { users, type User, type NewUser } from './db/schema'
import { eq } from 'drizzle-orm'

type PublicUser = Omit<User, 'password'>

const app = new Hono()

const sanitizeUser = (user: User): PublicUser => {
  const { password, ...publicUser } = user
  return publicUser
}

app.get('/', (c) => c.json({ message: 'Welcome to Hono Auth API' }))

app.get('/users', async (c) => {
  const allUsers = await db.select().from(users)
  return c.json(allUsers.map(sanitizeUser))
})

app.get('/users/:id', async (c) => {
  const id = c.req.param('id')
  const user = await db.select().from(users).where(eq(users.id, id)).get()
  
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

  // Check if email exists
  const existingUser = await db.select().from(users).where(eq(users.email, email)).get()
  if (existingUser) {
    return c.json({ error: 'Email already in use' }, 409)
  }

  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10)

  const newUser: NewUser = { id, name, email, password }
  await db.insert(users).values(newUser)
  
  const createdUser = await db.select().from(users).where(eq(users.id, id)).get()
  
  return c.json(sanitizeUser(createdUser!), 201)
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

  const user = await db.select().from(users).where(eq(users.email, email)).get()
  
  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  return c.json({ message: 'Signin successful', user: sanitizeUser(user) })
})

serve(app)