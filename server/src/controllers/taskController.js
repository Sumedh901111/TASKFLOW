import { Task } from '../models/Task.js'
import { getTaskStats, listTasks } from '../services/taskService.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getTasks = asyncHandler(async (req, res) => {
  const result = await listTasks(req.userId, req.validated.query)
  res.json({ success: true, data: result })
})

export const getStats = asyncHandler(async (req, res) => {
  const result = await getTaskStats(req.userId)
  res.json({ success: true, data: result })
})

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.taskId, owner: req.userId })
  if (!task) throw new AppError(404, 'Task not found')
  res.json({ success: true, data: { task } })
})

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.validated.body,
    owner: req.userId,
  })
  res.status(201).json({ success: true, data: { task } })
})

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, owner: req.userId },
    { $set: req.validated.body },
    { returnDocument: 'after', runValidators: true },
  )
  if (!task) throw new AppError(404, 'Task not found')
  res.json({ success: true, data: { task } })
})

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.taskId,
    owner: req.userId,
  })
  if (!task) throw new AppError(404, 'Task not found')
  res.json({ success: true, data: { message: 'Task deleted' } })
})
