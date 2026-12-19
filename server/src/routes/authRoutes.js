import { Router } from 'express'
import { z } from 'zod'
import {
  currentUser,
  login,
  register,
} from '../controllers/authController.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validate.js'

const router = Router()
const credentialsSchema = z
  .object({
    email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
  })
  .strict()
const registrationSchema = credentialsSchema
  .extend({ name: z.string().trim().min(2).max(60) })
  .strict()

router.post('/register', validate(registrationSchema), register)
router.post('/login', validate(credentialsSchema), login)
router.get('/me', authenticate, currentUser)

export default router
