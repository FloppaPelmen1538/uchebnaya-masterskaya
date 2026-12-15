import { randomBytes } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { SignJWT, jwtVerify } from 'jose'
import type { PreviewServer, ViteDevServer } from 'vite'
import { fieldLimits, statusLabels } from '../src/types/request'
import type { RepairRequest } from '../src/types/request'
import type { LoginResponse, User } from '../src/types/auth'
import seed from './requests.json'

const student: User = { username: 'student', name: 'Студент' }

function send(res: ServerResponse, code: number, body: unknown) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown> | null> {
  let text = ''
  req.setEncoding('utf8')
  for await (const part of req) {
    text += part
    if (text.length > 10000) return null
  }
  try {
    const body = JSON.parse(text)
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null
  } catch {
    return null
  }
}

async function authorized(req: IncomingMessage, key: Uint8Array) {
  const match = req.headers.authorization?.match(/^Bearer (\S+)$/)
  if (!match) return false
  try {
    await jwtVerify(match[1], key, {
      algorithms: ['HS256'], subject: student.username, requiredClaims: ['exp'],
    })
    return true
  } catch {
    return false
  }
}

function validField(value: unknown, limit: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= limit
}

export function installApi(server: ViteDevServer | PreviewServer) {
  const key = randomBytes(32)
  const requests = seed.map((item): RepairRequest => {
    const { status } = item
    if (!Object.hasOwn(statusLabels, status)) throw new Error('Неизвестный статус заявки')
    return { ...item, status: status as RepairRequest['status'] }
  })
  let lastId = Math.max(0, ...requests.map(item => item.id))

  server.middlewares.use('/api', async (req, res) => {
    const path = req.url?.split('?')[0]
    const method = req.method
    try {
      if (method === 'GET' && path === '/requests') {
        return send(res, 200, requests)
      }

      const details = path?.match(/^\/requests\/(\d+)$/)
      if (method === 'GET' && details) {
        const item = requests.find(request => request.id === Number(details[1]))
        if (!item) return send(res, 404, { message: 'Заявка не найдена' })
        return send(res, 200, item)
      }

      if (method === 'POST' && path === '/auth/login') {
        const body = await readBody(req)
        if (!body?.username || !body.password) {
          return send(res, 400, { message: 'Введите логин и пароль' })
        }
        if (body.username !== student.username || body.password !== 'student123') {
          return send(res, 401, { message: 'Неверный логин или пароль' })
        }
        const token = await new SignJWT({})
          .setProtectedHeader({ alg: 'HS256' })
          .setSubject(student.username)
          .setIssuedAt()
          .setExpirationTime('1h')
          .sign(key)
        return send(res, 200, { token, user: student } satisfies LoginResponse)
      }

      const getUser = method === 'GET' && path === '/auth/me'
      const create = method === 'POST' && path === '/requests'
      if (!getUser && !create) return send(res, 404, { message: 'Адрес не найден' })
      if (!await authorized(req, key)) {
        return send(res, 401, { message: 'Сессия истекла. Войдите снова.' })
      }
      if (getUser) return send(res, 200, student)

      const body = await readBody(req)
      const { title, equipment, room, description } = body ?? {}
      if (!validField(title, fieldLimits.title) || !validField(equipment, fieldLimits.equipment) ||
          !validField(room, fieldLimits.room) || !validField(description, fieldLimits.description)) {
        return send(res, 400, { message: 'Проверьте заполнение всех полей заявки' })
      }

      const request: RepairRequest = {
        id: ++lastId,
        title: title.trim(),
        equipment: equipment.trim(),
        room: room.trim(),
        description: description.trim(),
        status: 'new',
        createdAt: new Date().toISOString(),
        author: student.name,
      }
      requests.unshift(request)
      send(res, 201, request)
    } catch {
      send(res, 500, { message: 'Не удалось обработать запрос' })
    }
  })
}
