const MusicHistory = (() => {
  const { oral, listening, composers, notes } = MusicHistoryData;
  const audioTotal = listening.reduce((total, group) => total + group.items.length, 0);
  const audioIds = new Set(listening.flatMap(group => group.items.map((_, i) => group.id + '-' + i)));
  let view = 'oral';
  let topicId = oral[0].id;
  let composer = 'all';
  let accountKey = '';
  let learned = new Set();

  function render(account = '') {
    const key = 'goon.music-history.progress.v1:' + account;
    if (key !== accountKey) {
      accountKey = key;
      try {
        learned = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
      } catch {
        learned = new Set();
      }
    }
    return `<article class="mhr" lang="ru" aria-labelledby="mhr-title">
      <header class="mhr-header">
        <p class="mhr-course">II курс · Академическое пение · Зимняя сессия</p>
        <h1 id="mhr-title">История музыки</h1>
        <p>Подготовка по списку преподавателя</p>
      </header>
      <div class="mhr-body">
        <div class="mhr-toolbar">
          <div class="mhr-modes" role="group" aria-label="Раздел подготовки">
            <button type="button" data-mhr-view="oral" aria-pressed="${view === 'oral'}">Устный экзамен</button>
            <button type="button" data-mhr-view="listen" aria-pressed="${view === 'listen'}">Музыкальная викторина</button>
          </div>
          <p class="mhr-progress" data-mhr-progress role="status">${progressText()}</p>
        </div>
        <div data-mhr-content>${view === 'oral' ? renderOral() : renderListening()}</div>
      </div>
    </article>`;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    })[char]);
  }

  function links(entries) {
    return entries.map(([label, url]) => link(label, url)).join('');
  }

  function link(label, url) {
    return `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} ↗</a>`;
  }

  function progressText() {
    const oralDone = oral.filter(topic => learned.has(topic.id)).length;
    const audioDone = [...learned].filter(id => audioIds.has(id)).length;
    return `Темы ${oralDone} / ${oral.length} · Викторина ${audioDone} / ${audioTotal}`;
  }

  function check(id, label) {
    return `<label class="mhr-check"><input type="checkbox" data-mhr-learned="${escapeHTML(id)}"${learned.has(id) ? ' checked' : ''}> ${label}</label>`;
  }

  function renderOral() {
    const index = oral.findIndex(topic => topic.id === topicId);
    const topic = oral[index];
    const nav = oral.map((entry, i) =>
      `<button type="button" data-mhr-topic="${entry.id}" aria-current="${entry === topic ? 'true' : 'false'}">
        <span class="mhr-number">${i + 1}</span><span>${escapeHTML(entry.ru)}</span>
        <span data-mhr-topic-status="${entry.id}" aria-label="${learned.has(entry.id) ? 'Тема выучена' : ''}">${learned.has(entry.id) ? '✓' : ''}</span>
      </button>`).join('');
    return `<div class="mhr-oral">
      <details class="mhr-mobile-nav"><summary>Выбрать тему · ${index + 1} / ${oral.length}</summary><nav data-mhr-mobile-topics aria-label="Экзаменационные темы">${nav}</nav></details>
      <nav class="mhr-desktop-nav" aria-label="Экзаменационные темы">${nav}</nav>
      <section class="mhr-answer" aria-labelledby="mhr-question">
        <div class="mhr-card-head">
          <div><p class="mhr-overline">Тема ${index + 1} / ${oral.length}</p>
          <h2 id="mhr-question" tabindex="-1">${escapeHTML(topic.ru)}</h2></div>
          ${check(topic.id, 'Могу ответить')}
        </div>
        <div class="mhr-cues">
          <h3>План ответа</h3>
          <ol>${topic.key.map(line => `<li>${escapeHTML(line)}</li>`).join('')}</ol>
        </div>
        <details class="mhr-answer-text" open>
          <summary>Пример ответа</summary>
          <div lang="ru">${topic.answer.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join('')}</div>
        </details>
        <details class="mhr-sources"><summary>Источники</summary><div>${links(topic.sources)}</div></details>
        <div class="mhr-pagination">
          ${index > 0 ? `<button type="button" data-mhr-topic="${oral[index - 1].id}">← Предыдущая тема</button>` : '<span></span>'}
          ${index < oral.length - 1 ? `<button type="button" data-mhr-topic="${oral[index + 1].id}">Следующая тема →</button>` : ''}
        </div>
      </section>
    </div>`;
  }

  function renderListening() {
    const groups = listening.filter(group => composer === 'all' || group.composer === composer);
    return `<section aria-label="Музыкальная викторина">
      <div class="mhr-listen-intro">
        <label>Композитор <select data-mhr-composer>
          <option value="all">Все</option>
          ${Object.entries(composers).map(([id, name]) => `<option value="${id}"${id === composer ? ' selected' : ''}>${escapeHTML(name)}</option>`).join('')}
        </select></label>
        <p>Сначала послушайте запись, затем откройте подсказку. В альбоме ищите фрагмент по номеру части или названию в оригинале.</p>
      </div>
      <details class="mhr-numbering"><summary>Примечания к списку и записям</summary>
        <ul>${notes.map(note => `<li>${escapeHTML(note)}</li>`).join('')}</ul>
      </details>
      <div data-mhr-groups>${groups.map(group => renderGroup(group, composer !== 'all')).join('')}</div>
    </section>`;
  }

  function renderGroup(group, expanded) {
    const name = composers[group.composer];
    return `<details class="mhr-group"${expanded ? ' open' : ''}>
      <summary><span><strong>${escapeHTML(group.ru)}</strong></span>
      <span class="mhr-group-count">${escapeHTML(name)} · ${group.items.length} фрагм.</span></summary>
      <div class="mhr-group-body">
        <div class="mhr-links">${links(group.recordings)}</div>
        <ol>${group.items.map(([number, title, clue, url], index) => `
          <li class="mhr-track">
            <div class="mhr-track-head"><span class="mhr-number">${escapeHTML(number)}</span>
              <div><strong>${escapeHTML(title)}</strong></div>
              ${check(group.id + '-' + index, 'Узнаю на слух')}
            </div>
            <div class="mhr-track-actions">
              ${url ? link('Слушать фрагмент', url) : ''}
              <details class="mhr-clue"><summary>На что обратить внимание</summary><p>${escapeHTML(clue)}</p></details>
            </div>
          </li>`).join('')}</ol>
      </div>
    </details>`;
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('.mhr button[data-mhr-view], .mhr button[data-mhr-topic]');
    if (!button) return;
    const article = button.closest('.mhr');
    const content = article.querySelector('[data-mhr-content]');
    if (button.dataset.mhrView) {
      if (view === button.dataset.mhrView) return;
      view = button.dataset.mhrView;
      for (const mode of article.querySelectorAll('[data-mhr-view]')) {
        mode.setAttribute('aria-pressed', String(mode === button));
      }
      content.innerHTML = view === 'oral' ? renderOral() : renderListening();
      return;
    }
    topicId = button.dataset.mhrTopic;
    content.innerHTML = renderOral();
    const title = content.querySelector('#mhr-question');
    title.focus({preventScroll: true});
    if (!article.querySelector('.mhr-desktop-nav').offsetWidth || button.closest('.mhr-pagination')) {
      title.scrollIntoView({block:'nearest'});
    }
  });

  document.addEventListener('change', event => {
    const input = event.target;
    const article = input.closest('.mhr');
    if (!article) return;
    if (input.matches('[data-mhr-composer]')) {
      composer = input.value;
      const groups = listening.filter(group => composer === 'all' || group.composer === composer);
      article.querySelector('[data-mhr-groups]').innerHTML = groups.map(group => renderGroup(group, composer !== 'all')).join('');
      return;
    }
    const id = input.dataset.mhrLearned;
    if (!id) return;
    if (input.checked) learned.add(id);
    else learned.delete(id);
    try {
      localStorage.setItem(accountKey, JSON.stringify([...learned]));
    } catch {
      // Keep the progress for the current page if storage is unavailable.
    }
    article.querySelector('[data-mhr-progress]').textContent = progressText();
    for (const status of article.querySelectorAll('[data-mhr-topic-status]')) {
      if (status.dataset.mhrTopicStatus === id) {
        status.textContent = input.checked ? '✓' : '';
        status.setAttribute('aria-label', input.checked ? 'Тема выучена' : '');
      }
    }
  });

  return { render };
})();
