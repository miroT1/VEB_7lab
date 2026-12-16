import { loadMessages, cleanMessages } from './telegram.mjs';
import { createChunks } from './chunking.mjs';
import { embedTexts } from './embeddings.mjs';
import { resetCollection, saveChunks } from './vector-store.mjs';

export async function indexTelegram(onProgress = () => {}) {
    const messages = cleanMessages(
        await loadMessages(process.env.RAG_DATA_FILE)
    );

    const chunks = createChunks(messages);

    if (!chunks.length) {
        throw new Error('Нет данных для индексации');
    }

    await resetCollection();

    const batchSize = 16;

    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const vectors = await embedTexts(batch.map(c => c.text));

        await saveChunks(batch, vectors, i);

        onProgress({
            stage: 'indexing',
            processed: i + batch.length,
            total: chunks.length
        });
    }

    return {
        messages: messages.length,
        chunks: chunks.length
    };
}