const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434';

export const EMBEDDING_MODEL = 'qwen3-embedding:0.6b';
export const EMBEDDING_SIZE = 1024;

export async function embedTexts(texts) {
    const response = await fetch(`${OLLAMA_URL}/api/embed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: EMBEDDING_MODEL,
            input: texts
        })
    });

    if (!response.ok) {
        throw new Error(`Ошибка Ollama: ${response.status}`);
    }

    const data = await response.json();

    return data.embeddings;
}