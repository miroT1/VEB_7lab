import { embedTexts } from './embeddings.mjs';
import { searchChunks } from './vector-store.mjs';

export async function searchTelegram(question) {
    const query = `Instruct: Retrieve relevant Telegram marketplace messages.
Query: ${question}`;

    const [vector] = await embedTexts([query]);

    return searchChunks(vector);
}