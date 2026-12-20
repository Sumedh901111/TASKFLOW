import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../config/env.js'
import {
  currentUser,
  login,
  register,
} from '../controllers/authController.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validate.js'

const router = Router()

// Rate limiters — production-safe, brute-force resistant.
// In test environment, use very generous limits so integration tests work.
const makeAuthLimiter = () =>
  rateLimit({
    limit: env.NODE_ENV === 'test' ? 1000 : 5,
    windowMs: 15 * 60 * 1000, // 15 minutes
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        error: { message: 'Too many attempts. Please try again later.' },
      })
    },
  })

const makeRegisterLimiter = () =>
  rateLimit({
    limit: env.NODE_ENV === 'test' ? 1000 : 10,
    windowMs: 15 * 60 * 1000, // 15 minutes
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        error: { message: 'Too many signup attempts. Please try again later.' },
      })
    },
  })

const authLimiter = makeAuthLimiter()
const registerLimiter = makeRegisterLimiter()

const credentialsSchema = z
  .object({
    email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
  })
  .strict()
const registrationSchema = credentialsSchema
  .extend({ name: z.string().trim().min(2).max(60) })
  .strict()

router.post('/register', registerLimiter, validate(registrationSchema), register)
router.post('/login', authLimiter, validate(credentialsSchema), login)
router.get('/me', authenticate, currentUser)

export default router
