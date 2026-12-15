import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <h1>404. Страница не найдена</h1>
      <Link to="/">Вернуться в журнал</Link>
    </div>
  )
}
