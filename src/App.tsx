import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Header } from './components/Header'
import { PrivateRoute } from './components/PrivateRoute'
import { RequestsPage } from './pages/RequestsPage'
import { RequestPage } from './pages/RequestPage'
import { CreateRequestPage } from './pages/CreateRequestPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'

export function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<RequestsPage />} />
          <Route path="/requests/:id" element={<RequestPage key={pathname} />} />
          <Route element={<PrivateRoute />}>
            <Route path="/requests/new" element={<CreateRequestPage />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}
