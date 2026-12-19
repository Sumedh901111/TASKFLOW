import { Router } from 'express'
import { z } from 'zod'
import {
  createTask,
  deleteTask,
  getStats,
  getTask,
  getTasks,
  updateTask,
} from '../controllers/taskController.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validate.js'

const router = Router()
const statusSchema = z.enum(['todo', 'in-progress', 'completed'])
const prioritySchema = z.enum(['low', 'medium', 'high'])
const dateSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Due date must be a valid date')
  .transform((value) => new Date(value))
const taskFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  dueDate: z.union([dateSchema, z.null()]).optional(),
}
const createTaskSchema = z
  .object({
    ...taskFields,
    title: taskFields.title,
  })
  .strict()
const updateTaskSchema = z
  .object({ ...taskFields, title: taskFields.title.optional() })
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required')
const querySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    status: statusSchema.optional(),
    priority: prioritySchema.optional(),
    sort: z.enum(['createdAt', 'dueDate', 'priority', 'title']).default('createdAt'),
    order: z.enum(['asc', 'desc']).default('desc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()

router.use(authenticate)
router.get('/stats', getStats)
router.get('/', validate(querySchema, 'query'), getTasks)
router.post('/', validate(createTaskSchema), createTask)
router.get('/:taskId', getTask)
router.patch('/:taskId', validate(updateTaskSchema), updateTask)
router.delete('/:taskId', deleteTask)

export default router
