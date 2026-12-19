import { LoaderCircle } from 'lucide-react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center text-indigo-600">
        <LoaderCircle className="animate-spin" size={30} aria-label="Loading session" />
      </div>
    )
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
