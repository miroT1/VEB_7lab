import { searchTelegram } from './search.mjs';
import { generateAnswer } from './llm.mjs';

export async function askTelegram(question) {
    const results = await searchTelegram(question);

    const sources = [...new Map(
        results.flatMap(p => p.payload.sources)
            .map(source => [source.id, source])
    ).values()];

    const noEvidence = {
        answer: 'Не найдено сообщений, подтверждающих ответ.',
        sources: []
    };

    if (!sources.length) return noEvidence;

    const result = await generateAnswer(question, sources);

        if (typeof result.answer !== 'string' ||
        !Array.isArray(result.sourceIds)) {
        return noEvidence;
    }

    const mentionedIds = [...result.answer.matchAll(/\bID\s*[:#]?\s*(\d+)/gi)]
        .map(match => Number(match[1]));

    const ids = [...new Set([
        ...result.sourceIds,
        ...mentionedIds
    ])];

    if (!ids.length ||
        !ids.every(id => sources.some(s => s.id === id))) {
        return noEvidence;
    }

    return {
        answer: result.answer,
        sources: sources.filter(s => ids.includes(s.id))
    };
}