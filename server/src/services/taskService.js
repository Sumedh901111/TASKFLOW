import mongoose from 'mongoose'
import { Task } from '../models/Task.js'

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function listTasks(ownerId, options) {
  const { q, status, priority, sort, order, page, limit } = options
  const filter = { owner: new mongoose.Types.ObjectId(ownerId) }
  if (status) filter.status = status
  if (priority) filter.priority = priority
  if (q) {
    const expression = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ title: expression }, { description: expression }]
  }

  const total = await Task.countDocuments(filter)
  const direction = order === 'asc' ? 1 : -1
  const sortBy =
    sort === 'priority'
      ? { priorityRank: direction, createdAt: -1 }
      : { [sort]: direction, _id: 1 }
  const pipeline = [{ $match: filter }]
  if (sort === 'priority') {
    pipeline.push({
      $addFields: {
        priorityRank: {
          $switch: {
            branches: [
              { case: { $eq: ['$priority', 'low'] }, then: 1 },
              { case: { $eq: ['$priority', 'medium'] }, then: 2 },
              { case: { $eq: ['$priority', 'high'] }, then: 3 },
            ],
            default: 0,
          },
        },
      },
    })
  }
  pipeline.push(
    { $sort: sortBy },
    { $skip: (page - 1) * limit },
    { $limit: limit },
    { $project: { priorityRank: 0 } },
  )
  const tasks = await Task.aggregate(pipeline)

  return { tasks, total, page, pages: Math.ceil(total / limit) }
}

export async function getTaskStats(ownerId) {
  const owner = new mongoose.Types.ObjectId(ownerId)
  const now = new Date()
  const [total, pending, inProgress, completed, overdue, recentTasks] =
    await Promise.all([
      Task.countDocuments({ owner }),
      Task.countDocuments({ owner, status: 'todo' }),
      Task.countDocuments({ owner, status: 'in-progress' }),
      Task.countDocuments({ owner, status: 'completed' }),
      Task.countDocuments({
        owner,
        status: { $ne: 'completed' },
        dueDate: { $lt: now, $ne: null },
      }),
      Task.find({ owner }).sort({ updatedAt: -1 }).limit(5),
    ])

  return {
    stats: { total, pending, inProgress, completed, overdue },
    recentTasks,
  }
}
