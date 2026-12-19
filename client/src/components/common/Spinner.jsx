import { LoaderCircle } from 'lucide-react'

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
      <LoaderCircle className="animate-spin text-indigo-600" size={20} />
      <span>{label}</span>
    </div>
  )
}
