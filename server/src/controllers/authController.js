import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService.js'

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.validated.body)
  res.status(201).json({ success: true, data: result })
})

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.validated.body)
  if (!result) throw new AppError(401, 'Email or password is incorrect')
  res.json({ success: true, data: result })
})

export const currentUser = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.userId)
  if (!user) throw new AppError(401, 'User account no longer exists')
  res.json({ success: true, data: { user } })
})
