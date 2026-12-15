import { Link, useLocation } from 'react-router-dom'
import {
  ArrowDown, ArrowUp, Camera, ChevronLeft, ChevronRight, Headphones,
  Keyboard, Laptop, Monitor, Mouse, Network, PcCase, Presentation,
  Printer, Projector, ScanLine, Speaker, Wrench, type LucideIcon,
} from 'lucide-react'
import { formatDate, type RepairRequest } from '../../types/request'
import { StatusBadge } from '../StatusBadge'
import styles from './RequestList.module.css'

const equipmentIcons: Record<string, LucideIcon> = {
  'Компьютерная мышь': Mouse, 'Монитор': Monitor, 'Лазерный принтер': Printer,
  'Клавиатура': Keyboard, 'Проектор': Projector, 'Акустическая система': Speaker,
  'Ноутбук': Laptop, 'Сетевой коммутатор': Network, 'Веб-камера': Camera,
  'Сканер': ScanLine, 'Гарнитура': Headphones, 'Интерактивная доска': Presentation,
  'Системный блок': PcCase,
}
const pageSize = 8

interface Props {
  items: RepairRequest[]
  page: number
  ascending: boolean
  onSort: () => void
  onPage: (page: number) => void
}

export function RequestList({ items, page, ascending, onSort, onPage }: Props) {
  const { search } = useLocation()
  const pageCount = Math.ceil(items.length / pageSize)
  const current = Number.isInteger(page) && page > 0 && page <= pageCount ? page : 1
  const start = (current - 1) * pageSize
  const ordered = [...items].sort((a, b) => {
    const difference = Date.parse(a.createdAt) - Date.parse(b.createdAt)
    return ascending ? difference : -difference
  })
  const rows = ordered.slice(start, start + pageSize)
  const Arrow = ascending ? ArrowUp : ArrowDown

  return (
    <div className={styles.panel}>
      <table className={styles.table} aria-label="Заявки на ремонт">
        <thead>
          <tr>
            <th>№</th>
            <th>Неисправность</th>
            <th>Аудитория</th>
            <th>Статус</th>
            <th aria-sort={ascending ? 'ascending' : 'descending'}>
              <button onClick={onSort} aria-label="Сортировать по дате">
                Дата <Arrow size={15} aria-hidden />
              </button>
            </th>
            <th aria-label="Открыть" />
          </tr>
        </thead>
        <tbody>
          {rows.map(item => {
            const Icon = Object.hasOwn(equipmentIcons, item.equipment) ? equipmentIcons[item.equipment] : Wrench
            return (
              <tr key={item.id}>
                <td className={styles.id}>{item.id}</td>
                <td className={styles.issue}>
                  <div className={styles.info}>
                    <span className={styles.icon}><Icon aria-hidden size={20} strokeWidth={1.8} /></span>
                    <div>
                      <Link to={'/requests/' + item.id} state={{ search }}>{item.title}</Link>
                      <div className={styles.equipment}>{item.equipment}</div>
                    </div>
                  </div>
                </td>
                <td className={styles.room}>{item.room}</td>
                <td className={styles.status}><StatusBadge status={item.status} /></td>
                <td className={styles.date}><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></td>
                <td className={styles.arrow}><ChevronRight size={18} aria-hidden /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className={styles.footer}>
        <span>{start + 1}–{start + rows.length} из {items.length}</span>
        {pageCount > 1 && (
          <nav aria-label="Страницы журнала">
            <button disabled={current === 1} onClick={() => onPage(current - 1)} aria-label="Предыдущая страница">
              <ChevronLeft size={17} aria-hidden />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => (
              <button key={number} aria-current={current === number ? 'page' : undefined}
                onClick={() => onPage(number)}>{number}</button>
            ))}
            <button disabled={current === pageCount} onClick={() => onPage(current + 1)} aria-label="Следующая страница">
              <ChevronRight size={17} aria-hidden />
            </button>
          </nav>
        )}
      </div>
    </div>
  )
}
