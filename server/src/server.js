import { app } from './app.js'
import { connectDatabase } from './config/database.js'
import { env } from './config/env.js'

let server

async function start() {
  await connectDatabase()
  server = app.listen(env.PORT, () => {
    console.info(`TaskFlow API listening on port ${env.PORT}`)
  })
}

async function shutdown(signal) {
  console.info(`${signal} received; shutting down`)
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
  const mongoose = await import('mongoose')
  await mongoose.default.disconnect()
}

process.once('SIGINT', () => shutdown('SIGINT').then(() => process.exit(0)))
process.once('SIGTERM', () => shutdown('SIGTERM').then(() => process.exit(0)))

start().catch((error) => {
  console.error('Unable to start TaskFlow API:', error.message)
  process.exitCode = 1
})
