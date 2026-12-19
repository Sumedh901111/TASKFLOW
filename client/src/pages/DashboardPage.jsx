import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownUp,
  CheckCircle2,
  CircleDashed,
  ClipboardList,
  ListTodo,
  Plus,
  Search,
} from 'lucide-react'
import { TaskModal } from '../components/forms/TaskModal.jsx'
import { Spinner } from '../components/common/Spinner.jsx'
import { StatCard } from '../components/common/StatCard.jsx'
import { TaskRow } from '../components/common/TaskRow.jsx'
import { Toast } from '../components/common/Toast.jsx'
import { taskService } from '../services/taskService.js'
import { getApiError } from '../services/api.js'

const initialStats = { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 }

export function DashboardPage() {
  const [stats, setStats] = useState(initialStats)
  const [tasks, setTasks] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [filters, setFilters] = useState({ q: '', status: '', priority: '', sort: 'createdAt', order: 'desc' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [modalTask, setModalTask] = useState(undefined)
  const [toast, setToast] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setPageError('')
    try {
      const params = { ...filters, page, limit: 10 }
      if (!params.q) delete params.q
      if (!params.status) delete params.status
      if (!params.priority) delete params.priority
      const [list, dashboard] = await Promise.all([taskService.list(params), taskService.stats()])
      setTasks(list.tasks)
      setPages(Math.max(1, list.pages))
      setStats(dashboard.stats)
    } catch (error) {
      setPageError(getApiError(error))
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    const timer = window.setTimeout(loadData, filters.q ? 250 : 0)
    return () => window.clearTimeout(timer)
  }, [loadData, filters.q])

  useEffect(() => {
    function openNewTask() {
      setModalTask(null)
    }
    window.addEventListener('taskflow:new-task', openNewTask)
    return () => window.removeEventListener('taskflow:new-task', openNewTask)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  function updateFilter(event) {
    setPage(1)
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function saveTask(payload) {
    setSaving(true)
    try {
      if (modalTask?._id) {
        await taskService.update(modalTask._id, payload)
        setToast({ type: 'success', message: 'Task updated successfully.' })
      } else {
        await taskService.create(payload)
        setPage(1)
        setToast({ type: 'success', message: 'Task created successfully.' })
      }
      setModalTask(undefined)
      await loadData()
    } catch (error) {
      setToast({ type: 'error', message: getApiError(error) })
    } finally {
      setSaving(false)
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return
    try {
      await taskService.remove(task._id)
      setToast({ type: 'success', message: 'Task deleted.' })
      await loadData()
    } catch (error) {
      setToast({ type: 'error', message: getApiError(error) })
    }
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-indigo-600">Your workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">A clear view of what’s moving and what’s next.</p>
        </div>
        <button onClick={() => setModalTask(null)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">
          <Plus size={18} />
          Create task
        </button>
      </div>

      <section aria-label="Task statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="All tasks" value={stats.total} caption="In your workspace" icon={ClipboardList} tone="indigo" />
        <StatCard title="To do" value={stats.pending} caption="Ready to get started" icon={CircleDashed} tone="amber" />
        <StatCard title="In progress" value={stats.inProgress} caption="Currently underway" icon={ListTodo} tone="sky" />
        <StatCard title="Completed" value={stats.completed} caption="Great work so far" icon={CheckCircle2} tone="emerald" />
        <StatCard title="Overdue" value={stats.overdue} caption="Needs your attention" icon={AlertTriangle} tone="rose" />
      </section>

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 md:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your tasks</h2>
              <p className="mt-1 text-sm text-slate-500">{stats.total} tasks in your workspace</p>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="form-control py-2.5 pl-9 text-sm" name="q" value={filters.q} onChange={updateFilter} placeholder="Search tasks…" aria-label="Search tasks" />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select className="form-control w-auto py-2 text-xs font-semibold" name="status" value={filters.status} onChange={updateFilter} aria-label="Filter by status">
              <option value="">All statuses</option>
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
            <select className="form-control w-auto py-2 text-xs font-semibold" name="priority" value={filters.priority} onChange={updateFilter} aria-label="Filter by priority">
              <option value="">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
            <select className="form-control w-auto py-2 text-xs font-semibold" name="sort" value={filters.sort} onChange={updateFilter} aria-label="Sort tasks">
              <option value="createdAt">Date created</option>
              <option value="dueDate">Due date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
            <button onClick={() => setFilters((current) => ({ ...current, order: current.order === 'asc' ? 'desc' : 'asc' }))} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              <ArrowDownUp size={14} />
              {filters.order === 'asc' ? 'Ascending' : 'Descending'}
            </button>
          </div>
        </div>

        <div className="hidden grid-cols-[minmax(0,1fr)_130px_100px_105px_80px] gap-3 bg-slate-50/80 px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:grid">
          <span>Task</span><span>Status</span><span>Priority</span><span>Due date</span><span />
        </div>
        {pageError ? (
          <div role="alert" className="m-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{pageError}</div>
        ) : loading ? (
          <Spinner label="Loading your tasks…" />
        ) : tasks.length ? (
          <div className="task-scrollbar max-h-[34rem] overflow-auto">
            {tasks.map((task) => (
              <TaskRow key={task._id} task={task} onEdit={setModalTask} onDelete={deleteTask} />
            ))}
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><ClipboardList size={23} /></span>
            <h3 className="mt-4 font-bold text-slate-800">{filters.q || filters.status || filters.priority ? 'No matching tasks' : 'Nothing on your list yet'}</h3>
            <p className="mt-1 text-sm text-slate-500">{filters.q || filters.status || filters.priority ? 'Try adjusting your search or filters.' : 'Create your first task to get moving.'}</p>
            {!filters.q && !filters.status && !filters.priority && (
              <button onClick={() => setModalTask(null)} className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Add your first task</button>
            )}
          </div>
        )}
        {!loading && !pageError && pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button>
              <button disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </section>
      {modalTask !== undefined && (
        <TaskModal key={modalTask?._id ?? 'new'} task={modalTask} onClose={() => setModalTask(undefined)} onSave={saveTask} saving={saving} />
      )}
    </>
  )
}
