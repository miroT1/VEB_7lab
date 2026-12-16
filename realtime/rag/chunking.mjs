export function createChunks(messages, maxLength = 800) {
    const chunks = [];

    for (const group of groupMessages(messages)) {
        let chunk = { text: '', sources: [] };

        for (const message of group) {
            const prefix = `[ID ${message.id}] `;
            let text = message.text;

            while (text.length > 0) {
                let end = Math.min(text.length, maxLength - prefix.length);

                if (end < text.length) {
                    const space = text.lastIndexOf(' ', end);

                    if (space > 0) end = space;
                }

                const part = prefix + text.slice(0, end);

                if (chunk.text.length + part.length + 1 > maxLength && chunk.text) {
                    chunks.push(chunk);
                    chunk = { text: '', sources: [] };
                }

                chunk.text += (chunk.text ? '\n' : '') + part;
                chunk.sources.push(message);

                text = text.slice(end).trimStart();
            }
        }

        if (chunk.text) chunks.push(chunk);
    }

    return chunks;
}


export function groupMessages(messages) {
    const byId = new Map(messages.map(m => [m.id, m]));
    const groups = new Map();

    for (const message of messages) {
        let root = message;

        while (byId.has(root.replyToId) && root.replyToId < root.id) {
            root = byId.get(root.replyToId);
        }

        if (!groups.has(root.id)) {
            groups.set(root.id, []);
        }

        groups.get(root.id).push(message);
    }

    return Array.from(groups.values());
}