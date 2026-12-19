import { useState } from 'react'
import { ArrowRight, CheckSquare2, Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { getApiError } from '../../services/api.js'

export function AuthForm({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await (isRegister ? register(form) : login({ email: form.email, password: form.password }))
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-indigo-700 px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-36 -top-32 size-[30rem] rounded-full border-[70px] border-white/5" />
        <div className="absolute -bottom-48 -left-36 size-[30rem] rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative flex items-center gap-3 text-xl font-extrabold">
          <span className="grid size-11 place-items-center rounded-xl bg-white/15"><CheckSquare2 /></span>
          TaskFlow
        </div>
        <div className="relative max-w-xl">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-indigo-200">A calmer way to work</p>
          <h1 className="text-5xl font-bold leading-[1.12] tracking-tight">
            Make space for the work that matters.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-indigo-100">
            Organize your priorities, keep momentum, and bring every task into focus.
          </p>
          <div className="mt-10 flex gap-2">
            <span className="size-2 rounded-full bg-white" />
            <span className="size-2 rounded-full bg-white/35" />
            <span className="size-2 rounded-full bg-white/35" />
          </div>
        </div>
        <p className="relative text-sm text-indigo-200">Your personal workspace, ready when you are.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 inline-flex items-center gap-2 text-lg font-extrabold text-slate-900 lg:hidden">
            <span className="grid size-9 place-items-center rounded-lg bg-indigo-600 text-white"><CheckSquare2 size={19} /></span>
            TaskFlow
          </Link>
          <p className="text-sm font-bold uppercase tracking-[0.15em] text-indigo-600">
            {isRegister ? 'Get started' : 'Welcome back'}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {isRegister ? 'Create your account' : 'Sign in to TaskFlow'}
          </h2>
          <p className="mt-2 text-slate-500">
            {isRegister ? 'Set up your workspace in a few seconds.' : 'Enter your details to continue to your workspace.'}
          </p>
          {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <form onSubmit={submit} className="mt-8 space-y-5">
            {isRegister && (
              <label className="block text-sm font-semibold text-slate-700">
                Full name
                <input className="form-control mt-2" name="name" autoComplete="name" value={form.name} onChange={update} minLength={2} maxLength={60} required placeholder="Alex Morgan" />
              </label>
            )}
            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <input className="form-control mt-2" type="email" name="email" autoComplete="email" value={form.email} onChange={update} required placeholder="you@example.com" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <span className="relative mt-2 block">
                <input className="form-control pr-12" type={showPassword ? 'text' : 'password'} name="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={update} minLength={8} maxLength={72} required placeholder="At least 8 characters" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">
            {isRegister ? 'Already have an account?' : 'New to TaskFlow?'}{' '}
            <Link to={isRegister ? '/login' : '/register'} className="font-bold text-indigo-600 hover:text-indigo-700">
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
          <p className="mt-12 text-center text-xs text-slate-400">TaskFlow · Personal task management</p>
        </div>
      </section>
    </main>
  )
}
