import { json } from '@sveltejs/kit';
import { REALTIME_URL } from '$app/env/private';

/** @type {import('./$types').RequestHandler} */
async function handle({ locals, cookies, params, request }) {

    // ! Проверка прав администратора
    if (locals.user?.role !== 'ADMIN') {
        return json({ error: 'Нет доступа' }, { status: 403 });
    }

    // ! Проверка маршрута
    const path = params.path;
    const method = request.method;

    const allowed =
        (method === 'POST' && ['index', 'ask'].includes(path)) ||
        (method === 'GET' && /^jobs\/[0-9a-f-]{36}$/i.test(path));

    if (!allowed) {
        return json({ error: 'Маршрут не найден' }, { status: 404 });
    }

    // ! Перенаправление запроса в Node.js
    try {
        const response = await fetch(
            `${REALTIME_URL}/internal/rag/${path}`,
            {
                method,
                headers: {
                    Authorization: `Bearer ${cookies.get('accessToken')}`,
                    'Content-Type': 'application/json'
                },
                body: path === 'ask' ? await request.text() : undefined
            }
        );

        return json(await response.json(), { status: response.status });
    } catch {
        return json({ error: 'RAG недоступен' }, { status: 503 });
    }
}

export { handle as GET, handle as POST };