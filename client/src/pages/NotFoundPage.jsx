import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">404 · Page not found</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">This page isn’t in your flow.</h1>
        <Link to="/" className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Back to dashboard</Link>
      </div>
    </main>
  )
}
