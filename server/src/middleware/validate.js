import { AppError } from '../utils/AppError.js'

export function validate(schema, source = 'body') {
  return function validateRequest(req, res, next) {
    const result = schema.safeParse(req[source])

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      return next(new AppError(400, 'Validation failed', details))
    }

    req.validated ??= {}
    req.validated[source] = result.data
    return next()
  }
}
