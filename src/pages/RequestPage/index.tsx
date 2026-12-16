import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { isAxiosError } from 'axios'
import { getRequest } from '../../api/requests'
import { errorMessage } from '../../api/client'
import { RequestStatus } from '../../components/RequestStatus'
import { StatusBadge } from '../../components/StatusBadge'
import type { RequestState } from '../../types/api'
import { formatDate, type RepairRequest } from '../../types/request'
import styles from './RequestPage.module.css'

export function RequestPage() {
  const { id = '' } = useParams<'id'>()
  const { state } = useLocation()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<RequestState<RepairRequest | null>>({ status: 'idle' })
  const valid = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))

  useEffect(() => {
    if (!valid) return
    const controller = new AbortController()
    const { signal } = controller
    setResult({ status: 'loading' })
    getRequest(Number(id), signal).then(data => {
      if (!signal.aborted) setResult({ status: 'success', data })
    }).catch(error => {
      if (signal.aborted) return
      if (isAxiosError(error) && error.response?.status === 404) {
        setResult({ status: 'success', data: null })
      } else {
        setResult({ status: 'error', error: errorMessage(error) })
      }
    })
    return () => controller.abort()
  }, [id, valid, attempt])

  function renderDetails() {
    if (!valid || (result.status === 'success' && !result.data)) {
      return <RequestStatus message="Заявка не найдена" />
    }
    if (result.status === 'error') {
      return <RequestStatus message={result.error} retry={() => setAttempt(attempt + 1)} />
    }
    if (result.status !== 'success' || !result.data) return <RequestStatus loading message="Загружаем заявку…" />
    const item = result.data

    return (
      <article className={styles.card}>
        <div className={styles.top}>
          <span>Заявка № {item.id}</span>
          <StatusBadge status={item.status} />
        </div>
        <h1>{item.title}</h1>
        <div className={styles.details}>
          <dl>
            <div><dt>Оборудование</dt><dd>{item.equipment}</dd></div>
            <div><dt>Аудитория</dt><dd>{item.room}</dd></div>
            <div><dt>Автор</dt><dd>{item.author}</dd></div>
            <div><dt>Дата создания</dt><dd>{formatDate(item.createdAt)}</dd></div>
          </dl>
          <section>
            <h2>Описание</h2>
            <p>{item.description}</p>
          </section>
        </div>
      </article>
    )
  }

  return (
    <div className={styles.page}>
      <Link className={styles.back} to={{ pathname: '/', search: state?.search ?? '' }}>
        <ArrowLeft size={17} aria-hidden /> К журналу
      </Link>
      {renderDetails()}
    </div>
  )
}
