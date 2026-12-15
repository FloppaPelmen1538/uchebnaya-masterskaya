import { useEffect, useRef, useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { createRequest } from '../../api/requests'
import { errorMessage } from '../../api/client'
import { useRequestStore } from '../../store/requestStore'
import { fieldLimits, type RepairRequest, type RequestDraft } from '../../types/request'
import type { RequestState } from '../../types/api'
import styles from './CreateRequestPage.module.css'

const fields = [
  { key: 'title', label: 'Неисправность', example: 'Например, проектор не включается' },
  { key: 'equipment', label: 'Оборудование', example: 'Проектор' },
  { key: 'room', label: 'Аудитория', example: 'Б-214' },
  { key: 'description', label: 'Описание', example: 'Что произошло и как найти оборудование?' },
] as const

export function CreateRequestPage() {
  const navigate = useNavigate()
  const form = useRef<HTMLFormElement>(null)
  const rememberDraft = useRequestStore(store => store.rememberDraft)
  const [draft, setDraft] = useState<RequestDraft>(() =>
    useRequestStore.getState().interruptedDraft ?? { title: '', room: '', equipment: '', description: '' },
  )
  useEffect(() => {
    rememberDraft(null)
  }, [rememberDraft])
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<RequestState<RepairRequest>>({ status: 'idle' })
  const busy = result.status === 'loading'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setSubmitted(true)
    const missing = fields.find(({ key }) => !draft[key].trim())
    if (missing) {
      form.current?.querySelector<HTMLElement>('#' + missing.key)?.focus()
      return
    }
    setResult({ status: 'loading' })
    try {
      const data = await createRequest(draft)
      if (!form.current) return
      setResult({ status: 'success', data })
      navigate('/requests/' + data.id, { replace: true })
    } catch (reason) {
      if (isAxiosError(reason) && reason.response?.status === 401) rememberDraft(draft)
      setResult({ status: 'error', error: errorMessage(reason) })
    }
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}><ArrowLeft size={17} aria-hidden /> К журналу</Link>
      <h1>Новая заявка</h1>
      <form className={styles.form} onSubmit={submit} ref={form} noValidate>
        {fields.map(({ key, label, example }) => {
          const invalid = submitted && !draft[key].trim()
          const Field = key === 'description' ? 'textarea' : 'input'
          return (
            <label key={key} className={styles[key]}>
              {label}
              <Field id={key} placeholder={example} value={draft[key]} required maxLength={fieldLimits[key]}
                disabled={busy} aria-invalid={invalid}
                onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
              {invalid && <small>Заполните поле «{label}»</small>}
            </label>
          )
        })}
        {result.status === 'error' && <small role="alert">{result.error}</small>}
        <div className={styles.actions}>
          <button disabled={busy}>{busy ? 'Отправляем…' : 'Создать заявку'}</button>
          <Link to="/">Отмена</Link>
        </div>
      </form>
    </div>
  )
}
