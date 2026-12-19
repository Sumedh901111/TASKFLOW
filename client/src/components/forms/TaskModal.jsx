import { useState } from 'react'
import { X } from 'lucide-react'

const emptyTask = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
}

function taskToForm(task) {
  return task
    ? {
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      }
    : emptyTask
}

export function TaskModal({ task, onClose, onSave, saving }) {
  const [form, setForm] = useState(() => taskToForm(task))

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function submit(event) {
    event.preventDefault()
    onSave({
      ...form,
      dueDate: form.dueDate || null,
    })
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="task-modal-title" className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">{task ? 'Task details' : 'New task'}</p>
            <h2 id="task-modal-title" className="mt-1 text-xl font-bold text-slate-900">{task ? 'Edit task' : 'Add a task'}</h2>
          </div>
          <button onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Task title
            <input autoFocus className="form-control mt-2" name="title" value={form.title} onChange={update} maxLength={120} required placeholder="What needs to get done?" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Description <span className="font-normal text-slate-400">(optional)</span>
            <textarea className="form-control mt-2 min-h-24 resize-y" name="description" value={form.description} onChange={update} maxLength={2000} placeholder="Add some details…" />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-sm font-semibold text-slate-700">
              Status
              <select className="form-control mt-2" name="status" value={form.status} onChange={update}>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Priority
              <select className="form-control mt-2" name="priority" value={form.priority} onChange={update}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Due date
              <input className="form-control mt-2" type="date" name="dueDate" value={form.dueDate} onChange={update} />
            </label>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
            <button disabled={saving} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
