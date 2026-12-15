import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { RequestStatus } from '../RequestStatus'

export function PrivateRoute() {
  const { user, checking, error, restore } = useAuth()
  const location = useLocation()
  if (checking) return <RequestStatus message="Проверяем вход…" loading />
  if (error) return <RequestStatus message={error} retry={restore} />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <Outlet />
}
