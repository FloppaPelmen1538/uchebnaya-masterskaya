import { ChevronDown, ListFilter, Search, X } from 'lucide-react'
import { statusLabels } from '../../types/request'
import styles from './RequestFilters.module.css'

interface Props {
  query: string
  status: string
  onChange: (key: 'q' | 'status', value: string) => void
}

export function RequestFilters({ query, status, onChange }: Props) {
  return (
    <div className={styles.filters}>
      <div className={styles.search}>
        <Search aria-hidden size={19} />
        <input aria-label="Поиск по оборудованию или аудитории"
          placeholder="Поиск по оборудованию или аудитории"
          value={query} onChange={event => onChange('q', event.target.value)} />
        {query && (
          <button type="button" aria-label="Очистить поиск" onClick={() => onChange('q', '')}>
            <X size={18} aria-hidden />
          </button>
        )}
      </div>
      <div className={styles.select}>
        <ListFilter aria-hidden size={19} />
        <select aria-label="Статус заявки" value={status}
          onChange={event => onChange('status', event.target.value)}>
          <option value="">Все статусы</option>
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden size={17} />
      </div>
    </div>
  )
}
