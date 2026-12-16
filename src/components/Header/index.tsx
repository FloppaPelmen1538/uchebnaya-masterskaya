import { LogIn, LogOut, Wrench } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import styles from './Header.module.css'

export function Header() {
  const { user, checking, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <span className={styles.logo}><Wrench size={19} aria-hidden /></span>
          Учебная мастерская
        </Link>
        {checking ? <span role="status">Вход…</span> : user ? (
          <div className={styles.actions}>
            <span>{user.name}</span>
            <button type="button" className={styles.button} onClick={handleLogout}>
              <LogOut size={17} aria-hidden /> Выйти
            </button>
          </div>
        ) : (
          <Link className={styles.button} to="/login">
            <LogIn size={17} aria-hidden /> Войти
          </Link>
        )}
      </div>
    </header>
  )
}
