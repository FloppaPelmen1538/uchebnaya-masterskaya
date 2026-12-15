export interface RepairRequest {
  id: number
  title: string
  description: string
  room: string
  equipment: string
  status: 'new' | 'in_progress' | 'completed'
  createdAt: string
  author: string
}

export type RequestDraft = Pick<RepairRequest, 'title' | 'description' | 'room' | 'equipment'>

export const statusLabels = {
  new: 'Новая',
  in_progress: 'В работе',
  completed: 'Выполнена',
} satisfies Record<RepairRequest['status'], string>

export const fieldLimits = { title: 120, equipment: 80, room: 40, description: 1500 }

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'short', year: 'numeric',
  }).replace(' г.', '')
}
