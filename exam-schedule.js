const VocalExamSchedule = (() => {
  const subjects = {
    solfege: ['视唱练耳', 'Сольфеджио'],
    solo: ['独唱', 'Сольное пение'],
    chamber: ['室内声乐', 'Камерное пение'],
    piano: ['钢琴', 'Фортепиано'],
    methods: ['声乐教学法基础', 'Основы вокальной методики'],
    history: ['俄罗斯历史', 'История России'],
    philosophy: ['哲学', 'Философия'],
    music: ['音乐史（外国与俄罗斯）', 'История музыки (зарубежной, отечественной)'],
    pe: ['体育选修课', 'Элективные дисциплины по физической культуре'],
  };
  const agin = 'кафедра Агина М. С.';
  const hall = '音乐厅 · к/з';
  const smallHall = '小厅 · м/з';
  const room = number => `${number} 教室 · кл. ${number}`;
  const historyDate = (date, note) => [
    date, '11:00', 'history', [['501 教室 · каб. 501']], {endTime: '13:00', personal: true, note}
  ];
  const entries = [
    historyDate('2027-01-11'),
    ['2027-01-12', '16:00', 'chamber', [[smallHall, agin]]],
    ['2027-01-14', '13:00', 'solo', [[hall, agin]]],
    ['2027-01-15', '12:00', 'piano', [[room(86)]], {note: '个人安排 · 校表为 1 月 16 日 14:00'}],
    historyDate('2027-01-18', '与 12:00 的声乐教学法基础时间重叠'),
    ['2027-01-18', '12:00', 'methods', [[room(72), 'Агин М. С.']]],
    historyDate('2027-01-19'),
    historyDate('2027-01-20'),
    ['2027-01-21', '14:00', 'solfege', [[room(94), 'Власов А. А.']]],
    ['2027-01-22', '12:00', 'history', [[room(36), 'Волошина С. Н.']]],
    ['2027-01-25', '10:00', 'philosophy', [[room(68), 'Суминова Т. Н.']]],
    ['2027-01-26', '10:00', 'music', [[room(503), 'Гапонов А. А.']]],
    ['2027-01-28', '10:00', 'pe', [['音乐学校体育馆 · спортивный зал училища']]],
  ];
  const nearlyPassed = new Map([
    ['2027-01-12', 'chamber'],
    ['2027-01-15', 'piano'],
    ['2027-01-22', 'history'],
    ['2027-01-28', 'pe'],
  ]);
  const byDay = new Map();
  for (const [date, ...session] of entries) {
    if (!byDay.has(date)) byDay.set(date, []);
    byDay.get(date).push(session);
  }
  const months = [...new Set([...byDay.keys()].map(date => date.slice(0, 7)))];
  const dateNames = new Intl.DateTimeFormat('zh-CN', {weekday: 'long', timeZone: 'Europe/Moscow'});

  function sessionHTML(date, [time, subject, venues, {note, groupLabel = '按组', endTime, personal} = {}]) {
    const [name, russian] = subjects[subject];
    const clock = value => `<time datetime="${date}T${value}:00+03:00">${value}</time>`;
    const exam = subject === 'solo';
    const badge = personal ? '<span class="ves-group">个人安排</span>'
      : `<span class="ves-type ${exam ? 'ves-exam' : ''}">${exam ? '考试' : '考查'}</span>`;
    const grouped = ['solo', 'chamber', 'solfege'].includes(subject);
    const highlighted = nearlyPassed.get(date) === subject;
    const locations = venues.map(([place, staff]) =>
      `<div class="ves-venue"><strong>${place}</strong>${staff ? `<span lang="ru">${staff}</span>` : ''}</div>`).join('');
    return `<li class="ves-session${highlighted ? ' ves-nearly-passed' : ''}" data-exam-subject="${subject}"${highlighted ? ' title="差不多过了"' : ''}>
      <div class="ves-clock">${clock(time)}${endTime ? `<span class="ves-end">至 ${clock(endTime)}</span>` : ''}</div>
      <div class="ves-subject"><strong>${name}</strong><span lang="ru">${russian}</span>
        ${subject === 'music' ? '<a class="ves-review-link" href="?view=music-history" data-go="music-history">打开音乐史复习</a>' : ''}
      </div>
      <div class="ves-locations">${locations}${note ? `<span class="ves-personal-note">${note}</span>` : ''}</div>
      <div class="ves-types">${badge}${grouped ? `<span class="ves-group">${groupLabel}</span>` : ''}</div>
    </li>`;
  }

  function monthHTML(month) {
    const [year, number] = month.split('-');
    const days = [...byDay].filter(([date]) => date.startsWith(month)).map(([date, sessions]) => {
      const weekday = dateNames.format(new Date(date + 'T12:00:00+03:00'));
      const highlighted = sessions.every(([, subject]) => nearlyPassed.get(date) === subject);
      return `<section class="ves-day${highlighted ? ' ves-day-nearly-passed' : ''}" aria-label="${Number(number)}月${Number(date.slice(-2))}日 ${weekday}${highlighted ? ' · 差不多过了' : ''}">
        <time class="ves-date" datetime="${date}"><strong>${Number(date.slice(-2))}日</strong><span>${weekday}</span></time>
        <ul>${sessions.map(session => sessionHTML(date, session)).join('')}</ul>
      </section>`;
    }).join('');
    return `<section class="ves-month" aria-labelledby="ves-month-${month}"><h2 id="ves-month-${month}">${Number(number)} 月 <span>${year}</span></h2>${days}</section>`;
  }

  function render() {
    return `<article class="ves" aria-label="大二美声冬季考试课表">
      <header class="ves-heading">
        <p>格涅辛俄罗斯音乐学院 · 2026–2027 学年</p>
        <h1>大二美声 · 冬季考试课表</h1>
        <div class="ves-meta"><span lang="ru">II курс · Академическое пение</span><span>莫斯科时间</span></div>
      </header>
      <p class="ves-note"><strong>视唱练耳 · Власов 组</strong>　1 月 21 日 14:00，94 教室。<wbr>独唱具体日期以系里名单为准。</p>
      ${months.map(monthHTML).join('')}
      <footer class="ves-footer">学校冬季考试课表 · II курс · 2026 年 12 月 9 日修订</footer>
    </article>`;
  }
  return {render};
})();
