import { CheckSquare2, LayoutDashboard, LogOut, Plus, UserRound } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

const navClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
  }`

export function AppLayout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
        <NavLink to="/" className="mb-10 flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <CheckSquare2 size={22} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">TaskFlow</span>
        </NavLink>
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
        <nav className="space-y-1">
          <NavLink to="/" end className={navClass}>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
        </nav>
        <div className="mt-auto rounded-2xl bg-slate-50 p-4">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {user?.name?.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 hover:bg-white hover:text-rose-600">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <NavLink to="/" className="flex items-center gap-2 font-extrabold text-slate-900 lg:hidden">
              <span className="grid size-9 place-items-center rounded-lg bg-indigo-600 text-white">
                <CheckSquare2 size={19} />
              </span>
              TaskFlow
            </NavLink>
            <div className="hidden items-center gap-2 text-sm text-slate-500 lg:flex">
              <span className="size-2 rounded-full bg-emerald-500" />
              Workspace ready
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm font-medium text-slate-600 sm:block">{user?.name}</span>
              <span className="grid size-9 place-items-center rounded-full bg-indigo-100 text-indigo-700">
                <UserRound size={17} />
              </span>
              <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 lg:hidden">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-7 md:px-8 md:py-10">
          <Outlet />
        </main>
      </div>
      <div className="fixed bottom-0 z-10 flex w-full items-center justify-around border-t border-slate-200 bg-white px-3 py-2 lg:hidden">
        <NavLink to="/" end className={navClass}>
          <LayoutDashboard size={18} />
          <span className="text-xs">Dashboard</span>
        </NavLink>
        <NavLink to="/" onClick={(event) => {
          event.preventDefault()
          window.dispatchEvent(new Event('taskflow:new-task'))
        }} className={navClass}>
          <Plus size={18} />
          <span className="text-xs">New task</span>
        </NavLink>
      </div>
      <div className="h-16 lg:hidden" />
    </div>
  )
}
