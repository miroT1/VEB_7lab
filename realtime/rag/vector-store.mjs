import { EMBEDDING_SIZE } from './embeddings.mjs';

const QDRANT_URL = process.env.QDRANT_URL ?? 'http://qdrant:6333';
const COLLECTION = 'telegram_messages';

export async function createCollection() {
    const response = await fetch(
        `${QDRANT_URL}/collections/${COLLECTION}`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                vectors: {
                    size: EMBEDDING_SIZE,
                    distance: 'Cosine'
                }
            })
        }
    );

    if (!response.ok) {
        throw new Error(`Ошибка Qdrant: ${response.status}`);
    }

    return response.json();
}


export async function saveChunks(chunks, vectors, offset = 0) {
    const points = chunks.map((chunk, index) => ({
        id: offset + index + 1,
        vector: vectors[index],
        payload: {
            text: chunk.text,
            sources: chunk.sources
        }
    }));

    const response = await fetch(
        `${QDRANT_URL}/collections/${COLLECTION}/points?wait=true`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ points })
        }
    );

    if (!response.ok) {
        throw new Error(`Ошибка сохранения: ${response.status}`);
    }

    return response.json();
}


export async function resetCollection() {
    const response = await fetch(
        `${QDRANT_URL}/collections/${COLLECTION}`,
        { method: 'DELETE' }
    );

    if (!response.ok && response.status !== 404) {
        throw new Error('Не удалось очистить коллекцию');
    }

    return createCollection();
}


export async function searchChunks(vector, limit = 5) {
    const response = await fetch(
        `${QDRANT_URL}/collections/${COLLECTION}/points/query`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: vector,
                limit,
                score_threshold: 0.55,
                with_payload: true
            })
        }   
    );

    if (!response.ok) {
        throw new Error(`Ошибка поиска: ${response.status}`);
    }

    const data = await response.json();
    return data.result.points;
}