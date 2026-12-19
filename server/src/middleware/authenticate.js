import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

export function authenticate(req, res, next) {
  const authorization = req.get('authorization')
  const [scheme, token, ...extra] = authorization?.split(' ') ?? []

  if (scheme !== 'Bearer' || !token || extra.length) {
    return next(new AppError(401, 'Authentication required'))
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
    })
    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      return next(new AppError(401, 'Invalid or expired token'))
    }
    req.userId = payload.sub
    return next()
  } catch {
    return next(new AppError(401, 'Invalid or expired token'))
  }
}
