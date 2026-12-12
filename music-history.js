const MusicHistory = (() => {
  const { oral, listening, composers, notes } = MusicHistoryData;
  const audioTotal = listening.reduce((total, group) => total + group.items.length, 0);
  const audioIds = new Set(listening.flatMap(group => group.items.map((_, i) => group.id + '-' + i)));
  let view = new URLSearchParams(location.search).get('mode') === 'listen' ? 'listen' : 'oral';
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
        <p>Откройте произведение, чтобы услышать первую запись. Нажмите на название, чтобы выбрать другую.</p>
      </div>
      <details class="mhr-numbering"><summary>Примечания к списку и записям</summary>
        <ul>${notes.map(note => `<li>${escapeHTML(note)}</li>`).join('')}</ul>
      </details>
      <div data-mhr-groups>${groups.map(group => renderGroup(group, composer !== 'all')).join('')}</div>
    </section>`;
  }

  function timeText(seconds) {
    const n = Math.max(0, Math.floor(seconds));
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  }

  function renderGroup(group, expanded) {
    const name = composers[group.composer];
    const count = group.items.length;
    const unit = count === 1 ? 'запись' : count < 5 ? 'записи' : 'записей';
    return `<details class="mhr-group" data-group="${group.id}"${expanded ? ' open' : ''}>
      <summary><span><strong>${escapeHTML(group.ru)}</strong></span>
      <span class="mhr-group-count">${escapeHTML(name)} · ${count} ${unit}</span></summary>
      <div class="mhr-group-body">
        <ol>${group.items.map(([number, title, clue], index) => {
          const record = MusicHistoryAudio[group.id][index];
          return `<li class="mhr-track" data-index="${index}">
            <div class="mhr-track-head"><span class="mhr-number">${escapeHTML(number)}</span>
              <button type="button" class="mhr-title-play" data-play><strong>${escapeHTML(title)}</strong></button>
              ${check(group.id + '-' + index, 'Узнаю на слух')}
            </div>
            <div class="mhr-track-actions">
              <button type="button" class="mhr-play" data-play aria-expanded="false">
                <span class="mhr-play-label">▶ Слушать полностью</span> <span>${timeText(record.seconds)}</span>
              </button>
              <details class="mhr-clue"><summary>На что обратить внимание</summary><p>${escapeHTML(clue)}</p></details>
            </div>
            <div class="mhr-player" hidden></div>
          </li>`;
        }).join('')}</ol>
        <details class="mhr-extra"><summary>Альбомы, ноты и другие исполнения</summary>
          <div class="mhr-links">${links(group.recordings)}</div>
        </details>
      </div>
    </details>`;
  }

  let activeRow = null;
  let continuous = true;
  const soundKey = 'goon.music-history.sound.v1';
  let level = 100;
  let muted = false;
  try {
    const sound = JSON.parse(localStorage.getItem(soundKey));
    if (Number.isInteger(sound?.level) && sound.level > 0 && sound.level <= 100) {
      level = sound.level;
      muted = sound.muted === true;
    }
  } catch {
    // The player also works without browser storage.
  }

  function attachVolume(media, audio) {
    const controls = document.createElement('div');
    controls.className = 'mhr-volume';
    controls.innerHTML = `<button type="button" class="mhr-mute" aria-label="Без звука">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3z"/>
          <path class="mhr-waves" d="M16 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>
          <path class="mhr-silent" d="m16 9 6 6m0-6-6 6"/>
        </svg>
      </button>
      <input type="range" min="0" max="100" step="1" class="mhr-volume-range" aria-label="Громкость">
      <span class="mhr-percent" aria-hidden="true"></span>`;
    const button = controls.querySelector('button');
    const slider = controls.querySelector('input');
    const percent = controls.querySelector('.mhr-percent');
    // Some mobile browsers reserve volume control for the device buttons.
    let adjustable = false;
    try {
      audio.volume = 0.5;
      adjustable = audio.volume === 0.5;
    } catch {}
    if (!adjustable) {
      slider.remove();
      percent.textContent = 'Громкость регулируется на устройстве';
    }
    function applySound() {
      const value = muted ? 0 : level;
      if (adjustable) {
        audio.volume = value / 100;
        slider.value = value;
        slider.setAttribute('aria-valuetext', value + '%');
        percent.textContent = value + '%';
      }
      audio.muted = muted;
      button.setAttribute('aria-pressed', String(muted));
      button.title = muted ? 'Включить звук' : 'Выключить звук';
    }
    function saveSound() {
      applySound();
      try {
        localStorage.setItem(soundKey, JSON.stringify({level, muted}));
      } catch {
        // Keep the setting across tracks in this tab.
      }
    }
    button.onclick = () => {
      muted = !muted;
      saveSound();
    };
    slider.oninput = () => {
      const value = slider.valueAsNumber;
      muted = value === 0;
      if (!muted) level = value;
      saveSound();
    };
    applySound();
    media.append(controls);
  }

  const removal = new MutationObserver(() => {
    if (activeRow && !activeRow.isConnected) closePlayer();
  });

  function closePlayer() {
    if (!activeRow) return;
    removal.disconnect();
    const player = activeRow.querySelector('.mhr-player');
    const audio = player.querySelector('audio');
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    player.replaceChildren();
    player.hidden = true;
    const original = MusicHistoryAudio[activeRow.closest('.mhr-group').dataset.group][activeRow.dataset.index];
    activeRow.querySelector('.mhr-play span:last-child').textContent = timeText(original.seconds);
    activeRow.querySelector('.mhr-play-label').textContent = '▶ Слушать полностью';
    activeRow.querySelector('.mhr-play').setAttribute('aria-expanded', 'false');
    activeRow = null;
  }

  function openPlayer(row, alternate = false) {
    closePlayer();
    const group = row.closest('.mhr-group');
    const records = MusicHistoryAudio[group.dataset.group];
    const first = records[Number(row.dataset.index)];
    const track = alternate ? first.alt : first;
    const url = new URL(track.url);
    const youtube = url.hostname === 'www.youtube.com';
    const player = row.querySelector('.mhr-player');
    const title = row.querySelector('.mhr-title-play').textContent;
    const next = row.nextElementSibling;
    activeRow = row;
    removal.observe(row.closest('.mhr').parentNode, {childList:true});
    row.querySelector('.mhr-play-label').textContent = '× Закрыть плеер';
    row.querySelector('.mhr-play span:last-child').textContent = timeText(track.seconds);
    row.querySelector('.mhr-play').setAttribute('aria-expanded', 'true');
    player.hidden = false;
    player.innerHTML = `<div class="mhr-media"></div>
      <p class="mhr-status" role="status"></p>
      <div class="mhr-credit">
        ${link(youtube ? 'На YouTube · ' + track.source : track.source, track.page || track.url)}
        ${first.alt?.url.includes('youtube.com/') ? link('Другая запись на YouTube', first.alt.url) :
          first.alt ? `<button type="button" data-alternate>${alternate ? 'Основная запись' : 'Другая запись'}</button>` : ''}
        ${!youtube && next && !records[Number(next.dataset.index)].url.includes('youtube.com/')
          ? `<label><input type="checkbox" data-continuous ${continuous ? 'checked' : ''}> Слушать подряд</label>` : ''}
      </div>`;
    const media = player.querySelector('.mhr-media');
    const status = player.querySelector('.mhr-status');
    const other = player.querySelector('[data-alternate]');
    if (other) other.onclick = () => openPlayer(row, !alternate);
    const auto = player.querySelector('[data-continuous]');
    if (auto) auto.onchange = () => { continuous = auto.checked; };
    if (youtube) {
      const frame = document.createElement('iframe');
      frame.title = title;
      frame.className = 'mhr-video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + url.searchParams.get('v') + '?autoplay=1&playsinline=1&rel=0';
      if (location.protocol !== 'file:') media.append(frame);
      status.textContent = location.protocol === 'file:' ? 'Для просмотра откройте запись на YouTube по ссылке ниже.'
        : 'Если видео не запускается, нажмите ▶ или откройте запись по ссылке ниже.';
      return;
    }
    const audio = document.createElement('audio');
    const start = track.start || 0;
    let duration = track.seconds;
    let complete = false;
    let triedOtherFormat = false;
    media.innerHTML = `<div class="mhr-transport">
      <button type="button" class="mhr-toggle" aria-label="Воспроизвести">▶</button>
      <span class="mhr-time">0:00</span>
      <input type="range" min="0" max="${duration}" value="0" step="0.1" aria-label="Позиция воспроизведения">
      <span class="mhr-duration">${timeText(duration)}</span></div>`;
    media.append(audio);
    attachVolume(media, audio);
    const toggle = media.querySelector('.mhr-toggle');
    const position = media.querySelector('.mhr-transport input');
    const elapsed = media.querySelector('.mhr-time');
    function update(seconds) {
      position.value = seconds;
      elapsed.textContent = timeText(seconds);
      position.setAttribute('aria-valuetext', timeText(seconds) + ' из ' + timeText(duration));
    }
    function finish() {
      if (complete || !audio.isConnected) return;
      complete = true;
      audio.pause();
      update(duration);
      if (auto?.checked) openPlayer(next);
    }
    function play() {
      if (audio.error) audio.load();
      if (complete) audio.currentTime = start;
      complete = false;
      status.textContent = 'Загрузка записи…';
      audio.play().catch(error => {
        if (error.name === 'AbortError' || !audio.isConnected || audio.error) return;
        status.textContent = 'Нажмите ▶, чтобы начать воспроизведение.';
      });
    }
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration)) {
        duration = Math.min(track.end ?? audio.duration, audio.duration) - start;
        if (duration <= 0) {
          audio.pause();
          status.textContent = 'Запись недоступна. Откройте источник ниже.';
          return;
        }
        position.max = duration;
        const displayTime = timeText(Math.round(duration));
        media.querySelector('.mhr-duration').textContent = displayTime;
        row.querySelector('.mhr-play span:last-child').textContent = displayTime;
      }
      if (start) audio.currentTime = start;
    };
    audio.ontimeupdate = () => {
      if (complete) return;
      if (track.end && audio.currentTime >= track.end) finish();
      else update(Math.max(0, audio.currentTime - start));
    };
    audio.onended = finish;
    audio.onplay = () => {
      toggle.textContent = 'Ⅱ';
      toggle.setAttribute('aria-label', 'Пауза');
    };
    audio.onplaying = () => { status.textContent = ''; };
    audio.onpause = () => {
      toggle.textContent = '▶';
      toggle.setAttribute('aria-label', 'Воспроизвести');
      if (!audio.error) status.textContent = '';
    };
    audio.onerror = () => {
      if (!audio.isConnected) return;
      if (track.otherFormat && !triedOtherFormat) {
        triedOtherFormat = true;
        audio.src = track.otherFormat;
        play();
        return;
      }
      status.textContent = 'Не удалось загрузить запись. Попробуйте ещё раз или откройте источник ниже.';
    };
    toggle.onclick = () => audio.paused ? play() : audio.pause();
    position.oninput = () => {
      if (!audio.readyState) return;
      complete = false;
      audio.currentTime = start + Number(position.value);
      update(Number(position.value));
    };
    audio.src = track.url;
    play();
  }

  document.addEventListener('click', event => {
    const summary = event.target.closest('.mhr-group > summary');
    if (summary) {
      const group = summary.parentElement;
      if (!group.open) openPlayer(group.querySelector('.mhr-track'));
      else if (group.contains(activeRow)) closePlayer();
      return;
    }
    const play = event.target.closest('.mhr-track [data-play]');
    if (!play) return;
    const row = play.closest('.mhr-track');
    if (row === activeRow && play.classList.contains('mhr-play')) closePlayer();
    else openPlayer(row);
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('.mhr button[data-mhr-view], .mhr button[data-mhr-topic]');
    if (!button) return;
    const article = button.closest('.mhr');
    const content = article.querySelector('[data-mhr-content]');
    if (button.dataset.mhrView) {
      if (view === button.dataset.mhrView) return;
      closePlayer();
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
      closePlayer();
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
