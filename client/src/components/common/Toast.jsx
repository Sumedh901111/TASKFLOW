import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export function Toast({ toast, onClose }) {
  if (!toast) return null
  const isError = toast.type === 'error'
  const Icon = isError ? AlertCircle : CheckCircle2
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`fixed right-4 top-4 z-50 flex max-w-sm items-start gap-3 rounded-xl border bg-white p-4 shadow-xl ${
        isError ? 'border-rose-200 text-rose-700' : 'border-emerald-200 text-emerald-700'
      }`}
    >
      <Icon size={20} className="mt-0.5 shrink-0" />
      <p className="flex-1 text-sm font-medium">{toast.message}</p>
      <button onClick={onClose} aria-label="Dismiss notification" className="text-slate-400 hover:text-slate-700">
        <X size={17} />
      </button>
    </div>
  )
}
