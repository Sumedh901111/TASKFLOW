import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { User } from '../models/User.js'

function createToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  })
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  }
}

export async function registerUser({ name, email, password }) {
  const user = await User.create({ name, email, password })
  return { user: publicUser(user), token: createToken(user._id) }
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) return null
  return { user: publicUser(user), token: createToken(user._id) }
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId)
  return user ? publicUser(user) : null
}
