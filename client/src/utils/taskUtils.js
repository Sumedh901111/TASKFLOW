export function formatDueDate(value) {
  if (!value) return 'No date'
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function isTaskOverdue(task) {
  return Boolean(
    task.dueDate &&
      new Date(task.dueDate) < new Date() &&
      task.status !== 'completed',
  )
}
