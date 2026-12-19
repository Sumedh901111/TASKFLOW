import { CalendarDays, MoreHorizontal } from 'lucide-react'
import { formatDueDate, isTaskOverdue } from '../../utils/taskUtils.js'

const statusLabels = {
  todo: 'To do',
  'in-progress': 'In progress',
  completed: 'Completed',
}
const statusClasses = {
  todo: 'bg-slate-100 text-slate-600',
  'in-progress': 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
}
const priorityClasses = {
  low: 'text-slate-500',
  medium: 'text-amber-600',
  high: 'text-rose-600',
}

export function TaskRow({ task, onEdit, onDelete }) {
  const overdue = isTaskOverdue(task)
  return (
    <article className="grid gap-3 border-b border-slate-100 px-5 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_130px_100px_105px_80px] sm:items-center sm:px-6">
      <div className="min-w-0">
        <h3 className={`truncate text-sm font-semibold ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{task.title}</h3>
        <p className="mt-1 truncate text-xs text-slate-400">{task.description || 'No description'}</p>
      </div>
      <div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[task.status]}`}>
          {statusLabels[task.status]}
        </span>
      </div>
      <span className={`text-xs font-bold capitalize ${priorityClasses[task.priority]}`}>{task.priority} priority</span>
      <span className={`flex items-center gap-1.5 text-xs ${overdue ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
        <CalendarDays size={14} />
        {formatDueDate(task.dueDate)}
      </span>
      <div className="flex gap-1 sm:justify-end">
        <button onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700">
          <MoreHorizontal size={18} />
        </button>
        <button onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`} className="rounded-lg px-2 text-xs font-semibold text-slate-400 hover:bg-rose-50 hover:text-rose-600">
          Delete
        </button>
      </div>
    </article>
  )
}
