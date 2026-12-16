import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useRequestStore } from '../../store/requestStore'
import { RequestFilters } from '../../components/RequestFilters'
import { RequestList } from '../../components/RequestList'
import { RequestStatus } from '../../components/RequestStatus'
import { statusLabels } from '../../types/request'
import styles from './RequestsPage.module.css'

export function RequestsPage() {
  const { list, loadRequests } = useRequestStore()
  const [attempt, setAttempt] = useState(0)
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const selected = params.get('status') ?? ''
  const status = Object.hasOwn(statusLabels, selected) ? selected : ''
  const search = query.trim().toLowerCase()

  useEffect(() => {
    const controller = new AbortController()
    void loadRequests(controller.signal)
    return () => controller.abort()
  }, [loadRequests, attempt])

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (key !== 'page') next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function renderResults() {
    if (list.status === 'error') {
      return <RequestStatus message={list.error} retry={() => setAttempt(attempt + 1)} />
    }
    if (list.status !== 'success') return <RequestStatus loading message="Загружаем заявки…" />
    if (!list.data.length) return <RequestStatus message="Заявок пока нет" />

    const filtered = list.data.filter(item =>
      (!status || item.status === status) &&
      [item.title, item.equipment, item.room].some(value => value.toLowerCase().includes(search)),
    )
    if (!filtered.length) {
      return <RequestStatus message="По вашему запросу ничего не найдено"
        reset={() => setParams({}, { replace: true })} />
    }

    return <RequestList items={filtered} page={Number(params.get('page'))}
      ascending={params.get('sort') === 'asc'}
      onSort={() => update('sort', params.get('sort') === 'asc' ? '' : 'asc')}
      onPage={page => {
        update('page', page === 1 ? '' : String(page))
        window.scrollTo(0, 0)
      }} />
  }

  return (
    <>
      <div className={styles.heading}>
        <h1>Журнал заявок</h1>
        <Link className={styles.create} to="/requests/new">
          <Plus aria-hidden size={19} /> Создать заявку
        </Link>
      </div>
      <div className={styles.journal}>
        <RequestFilters query={query} status={status} onChange={update} />
        <section className={styles.results} aria-label="Результаты поиска">
          {renderResults()}
        </section>
      </div>
    </>
  )
}
