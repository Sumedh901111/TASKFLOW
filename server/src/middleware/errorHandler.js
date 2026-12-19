import mongoose from 'mongoose'
import { env } from '../config/env.js'

export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  let statusCode = error.statusCode || 500
  let message = error.message || 'Internal server error'
  let details = error.details

  if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body contains invalid JSON'
  } else if (error.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request body is too large'
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'A record with that value already exists'
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400
    message = 'Invalid data'
    details = Object.values(error.errors).map(({ path, message: issue }) => ({
      field: path,
      message: issue,
    }))
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400
    message = 'Invalid identifier'
  }

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    console.error(error)
    message = 'Internal server error'
    details = undefined
  }

  return res.status(statusCode).json({
    success: false,
    error: { message, ...(details ? { details } : {}) },
  })
}
