import { ChevronDown, Search, X } from 'lucide-react'
import { statusLabels } from '../../types/request'
import styles from './RequestFilters.module.css'

interface Props {
  query: string
  status: string
  onChange: (key: 'q' | 'status', value: string) => void
}

export function RequestFilters({ query, status, onChange }: Props) {
  return (
    <div className={styles.filters} role="search" aria-label="Поиск и фильтрация заявок">
      <div>
        <label className={styles.label} htmlFor="request-search">Найти заявку</label>
        <div className={styles.search}>
          <Search aria-hidden size={17} />
          <input id="request-search" placeholder="Например, 217"
            value={query} onChange={event => onChange('q', event.target.value)} />
          {query && (
            <button type="button" aria-label="Очистить поиск" onClick={() => onChange('q', '')}>
              <X size={17} aria-hidden />
            </button>
          )}
        </div>
      </div>
      <fieldset className={styles.statuses}>
        <legend className={styles.label}>Статус</legend>
        {[['', 'Все статусы'], ...Object.entries(statusLabels)].map(([key, label]) => (
          <label key={key} className={styles.option}>
            <input type="radio" name="request-status" value={key} checked={status === key}
              onChange={() => onChange('status', key)} />
            {label}
          </label>
        ))}
      </fieldset>
      <div className={styles.select}>
        <select aria-label="Статус заявки" value={status}
          onChange={event => onChange('status', event.target.value)}>
          <option value="">Все статусы</option>
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden size={16} />
      </div>
    </div>
  )
}
