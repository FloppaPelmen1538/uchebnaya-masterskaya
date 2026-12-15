import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { errorMessage } from '../../api/client'
import { RequestStatus } from '../../components/RequestStatus'
import type { RequestState } from '../../types/api'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { user, checking, error, restore, signIn, expired } = useAuth()
  const { state } = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<RequestState<null>>({ status: 'idle' })
  const loginInput = useRef<HTMLInputElement>(null)
  const passwordInput = useRef<HTMLInputElement>(null)
  const busy = result.status === 'loading'
  const returnToForm = state?.from === '/requests/new'

  if (checking) return <RequestStatus loading message="Проверяем вход…" />
  if (error) return <RequestStatus message={error} retry={restore} />
  if (user) return <Navigate to={returnToForm ? '/requests/new' : '/'} replace />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setSubmitted(true)
    if (!username.trim()) return loginInput.current?.focus()
    if (!password.trim()) return passwordInput.current?.focus()

    setResult({ status: 'loading' })
    try {
      await signIn({ username: username.trim(), password })
      setResult({ status: 'success', data: null })
    } catch (reason) {
      setResult({ status: 'error', error: errorMessage(reason) })
    }
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}><ArrowLeft size={17} aria-hidden /> К журналу</Link>
      <form className={styles.form} onSubmit={submit} noValidate>
        <h1>Вход в мастерскую</h1>
        {expired ? <p role="status">Сессия истекла. Войдите снова.</p> :
          returnToForm && <p>Войдите, чтобы создать заявку.</p>}
        <label>
          Логин
          <input ref={loginInput} autoComplete="username" required value={username}
            disabled={busy} aria-invalid={submitted && !username.trim()}
            onChange={event => setUsername(event.target.value)} />
          {submitted && !username.trim() && <small>Введите логин</small>}
        </label>
        <div>
          <label htmlFor="password">Пароль</label>
          <div className={styles.password}>
            <input id="password" ref={passwordInput} autoComplete="current-password"
              type={visible ? 'text' : 'password'} required value={password}
              disabled={busy} aria-invalid={submitted && !password.trim()}
              onChange={event => setPassword(event.target.value)} />
            <button type="button" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
              onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={19} aria-hidden /> : <Eye size={19} aria-hidden />}
            </button>
          </div>
          {submitted && !password.trim() && <small>Введите пароль</small>}
        </div>
        {result.status === 'error' && <small role="alert">{result.error}</small>}
        <button className={styles.submit} disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button>
        <p className={styles.demo}>Учебная запись<br />Логин <b>student</b>, пароль <b>student123</b></p>
      </form>
    </div>
  )
}
