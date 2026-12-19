import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'
import { app } from '../src/app.js'
import { Task } from '../src/models/Task.js'
import { User } from '../src/models/User.js'

let mongo
let firstToken
let secondToken
let firstUserId

async function register(name, email) {
  return request(app).post('/api/v1/auth/register').send({
    name,
    email,
    password: 'secure-password-123',
  })
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create({
    instance: { launchTimeout: 60000 },
  })
  await mongoose.connect(mongo.getUri())
}, 60000)

afterAll(async () => {
  await mongoose.disconnect()
  if (mongo) await mongo.stop()
})

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Task.deleteMany({})])
})

describe('health and authentication', () => {
  test('returns a healthy status', async () => {
    const response = await request(app).get('/api/v1/health')
    expect(response.status).toBe(200)
    expect(response.body.data.status).toBe('ok')
  })

  test('validates registration and creates a hashed-password account', async () => {
    const invalid = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    })
    expect(invalid.status).toBe(400)

    const response = await register('First User', 'FIRST@example.com')
    expect(response.status).toBe(201)
    expect(response.body.data.user.email).toBe('first@example.com')
    expect(response.body.data.token).toBeTruthy()
    const user = await User.findOne({ email: 'first@example.com' }).select('+password')
    expect(user.password).not.toBe('secure-password-123')
  })

  test('logs in with valid credentials and rejects invalid credentials', async () => {
    await register('First User', 'first@example.com')
    const success = await request(app).post('/api/v1/auth/login').send({
      email: 'first@example.com',
      password: 'secure-password-123',
    })
    const failure = await request(app).post('/api/v1/auth/login').send({
      email: 'first@example.com',
      password: 'wrong-password',
    })
    expect(success.status).toBe(200)
    expect(failure.status).toBe(401)
  })
})

describe('task API', () => {
  beforeEach(async () => {
    const first = await register('First User', 'first@example.com')
    const second = await register('Second User', 'second@example.com')
    firstToken = first.body.data.token
    secondToken = second.body.data.token
    firstUserId = first.body.data.user.id
  })

  test('requires authentication and rejects invalid task input', async () => {
    const unauthorized = await request(app).get('/api/v1/tasks')
    const malformed = await request(app)
      .post('/api/v1/auth/register')
      .set('Content-Type', 'application/json')
      .send('{')
    const invalid = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${firstToken}`)
      .send({ title: '', owner: firstUserId })
    expect(unauthorized.status).toBe(401)
    expect(malformed.status).toBe(400)
    expect(invalid.status).toBe(400)
  })

  test('creates, retrieves, filters, updates, and deletes an owned task', async () => {
    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${firstToken}`)
      .send({
        title: 'Prepare assessment',
        description: 'Complete task flow',
        priority: 'high',
        status: 'in-progress',
      })

    expect(created.status).toBe(201)
    const taskId = created.body.data.task._id
    const list = await request(app)
      .get('/api/v1/tasks?q=assessment&status=in-progress')
      .set('Authorization', `Bearer ${firstToken}`)
    expect(list.status).toBe(200)
    expect(list.body.data.tasks).toHaveLength(1)

    const updated = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .set('Authorization', `Bearer ${firstToken}`)
      .send({ status: 'completed' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.task.status).toBe('completed')

    const stats = await request(app)
      .get('/api/v1/tasks/stats')
      .set('Authorization', `Bearer ${firstToken}`)
    expect(stats.body.data.stats).toMatchObject({
      total: 1,
      completed: 1,
      pending: 0,
      inProgress: 0,
    })

    const deleted = await request(app)
      .delete(`/api/v1/tasks/${taskId}`)
      .set('Authorization', `Bearer ${firstToken}`)
    expect(deleted.status).toBe(200)
    expect(deleted.body.data.message).toBe('Task deleted')
  })

  test('prevents a different user from reading, updating, or deleting a task', async () => {
    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${firstToken}`)
      .send({ title: 'Private task' })
    const taskId = created.body.data.task._id
    const headers = { Authorization: `Bearer ${secondToken}` }

    const read = await request(app).get(`/api/v1/tasks/${taskId}`).set(headers)
    const update = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .set(headers)
      .send({ title: 'Hijacked' })
    const remove = await request(app)
      .delete(`/api/v1/tasks/${taskId}`)
      .set(headers)

    expect(read.status).toBe(404)
    expect(update.status).toBe(404)
    expect(remove.status).toBe(404)
    expect(await Task.countDocuments({ _id: taskId })).toBe(1)
  })

  test('sorts by priority before pagination and counts overdue open tasks', async () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    await Task.create([
      { owner: firstUserId, title: 'Low', priority: 'low', dueDate: yesterday },
      { owner: firstUserId, title: 'High', priority: 'high', dueDate: yesterday },
      {
        owner: firstUserId,
        title: 'Completed',
        priority: 'medium',
        status: 'completed',
        dueDate: yesterday,
      },
    ])

    const sorted = await request(app)
      .get('/api/v1/tasks?sort=priority&order=desc&limit=2')
      .set('Authorization', `Bearer ${firstToken}`)
    const stats = await request(app)
      .get('/api/v1/tasks/stats')
      .set('Authorization', `Bearer ${firstToken}`)

    expect(sorted.body.data.tasks.map((task) => task.priority)).toEqual([
      'high',
      'medium',
    ])
    expect(stats.body.data.stats.overdue).toBe(2)
  })

  test('returns a not-found response for unknown API routes', async () => {
    const response = await request(app).get('/api/v1/unknown')
    expect(response.status).toBe(404)
    expect(response.body.success).toBe(false)
  })
})
