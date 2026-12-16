<script>
    import { onMount } from 'svelte';

    /** @typedef {{jobId: string, stage: string, processed: number, total: number, error?: string}} Job */
    /** @typedef {{id: number, author: string, date: string, text: string}} Source */

    /** @type {Job | null} */
    let job = $state(null);

    /** @type {Source[]} */
    let sources = $state([]);

    let question = $state('');
    let answer = $state('');
    let message = $state('');
    let starting = $state(false);
    let asking = $state(false);

    let indexing = $derived.by(() => {
        return starting || (
            job !== null &&
            !['completed', 'failed'].includes(job.stage)
        );
    });

    // ! Запрос к API
    /** @param {string} path @param {RequestInit} options */
    async function api(path, options = {}) {
        const response = await fetch(path, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error ?? 'Ошибка запроса');
        }

        return data;
    }

    // ! Получение прогресса через WebSocket
    onMount(() => {
        /** @param {Event} event */
        function receiveProgress(event) {
            const data = /** @type {CustomEvent<Job>} */ (event).detail;

            if (job?.jobId === data.jobId) {
                job = data;
            }
        }

        window.addEventListener('rag-progress', receiveProgress);

        return () => {
            window.removeEventListener('rag-progress', receiveProgress);
        };
    });

    // ! Запуск индексации
    async function startIndexing() {
        if (indexing || asking) return;

        starting = true;
        message = '';
        job = null;

        try {
            job = await api('/api/rag/index', { method: 'POST' });

            const current = await api(`/api/rag/jobs/${job?.jobId}`);

            if (job && current.processed >= job.processed &&
                !['completed', 'failed'].includes(job.stage)) {
                job = current;
            }
        } catch (error) {
            message = error instanceof Error ? error.message : 'Ошибка индексации';
        } finally {
            starting = false;
        }
    }

    // ! Отправка вопроса
    /** @param {SubmitEvent} event */
    async function ask(event) {
        event.preventDefault();

        if (asking || indexing || !question.trim()) return;

        asking = true;
        message = '';
        answer = '';
        sources = [];

        try {
            const data = await api('/api/rag/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question })
            });

            answer = data.answer;
            sources = data.sources;
        } catch (error) {
            message = error instanceof Error ? error.message : 'Ошибка поиска';
        } finally {
            asking = false;
        }
    }
</script>

<svelte:head>
    <title>RAG — поиск по Telegram</title>
</svelte:head>

<main>
    <h1>Поиск по Telegram</h1>

    <!-- ! Индексация -->
    <section class="panel rag-panel">
        <h2>Индексация переписки</h2>

        <button onclick={startIndexing} disabled={indexing || asking}>
            {indexing ? 'Индексация...' : 'Запустить индексацию'}
        </button>

        {#if job}
            <div role="status">
                <p>Задача: {job.jobId}</p>
                <p>Этап: {job.stage}</p>

                <progress value={job.processed} max={job.total || 1}></progress>

                <p>Обработано: {job.processed} из {job.total}</p>

                {#if job.stage === 'completed'}
                    <p>Индексация завершена.</p>
                {:else if job.stage === 'failed'}
                    <p>{job.error}</p>
                {/if}
            </div>
        {/if}
    </section>

    <!-- ! Вопрос пользователя -->
    <form class="panel rag-panel" onsubmit={ask}>
        <label for="question">Вопрос по объявлениям</label>

        <textarea
            id="question"
            bind:value={question}
            placeholder="Введите вопрос..."
            maxlength={1000}
            required
            disabled={asking || indexing}
        ></textarea>

        <button disabled={asking || indexing || !question.trim()}>
            {asking ? 'Формируется ответ...' : 'Получить ответ'}
        </button>
    </form>

    {#if message}
        <p class="form-message" role="alert">{message}</p>
    {/if}

    <!-- ! Ответ и источники -->
    {#if answer}
        <section class="panel rag-panel">
            <h2>Ответ</h2>
            <p class="answer">{answer}</p>

            <h2>Сообщения-источники</h2>

            {#each sources as source (source.id)}
                <article class="source">
                    <p>{source.text}</p>
                    <small>Автор: {source.author}</small>
                    <small>Дата: {source.date}</small>
                    <small>ID: {source.id}</small>
                </article>
            {:else}
                <p>Подтверждающие сообщения отсутствуют.</p>
            {/each}
        </section>
    {/if}
</main>

<style>
    .rag-panel {
        padding: 20px;
        margin-bottom: 16px;
    }

    textarea {
        margin: 10px 0;
    }

    progress {
        width: 100%;
    }

    .source {
        padding: 16px 0;
        border-top: 1px solid var(--border);
    }

    .source p, .answer {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        color: var(--text);
    }

    small {
        display: block;
        color: var(--muted);
        overflow-wrap: anywhere;
    }
</style>