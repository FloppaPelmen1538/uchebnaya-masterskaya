import { CircleAlert, LoaderCircle, RotateCw, SearchX } from 'lucide-react'
import styles from './RequestStatus.module.css'

interface Props {
  message: string
  loading?: boolean
  retry?: () => void
  reset?: () => void
}

export function RequestStatus({ message, loading, retry, reset }: Props) {
  const Icon = loading ? LoaderCircle : retry ? CircleAlert : SearchX
  return (
    <div className={styles.box} role={retry ? 'alert' : 'status'}>
      <Icon aria-hidden size={26} className={loading ? styles.spinner : undefined} />
      <p>{message}</p>
      {retry && <button onClick={retry}><RotateCw aria-hidden size={16} /> Повторить</button>}
      {reset && <button onClick={reset}>Сбросить фильтры</button>}
    </div>
  )
}
