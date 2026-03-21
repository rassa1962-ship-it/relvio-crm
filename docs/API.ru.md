# Mini MH — API Документация

## Базовый URL

```
Разработка: http://localhost:3001/api
Продакшн:  https://api.mini-mh.com/api (будущее)
```

---

## Эндпоинты

### POST /leads

Создать новый лид из конвертации упражнения.

#### Запрос

```http
POST /leads
Content-Type: application/json
```

```typescript
interface CreateLeadRequest {
  specialist_id: string;        // UUID назначенного специалиста
  mh_segment_code: string;    // Сегмент упражнения (например, "sleep_exercise_converter")
  contact_channel: ContactChannel;
  contact_value: string;
  meta?: {
    name?: string;
    score?: number;           // Оценка 1-10 эффективности упражнения
    note?: string;
    source?: string;
  };
}

type ContactChannel = 'telegram' | 'email' | 'phone' | 'in_app';
```

#### Ответ

**Успех (201 Created):**
```json
{
  "id": "a60332b3-3d74-4711-bd14-073af804cc3e",
  "specialist_id": "671ea27d-4566-4690-bbbb-580d7f5e7c12",
  "client_id": null,
  "campaign_id": null,
  "mh_segment_code": "sleep_exercise_converter",
  "contact_channel": "telegram",
  "contact_value": "@username",
  "status": "new",
  "created_at": "2026-03-20T22:13:51.937271+00:00",
  "updated_at": "2026-03-20T22:13:51.937271+00:00",
  "meta": {
    "name": "Test User",
    "score": 8
  },
  "assigned_at": "2026-03-20T22:13:51.244+00:00",
  "first_contact_at": null,
  "price": null,
  "paid_at": null
}
```

**Ошибка (400 Bad Request):**
```json
{
  "error": "Validation error: specialist_id is required"
}
```

**Ошибка (500 Internal Server Error):**
```json
{
  "error": "Internal error"
}
```

---

## Определение канала

Frontend использует автоматическое определение канала:

```typescript
function detectChannel(contact: string): { channel: ContactChannel; value: string } {
  const lower = contact.toLowerCase().trim();
  
  if (lower.startsWith('@') || lower.includes('telegram')) {
    return { channel: 'telegram', value: contact.trim() };
  }
  if (lower.includes('@')) {
    return { channel: 'email', value: contact.trim() };
  }
  if (/^[\d\s\-\+\(\)]+$/.test(lower)) {
    return { channel: 'phone', value: contact.replace(/\s/g, '') };
  }
  
  return { channel: 'in_app', value: contact.trim() };
}
```

---

## Сегменты

| Упражнение | Код сегмента | Описание |
|------------|--------------|----------|
| Сон | `sleep_exercise_converter` | 4-2-6 дыхание |
| Будущее | `{slug}_converter` | Динамически на основе упражнения |

---

## Интеграция с Frontend

### Установка

```typescript
// lib/crmApi.ts
import { sendLeadToCRM } from './crmApi';
```

### Использование

```typescript
import { sendLeadToCRM } from '@/lib/crmApi';

async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  
  const result = await sendLeadToCRM({
    name: 'Имя пользователя',           // Опционально
    contact: '@telegram',               // Обязательно
    mh_segment_code: 'sleep_exercise_converter',
    score: 8,                          // 1-10
    note: 'Упражнение помогло расслабиться'
  });
  
  if (result) {
    // Успех - редирект на thanks
    router.push('/thanks');
  } else {
    // Ошибка - показать сообщение
    setError('Не удалось отправить');
  }
}
```

### Обработка ошибок

```typescript
try {
  const result = await sendLeadToCRM(data);
  
  if (result) {
    // Успех
    console.log('Лид создан:', result.id);
  }
} catch (error) {
  // Обработка ошибки
  console.error('Ошибка:', error);
}
```

---

## Ограничения скорости

| Эндпоинт | Лимит | Окно |
|----------|-------|-------|
| POST /leads | 100 запросов | 1 минута |

---

## Аутентификация

В данный момент аутентификация не требуется для отправки лидов (публичный эндпоинт).

**Будущее:** API key аутентификация для админских эндпоинтов.

---

## Webhooks (Будущее)

```typescript
interface WebhookPayload {
  event: 'lead.created' | 'lead.assigned' | 'lead.status_changed';
  data: {
    id: string;
    status: string;
    // ... другие поля
  };
  timestamp: string;
}
```

---

## История изменений

### 2026-03-21
- Начальная документация API
- Документирован эндпоинт отправки лидов
- Документирована логика определения канала

---

*Версия документа: 1.0*
*Последнее обновление: 2026-03-21*
