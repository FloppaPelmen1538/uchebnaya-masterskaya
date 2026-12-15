import { statusLabels, type RepairRequest } from '../../types/request'
import styles from './StatusBadge.module.css'

interface Props {
  status: RepairRequest['status']
}

export function StatusBadge({ status }: Props) {
  return <span className={styles.badge + ' ' + styles[status]}>{statusLabels[status]}</span>
}
