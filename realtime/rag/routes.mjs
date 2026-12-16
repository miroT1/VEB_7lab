import { enqueueIndexing, getJob } from './queue.mjs';
import { adminAccessStatus } from '../authorization.mjs';
import { askTelegram } from './answer.mjs';

export async function handleRag(request, response, path, sendJson, publish) {

    // ! Проверка прав администратора
    const status = await adminAccessStatus(request.headers.authorization);

    if (status !== 200) {
        return sendJson(response, status, { error: 'Нет доступа' });
    }

    // ! Обработка вопроса пользователя
    if (path === '/internal/rag/ask' && request.method === 'POST') {
        let body = '';

        request.setEncoding('utf8');

        for await (const part of request.iterator({ destroyOnReturn: false })) {
            body += part;

            if (body.length > 4096) {
                response.setHeader('Connection', 'close');
                return sendJson(response, 413, { error: 'Запрос слишком большой' });
            }
        }

        let data;

        try {
            data = JSON.parse(body || '{}');
        } catch {
            return sendJson(response, 400, { error: 'Некорректный JSON' });
        }

        const question = data?.question;

        if (typeof question !== 'string' ||
            !question.trim() ||
            question.length > 1000) {
            return sendJson(response, 400, { error: 'Некорректный вопрос' });
        }

        try {
            return sendJson(response, 200, await askTelegram(question.trim()));
        } catch {
            return sendJson(response, 503, { error: 'Не удалось получить ответ' });
        }
    }

    // ! Запуск индексации
    if (path === '/internal/rag/index' && request.method === 'POST') {
        const job = enqueueIndexing(data => {
            publish({ type: 'rag.progress', ...data });
        });

        return sendJson(response, 202, job);
    }

    // ! Получение состояния задачи
    const match = path.match(/^\/internal\/rag\/jobs\/([^/]+)$/);

    if (match && request.method === 'GET') {
        const job = getJob(match[1]);

        return job
            ? sendJson(response, 200, job)
            : sendJson(response, 404, { error: 'Задача не найдена' });
    }

    return sendJson(response, 404, { error: 'Маршрут не найден' });
}