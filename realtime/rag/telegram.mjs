import { readFile } from 'node:fs/promises';

export async function loadMessages(filePath) {
    const content = await readFile(filePath, 'utf8');
    const data = JSON.parse(content);

    return data.messages;
}

export function cleanMessages(messages) {
    return messages
        .filter(message => message.type === 'message')
        .map(message => ({
            id: message.id,
            replyToId: message.reply_to_message_id ?? null,
            author: message.from ?? 'Неизвестен',
            date: message.date,
            text: Array.isArray(message.text)
                ? message.text.map(part =>
                    typeof part === 'string' ? part : part.text
                ).join('').trim()
                : (message.text ?? '').trim()
        }))
        .filter(message => message.text.length > 0);
}