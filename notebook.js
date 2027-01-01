/* Uses the existing syllabus/notes documents. No migration and no note content
   in the public source. Drafts are account-scoped and never sent to an AI API. */
const Notebook = (() => {
  const rank=typeof StudyRank!=='undefined'?StudyRank:null;
  const K = NotebookKnowledge;
  const O = typeof NotebookOfficialNotes==='undefined'?{}:NotebookOfficialNotes;
  const state = {mode:'notes', selected:'y1-cs50t:4', noteSource:'mine', editing:false, query:'', course:'all', group:'all', system:'all', branch:'all', node:'html', edge:null, graphQuery:'', mapView:'grid',flowScope:'near',treeSystem:'python',treeBranch:'basics'};
  const officialScroll=new Map();
  const params=window.location ? new URLSearchParams(window.location.search) : null;
  let requestedConcept=params?.get('view')==='computer' ? params.get('concept') : null;
  let accountKey = null, drafts = {}, statuses = {}, timer = null, queue = Promise.resolve();
  let flowScroll = null;
  let noteListScroll = null, focusedListNote = null;
  const html = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = s => String(s||'').toLocaleLowerCase();
  const watched = r => !!(mem.courses[r.course] && (sylWatch(r.course)[r.index] || sylDone(r.course)[r.index]));
  const activeNodes = () => K.nodes.filter(n=>n.refs.some(watched));
  function activeEdges(nodes = activeNodes()) {
    const ids = new Set(nodes.map(n=>n.id));
    return K.edges.filter(e=>ids.has(e.from)&&ids.has(e.to)&&e.refs.every(watched));
  }
  function loadDrafts() {
    const key = 'study-notebook-drafts-v2:' + (sess?.email || 'local');
    if(accountKey===key) return;
    accountKey=key; drafts={}; statuses={};
    officialScroll.clear();
    noteListScroll=null; focusedListNote=null;
    try { drafts=JSON.parse(localStorage.getItem(key)||'{}'); } catch(_) {}
    Object.assign(state,{mode:'notes',selected:'y1-cs50t:4',noteSource:'mine',editing:false,query:'',course:'all',node:'html',edge:null,group:'all',system:'all',branch:'all',graphQuery:'',mapView:'grid',flowScope:'near',treeSystem:'python',treeBranch:'basics'});
    try {const view=JSON.parse(localStorage.getItem(key+':view')||'{}');if((['notes','map','courses'].includes(view.mode)||(rank&&view.mode==='rank')))state.mode=view.mode;if(typeof view.selected==='string')state.selected=view.selected;}catch(_){}
    if(rank&&params?.get('view')==='computer'&&params.get('tab')==='rank')state.mode='rank';
    if(params?.get('view')==='computer'&&params.get('tab')==='courses')state.mode='courses';
    if(requestedConcept) state.mode='map';
  }
  function persistView(){if(!accountKey)return;try{localStorage.setItem(accountKey+':view',JSON.stringify({mode:state.mode,selected:state.selected}));}catch(_) {}}
  function persistDrafts() {
    if(!accountKey)return true;
    try {localStorage.setItem(accountKey,JSON.stringify(drafts)); return true;}
    catch(_) {return false;}
  }
  function records() {
    const out=[];
    for(const [id,c] of bySubj('courses','computer')) {
      const syl=SYLLABI[id]; if(!syl) continue;
      for(let index=0;index<syl.weeks.length;index++) {
        const week=syl.weeks[index];
        out.push({key:`${id}:${index}`,course:id,index,title:week.t,courseName:syl.name,week,
          seen:watched({course:id,index}),text:String(sylNotes(id)[index]||'')});
      }
    }
    for(const [id,n] of bySubj('notes','computer')) out.push({key:`note:${id}`,id,course:'loose',index:null,title:(n.text||'').split('\n')[0].slice(0,58)||'独立笔记',courseName:'独立笔记',text:String(n.text||''),seen:false});
    return out;
  }
  function current() {
    const all=records();
    return all.find(r=>r.key===state.selected)||all.find(r=>r.seen&&r.text)||all.find(r=>r.seen)||all[0]||null;
  }
  function serverText(key) {
    if(key.startsWith('note:')) return String(mem.notes[key.slice(5)]?.text||'');
    const [id,index]=key.split(':'); return String(sylNotes(id)[index]||'');
  }
  const textFor = r => drafts[r.key]?.text ?? r.text;
  function sourceTitle(r) {
    const w=SYLLABI[r.course]?.weeks[r.index];
    const name={'y1-cs50t':'CS50T','y1-cs50p':'CS50P','y1-cs50sql':'CS50 SQL'}[r.course];
    return `${name||SYLLABI[r.course]?.name||'课程'} · ${w?.t||'课程讲义'}`;
  }
  function lectureLinks(lessons) {
    return lessons.map(r=>{
      const key=r.course+':'+r.index;
      const label=sylNotes(r.course)[r.index]?'我的笔记':'这讲尚未记笔记';
      const reading=O[key] ? `<button type="button" class="nb-plain" data-nb-official="${key}">阅读本讲官方笔记 ↗</button>`
        : r.course==='y1-cs50sql' ? `<a class="nb-source" href="${html(r.url)}" target="_blank" rel="noopener">阅读官方讲义对应章节 ↗</a>` : '';
      return `<button type="button" class="nb-note-link" data-nb-note="${key}"><strong>${html(sourceTitle(r))} ↗</strong><span>${label}</span></button>${reading}`;
    }).join('');
  }
  function practiceLink(node) {
    const task=node.practice;
    return task ? `<a class="nb-source" href="${html(task.url)}" target="_blank" rel="noopener">复习题目 · ${html(task.name)} ↗</a>` : '';
  }
  function sources(refs) {
    const unique=new Map(refs.filter(watched).map(r=>[r.url,r]));
    return [...unique.values()].map(r=>`<a class="nb-source" href="${html(r.url)}" target="_blank" rel="noopener">↗ ${html(r.label||sourceTitle(r))}</a>`).join('');
  }
  function tabs() {
    return `<div class="nb-tabs" aria-label="学习空间">${[['notes','笔记'],['map','知识网'],['courses','课程与进度'],...(rank?[['rank',rank.tab()]]:[])].map(([id,name])=>`<button type="button" data-nb-mode="${id}" class="${state.mode===id?'on':''}" aria-pressed="${state.mode===id}">${name}</button>`).join('')}</div>`;
  }
  function header() {
    const all=records(), lessons=all.filter(r=>r.seen).length, written=all.filter(r=>textFor(r).trim()).length;
    return `<div class="nb-top"><div><div class="nb-kicker">STUDY NOTEBOOK / COMPUTER SCIENCE</div><h2>学习笔记</h2><p>写下你的理解，再看知识之间的联系。</p></div><div class="nb-stats"><b>${lessons}</b> 讲已看　·　<b>${written}</b> 篇笔记</div></div>${tabs()}`;
  }
  function renderText(text) {
    let code=false, buffer=[], out=[];
    const flush=()=>{if(buffer.length){out.push(`<pre><code>${html(buffer.join('\n'))}</code></pre>`);buffer=[];}};
    for(const line of text.split('\n')) {
      if(/^\s*```/.test(line)){ if(code)flush(); code=!code; continue; }
      if(code){buffer.push(line);continue;}
      if(/^#{1,3}\s/.test(line))out.push(`<h4>${html(line.replace(/^#{1,3}\s+/,''))}</h4>`);
      else if(/<\/?[a-z!][^>]*>?/i.test(line)||/^\s*(curl\b|import\s|from\s|def\s|pip\s|print\(|\s{4}\S)/.test(line))out.push(`<p class="nb-code-line">${html(line)||' '}</p>`);
      else out.push(`<p>${html(line)||'<br>'}</p>`);
    }
    flush(); return out.join('');
  }
  function saveLabel(key) {
    const status=statuses[key];
    if(status==='conflict')return '发现另一处更新 · 草稿已保留';
    if(status==='failed')return '云端未保存 · 可重试';
    if(status==='saving')return '正在保存…';
    if(status==='local')return '已存本机草稿 · 等待云端连接';
    if(status==='quota')return '本机存储已满 · 请立即复制备份';
    if(drafts[key])return '草稿已存本机 · 等待同步';
    if(status==='saved')return '已同步到云端';
    return '原有笔记';
  }
  function coursePriority(id, lessons) {
    if(id==='loose') return 4;
    const status=mem.courses[id]?.status, done=sylDone(id);
    if(status==='done'||lessons.every(lesson=>done[lesson.index])) return 2;
    if(status==='doing') return 0;
    return lessons.some(lesson=>lesson.seen||lesson.text.trim())?1:3;
  }
  function listHTML() {
    const courses=new Map();
    for(const lesson of records()){
      if(!courses.has(lesson.course)) courses.set(lesson.course,[]);
      courses.get(lesson.course).push(lesson);
    }
    const groups=[...courses].sort(([a, aLessons], [b, bLessons])=>coursePriority(a,aLessons)-coursePriority(b,bLessons));
    const query=normalize(state.query);
    const options=groups.map(([id, lessons])=>`
      <option value="${html(id)}" ${id===state.course?'selected':''}>${html(lessons[0].courseName)}</option>`).join('');
    const sections=groups.map(([id, lessons])=>{
      if(state.course!=='all'&&state.course!==id) return '';
      const matches=lessons.filter(lesson=>{
        if(!query)return true;
        const official=O[lesson.key];
        return normalize([lesson.title,lesson.courseName,textFor(lesson),official?.title,...(official?.headings||[])].join(' ')).includes(query);
      });
      if(!matches.length) return '';
      const title=lessons[0].courseName.split(' · ')[0];
      return `<div class="nb-list-heading">${html(title)}</div>${matches.map(r=>{
        const selected=r.key===state.selected;
        const text=textFor(r).trim()?'<i class="nb-dot"></i>有笔记':'待记笔记';
        const progress=r.index!==null?' · '+(r.seen?'讲座已看':'讲座未标记'):'';
        return `<button class="nb-note-link ${selected?'on':''}" type="button" data-nb-note="${html(r.key)}" aria-current="${selected?'page':'false'}">
          <strong>${html(r.title)}</strong><span>${text}${progress}${drafts[r.key]?' · 草稿':''}</span>
        </button>`;
      }).join('')}`;
    }).join('');
    const viewKey=html(JSON.stringify([state.course,state.query]));
    return `<aside id="nb-note-list" class="nb-list" data-view-key="${viewKey}" aria-label="笔记目录">
      <label class="nb-list-heading" for="nb-search">找一篇笔记</label>
      <input id="nb-search" type="search" placeholder="搜索笔记、课程和讲义章节…" value="${html(state.query)}">
      <select id="nb-course" class="nb-filter" aria-label="筛选笔记课程"><option value="all">全部课程</option>${options}</select>
      ${sections||'<div class="nb-no-results">没有匹配的笔记。试试另一关键词。</div>'}
      <button type="button" class="nb-new" data-nb-new>＋ 新建独立笔记</button>
    </aside>`;
  }
  function conceptsFor(r) {
    return activeNodes().filter(n=>n.refs.some(f=>f.course===r.course&&f.index===r.index));
  }
  function noteHTML() {
    const r=current(); if(!r)return '<div class="nb-map-empty">还没有课程。去「课程与进度」添加一门。</div>';
    state.selected=r.key;
    const text=textFor(r), concepts=conceptsFor(r), status=statuses[r.key], isLesson=r.index!==null;
    const official=O[r.key],readOfficial=!!(official&&state.noteSource==='official');
    const sourceTabs=official?`<div class="nb-note-sources" aria-label="笔记来源"><button type="button" data-nb-source="mine" aria-pressed="${!readOfficial}">我的笔记</button><button type="button" data-nb-source="official" aria-pressed="${readOfficial}">官方笔记 <small>English</small></button></div>`:'';
    const tools=readOfficial?`<div class="nb-sheet-tools"><span class="nb-save">官方英文正文 · 只读阅读副本</span><a class="nb-plain" href="${html(official.source)}" target="_blank" rel="noopener">打开官方原文 ↗</a></div>`:`<div class="nb-sheet-tools"><div class="nb-segment"><button type="button" data-nb-edit="read" class="${!state.editing?'on':''}" aria-pressed="${!state.editing}">阅读</button><button type="button" data-nb-edit="write" class="${state.editing?'on':''}" aria-pressed="${state.editing}">编辑</button></div><div><span class="nb-save ${['failed','conflict','quota'].includes(status)?'bad':''}" role="status" id="nb-save-status">${html(saveLabel(r.key))}</span> <button type="button" class="nb-plain" data-nb-save>保存</button></div></div>`;
    const mine=state.editing?`<div class="nb-write"><textarea id="nb-editor" aria-label="笔记正文" placeholder="写下课上学到的内容。支持原样代码、Markdown 标题和代码块。" spellcheck="false">${html(text)}</textarea></div>`:`<div class="nb-reader">${text?renderText(text):'<div class="nb-empty-note"><b>留一点自己的理解。</b><span>这一讲还没有笔记。课上讲过的知识仍会出现在知识网里。</span><button class="nb-chip" type="button" data-nb-edit="write">开始写笔记</button></div>'}</div>`;
    const body=readOfficial?`<iframe id="nb-official-frame" class="nb-official-frame" data-note-key="${html(r.key)}" src="${html(official.file)}" title="官方笔记 · ${html(official.title)}" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"></iframe><footer class="nb-sheet-foot"><span>来源：CS50 · Harvard University · <a href="${html(official.license)}" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a></span><span>阅读副本 ${html(official.retrieved)}${official.images?' · 插图需联网载入':''}</span></footer>`:`${mine}<footer class="nb-sheet-foot"><span id="nb-word-count">${text.length.toLocaleString()} 字符</span><span>${state.editing?'编辑时自动保存草稿 · Ctrl / ⌘ + S 保存':'代码与 HTML 均按原文显示'}</span></footer>`;
    return `<div class="nb-layout">${listHTML()}<article class="nb-sheet" aria-label="当前笔记"><header class="nb-sheet-head"><div class="nb-breadcrumb">${html(r.courseName)}</div><h3>${html(r.title)}</h3>${sourceTabs}${tools}${isLesson?`<div class="nb-progress"><label><input type="checkbox" data-wkwatch="${html(r.key)}" ${r.seen?'checked':''}>讲座已看</label><label><input type="checkbox" data-wkdone="${html(r.key)}" ${sylDone(r.course)[r.index]?'checked':''}>作业已完成</label>${rank?.lessonButton(r.key)||''}</div>`:''}</header>${status==='conflict'&&!readOfficial?'<div class="nb-warning">这篇笔记在另一处更新过。这里保留了你的草稿，没有覆盖另一份内容。<br><button class="nb-plain" data-nb-copy>复制我的草稿</button><button class="nb-plain" data-nb-duplicate>将草稿另存为独立笔记</button></div>':''}${body}${isLesson?`<div class="nb-context"><details><summary>本讲提纲 · ${html(r.week.en||'')}</summary>${r.week.goal?`<p>${html(r.week.goal)}</p>`:''}<ul>${(r.week.learn||[]).map(t=>`<li>${html(t)}</li>`).join('')}</ul></details>${concepts.length?`<div class="nb-chips">${concepts.map(n=>`<button class="nb-chip" type="button" data-nb-concept="${n.id}">${html(n.title)} ↗</button>`).join('')}</div><span class="nb-save">课上讲过不等于已经掌握。点击知识点，在网里查看关系。</span>`:'<p class="nb-save">本讲的知识关系尚未核对，不自动猜测连线。</p>'}</div>`:''}</article></div>`;
  }
  function relatedTo(id, edges) {return new Set([id,...edges.filter(e=>e.from===id||e.to===id).map(e=>e.from===id?e.to:e.from)]);}
  const taxonomyMatches=n=>(state.system==='all'||n.taxonomy.system===state.system)&&(state.branch==='all'||n.taxonomy.branch===state.branch);
  const searchText=n=>normalize([n.title,n.description,n.example?.literal,n.example?.usage,n.example?.code,n.practice?.name,...n.aliases,K.systems[n.taxonomy.system].label,K.systems[n.taxonomy.system].branches[n.taxonomy.branch],n.taxonomy.kind,n.taxonomy.scope].join(' '));
  const sqlCaseIds=['sql-create','sql-composite','sql-check'];
  function searchConcepts(nodes, query) {
    const terms=query.trim().split(/\s+/);
    const hits=nodes.filter(node=>{
      const text=searchText(node);
      return terms.every(term=>text.includes(term));
    });
    // Surface the same entry as the assignment shortcut for a search by name.
    const featured = hits.find(n=>sqlCaseIds.includes(n.id) && terms.some(term=>
      term.length>=3 && normalize(n.practice?.name).split(' ').includes(term)));
    return featured ? [featured,...hits.filter(n=>n!==featured)] : hits;
  }
  function focusMatch(query) {
    const q=normalize(query.trim());
    if(!q)return;
    const results=searchConcepts(activeNodes(),q);
    const match=results.find(n=>n.aliases.some(a=>normalize(a)===q))
      ||results.find(n=>normalize(n.title).includes(q))
      ||results.find(n=>normalize(n.description).includes(q))
      ||results[0];
    if(!match)return;
    state.node=match.id;
    state.treeSystem=match.taxonomy.system;
    state.treeBranch=match.taxonomy.branch;
    state.edge=null;
    if(!taxonomyMatches(match))state.system=state.branch='all';
  }
  function graphData() {
    const all=activeNodes(), edges=activeEdges(all), q=normalize(state.graphQuery);
    let ids=new Set(all.map(n=>n.id));
    if(state.group!=='all') {
      ids=new Set(all.filter(n=>n.group===state.group).map(n=>n.id));
      for(const edge of edges)if(all.some(n=>n.id===edge.from&&n.group===state.group)||all.some(n=>n.id===edge.to&&n.group===state.group)){ids.add(edge.from);ids.add(edge.to);}
    }
    if(state.system!=='all'){
      const focused=all.filter(taxonomyMatches),family=new Set(focused.map(n=>n.id));
      for(const n of focused)for(const id of relatedTo(n.id,edges))family.add(id);
      ids=new Set([...ids].filter(id=>family.has(id)));
    }
    if(q){const matches=searchConcepts(all,q);const searchIds=new Set();for(const n of matches)for(const id of relatedTo(n.id,edges))searchIds.add(id); ids=new Set([...ids].filter(id=>searchIds.has(id)));}
    const nodes=all.filter(n=>ids.has(n.id));
    return {nodes,edges:edges.filter(e=>ids.has(e.from)&&ids.has(e.to))};
  }
  function visibleFlow(nodes,edges) {
    if(state.flowScope==='all'||!state.node)return {nodes,edges};
    const neighbors=relatedTo(state.node,edges);
    const visible=new Set([...neighbors].flatMap(id=>[...relatedTo(id,edges)]));
    return {nodes:nodes.filter(node=>visible.has(node.id)),edges:edges.filter(edge=>visible.has(edge.from)&&visible.has(edge.to))};
  }
  function graphSVG(nodes,edges) {
    if(!nodes.length)return '<div class="nb-map-empty">没有匹配的已学知识点。</div>';
    const layout=NotebookFlow.layout(nodes,edges);
    const titles=new Map(nodes.map(node=>[node.id,node.title]));
    const nearby=relatedTo(state.node,edges);
    const arrows=[['base','#668198'],['near','#6cceb9'],['chosen','#f4d099']].map(([id,color])=>
      `<marker id="nb-flow-arrow-${id}" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8Z" fill="${color}"/></marker>`).join('');
    const edgeHTML=layout.routes.map(({edge,feedback,path})=>{
      const tone=state.edge===edge.id?'chosen':edge.from===state.node||edge.to===state.node?'near':'base';
      const label=html(`${titles.get(edge.from)} → ${titles.get(edge.to)} · ${edge.label}`);
      return `<g class="nb-edge nb-flow-edge ${tone} ${feedback?'back':''}" data-nb-edge="${html(edge.id)}" role="button" tabindex="0" aria-label="${label}"><title>${label}</title><path class="nb-flow-hit" d="${path}"/><path class="nb-flow-line" d="${path}" marker-end="url(#nb-flow-arrow-${tone})"/></g>`;
    }).join('');
    const nodeHTML=nodes.map(node=>{
      const point=layout.positions.get(node.id),chosen=state.node===node.id;
      const system=K.systems[node.taxonomy.system];
      const dim=state.flowScope==='all'&&state.node&&!nearby.has(node.id);
      return `<g class="nb-node nb-flow-node ${chosen?'chosen':''} ${dim?'dim':''}" data-nb-node="${html(node.id)}" tabindex="0" role="button" aria-label="${html(node.title)}" transform="translate(${point.x},${point.y-layout.cardHeight/2})" style="--flow-node-color:${system.color}"><title>${html(node.title)}</title><rect class="nb-flow-card" width="${layout.cardWidth}" height="${layout.cardHeight}" rx="9"/><rect class="nb-flow-accent" x="0" y="14" width="3" height="26" rx="1.5"/><text x="13" y="23">${html(node.title)}</text><text class="nb-flow-category" x="13" y="40">${html(system.label)}</text></g>`;
    }).join('');
    return `<svg class="nb-flow-diagram ${state.flowScope==='near'?'near':''}" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" style="--flow-min-width:${Math.round(layout.width*.82)}px" aria-label="有向知识关系图"><defs>${arrows}</defs>${edgeHTML}${nodeHTML}</svg>`;
  }
  function sqlGuide(node) {
    const ex=node.example;
    const highlight=text=>html(text).replace(/\b(SELECT|DISTINCT|AS|FROM|WHERE|IS|NULL|NOT|AND|OR|IN|LIKE|BETWEEN|BY|ORDER|ASC|DESC|LIMIT|JOIN|ON|LEFT|FULL|NATURAL|UNION|INTERSECT|EXCEPT|GROUP|HAVING|CREATE|TEMP|TABLE|PRIMARY|KEY|CHECK|DEFAULT|UNIQUE|ALTER|RENAME|COLUMN|REFERENCES|INTO|VALUES|INSERT|COUNT|AVG|SUM|MIN|MAX|ROUND|NULLIF|COALESCE)\b/g,'<b>$&</b>');
    const staged = ex.setup ? `<button class="nb-sql-toggle" type="button" data-nb-sql-toggle aria-expanded="false">${ex.cleanup?'临时表 · 查看清理语句':'查看示例数据'}</button>` : '';
    const before = ex.setup ? `<span hidden>${html(ex.setup)}\n</span>` : '';
    const after = ex.cleanup ? `<span hidden>\n${html(ex.cleanup)}</span>` : '';
    const mistakes = ex.mistakes ? `<details class="nb-sql-errors"><summary>ATL 易错点 · 主键顺序和逗号</summary>
      ${ex.mistakes.map(([title,code,tip])=>`<section><strong>${html(title)}</strong><pre>${html(code)}</pre><p>${html(tip)}</p></section>`).join('')}
    </details>` : '';
    return `<section class="nb-type-guide nb-sql-guide" aria-label="写法和用法">
      <h4>怎么写</h4><code class="nb-sql-syntax">${html(ex.literal)}</code>
      <p>${html(node.description)}</p>
      <h4>怎么用${node.practice ? ' · '+html(node.practice.name) : ''}</h4><p>${html(ex.usage)}</p>
      ${mistakes}
      <figure>
        <figcaption>SQLite<button type="button" data-nb-copy-example>复制完整示例</button></figcaption>
        ${staged}<pre><code>${before}${highlight(ex.code)}${after}</code></pre>
        <div class="nb-type-output">查询结果<pre>${html(ex.output)}</pre></div>
      </figure>
      <h4>试一试</h4><p>${html(ex.quiz)}</p>
      <details><summary>查看答案</summary><pre>${html(ex.answer)}</pre><p>${html(ex.why)}</p></details>
    </section>`;
  }
  function typeGuide(node) {
    if(node.example.language==='SQLite')return sqlGuide(node);
    const ex=node.example;
    const exampleCode=text=>html(text).replace(/[[\]{}]/g,'<b>$&</b>');
    return `<section class="nb-type-guide" aria-label="写法和用法">
      <h4>怎么写</h4><p>${html(node.description)}</p>
      <h4>怎么用</h4><p>${html(ex.usage)}</p>
      <figure>
        <figcaption>Python <button type="button" data-nb-copy-example>复制代码</button></figcaption>
        <pre><code>${exampleCode(ex.code)}</code></pre>
        <div class="nb-type-output">输出<pre>${html(ex.output)}</pre></div>
      </figure>
      <h4>猜猜输出</h4><pre><code>${exampleCode(ex.quiz)}</code></pre>
      <details><summary>查看答案</summary>
        <pre>${html(ex.answer)}</pre><p>${html(ex.why)}</p>
      </details>
    </section>`;
  }
  function graphDetail(nodes,edges) {
    const edge=edges.find(e=>e.id===state.edge), node=nodes.find(n=>n.id===state.node);
    if(edge){const a=nodes.find(n=>n.id===edge.from),b=nodes.find(n=>n.id===edge.to);return `<div class="nb-detail-label">关系 · 已核对</div><h3>${html(a.title)}<br><span style="font-size:13px;color:var(--nb-green)">↓ ${html(edge.label)}</span><br>${html(b.title)}</h3><p>${html(edge.explanation)}</p><h4>核对依据</h4>${sources(edge.refs)}<button class="nb-relation" type="button" data-nb-node="${a.id}">查看 ${html(a.title)}</button><button class="nb-relation" type="button" data-nb-node="${b.id}">查看 ${html(b.title)}</button>`;}
    if(!node)return '<div class="nb-detail-label">从一个点开始</div><h3>它和什么有关？</h3><p>点击知识点查看解释。点连线查看关系及来源，也可以使用下方的关系列表。</p>';
    const connected=edges.filter(e=>e.from===node.id||e.to===node.id);
    const lessons=[...new Map(node.refs.filter(watched).map(r=>[`${r.course}:${r.index}`,r])).values()];
    const t=node.taxonomy,system=K.systems[t.system];
    return `<div class="nb-detail-label">课上讲过 · ${html(system.label)}</div><nav class="nb-tax-path" aria-label="知识点所属体系"><button type="button" data-nb-system="all">计算机科学</button><span>›</span><button type="button" data-nb-system="${t.system}">${html(system.label)}</button><span>›</span><button type="button" data-nb-system="${t.system}" data-nb-branch="${t.branch}">${html(system.branches[t.branch])}</button></nav><h3>${html(node.title)}</h3>${node.example?typeGuide(node):`<dl class="nb-concept-type"><dt>它是什么</dt><dd>${html(t.kind)}</dd></dl><div class="nb-detail-label nb-purpose-label">用途 / 作用</div><p>${html(node.description)}</p>${t.scope?`<p class="nb-scope-note">${html(t.scope)}</p>`:''}`}<h4>在哪里学到 · 连接原笔记</h4>${lectureLinks(lessons)}${practiceLink(node)}<h4>直接关系 · ${connected.length}</h4>${connected.map(e=>{const other=nodes.find(n=>n.id===(e.from===node.id?e.to:e.from));return `<button type="button" class="nb-relation" data-nb-edge="${e.id}"><small>${e.from===node.id?'→':'←'} ${html(e.label)}</small>${html(other.title)}</button>`;}).join('')||'<p>这里暂时没有核对过的连线。</p>'}<h4>课程依据</h4>${sources(node.refs)}`;
  }
  function taxonomyHTML(){
    const all=activeNodes(),system=K.systems[state.system],family=all.filter(taxonomyMatches);
    const selected=all.find(n=>n.id===state.node);
    return `<section class="nb-taxonomy" aria-label="知识体系目录"><div class="nb-tax-heading"><span class="nb-detail-label">知识体系</span><span>按课程语境组织 · 分类归属与知识关系分开呈现</span></div><div class="nb-system-tabs"><button type="button" data-nb-system="all" aria-pressed="${state.system==='all'}">全部体系 <small>${all.length}</small></button>${Object.entries(K.systems).map(([id,s])=>{const count=all.filter(n=>n.taxonomy.system===id).length;return count?`<button type="button" data-nb-system="${id}" style="--system-color:${s.color}" aria-pressed="${state.system===id}">${html(s.label)} <small>${count}</small></button>`:'';}).join('')}</div>${system?`<div class="nb-branch-tabs"><button type="button" data-nb-system="${state.system}" data-nb-branch="all" aria-pressed="${state.branch==='all'}">全部分类</button>${Object.entries(system.branches).map(([id,label])=>{const count=all.filter(n=>n.taxonomy.system===state.system&&n.taxonomy.branch===id).length;return count?`<button type="button" data-nb-system="${state.system}" data-nb-branch="${id}" aria-pressed="${state.branch===id}">${html(label)} <small>${count}</small></button>`:'';}).join('')}</div><div class="nb-tax-members" aria-label="当前分类的已学知识点">${family.map(n=>`<button type="button" data-nb-tax-node="${n.id}" aria-pressed="${state.node===n.id}"><span>${html(n.title)}</span><small>${html(n.taxonomy.kind)}</small></button>`).join('')}</div><p class="nb-tax-help">关系图会保留与当前分类直接相连的知识点。</p>`:`<p class="nb-tax-help">点一个体系，再逐层查看分类和具体知识点。${selected?`当前：${html(K.systems[selected.taxonomy.system].label)} › ${html(K.systems[selected.taxonomy.system].branches[selected.taxonomy.branch])} › ${html(selected.title)}`:''}</p>`}</section>`;
  }
  function afterRender() {
    for(const column of document.querySelectorAll('.nb-tree-options')){
      const active=column.querySelector('[aria-pressed=true]');
      if(!active) continue;
      const item=active.getBoundingClientRect(), box=column.getBoundingClientRect();
      if(item.bottom>box.bottom) column.scrollTop+=item.bottom-box.bottom+5;
    }
    const list=document.getElementById('nb-note-list');
    if(list&&noteListScroll?.key===list.dataset.viewKey){
      list.scrollTop=noteListScroll.top;
      if(focusedListNote) list.querySelector(`[data-nb-note="${CSS.escape(focusedListNote)}"]`)?.focus({preventScroll:true});
    }
    const reader=document.getElementById('nb-official-frame');
    if(reader){const restore=()=>{const point=officialScroll.get(reader.dataset.noteKey);if(point)try{reader.contentWindow.scrollTo(point.x,point.y);}catch(_){} };reader.addEventListener('load',restore,{once:true});}
    const flow=document.getElementById('nb-flow-scroll');
    if(flow&&flowScroll?.key===flow.dataset.viewKey){
      flow.scrollLeft=flowScroll.left;
      flow.scrollTop=flowScroll.top;
    }else if(flow&&state.flowScope==='near'){
      const selected=flow.querySelector('.nb-flow-node.chosen');
      if(!selected)return;
      const card=selected.getBoundingClientRect(), viewport=flow.getBoundingClientRect();
      if(card.left<viewport.left||card.right>viewport.right)flow.scrollLeft+=card.left-viewport.left-(flow.clientWidth-card.width)/2;
      if(card.top<viewport.top||card.bottom>viewport.bottom)flow.scrollTop+=card.top-viewport.top-(flow.clientHeight-card.height)/2;
    }
  }
  const mapViews = {grid:'学习顺序',tree:'分类归属',flow:'关系图'};
  const gridTracks = [
    {id:'y1-cs50p',name:'Python',role:'主线',theme:'python'},
    {id:'y1-cs50sql',name:'SQL',role:'副线',theme:'sql'},
    {id:'y1-cs50t',name:'计算机基础',role:'CS50T',theme:'tech'},
  ];
  const gridStages = [
    {id:'now',name:'先学',description:'每条线最早还没完成的一讲'},
    {id:'next',name:'接着学',description:'各自的下一讲'},
    {id:'later',name:'以后再学',description:'剩下的课，按讲次排好'},
  ];
  function mapViewTabs(){return `<div class="nb-map-view" aria-label="知识网显示方式">${Object.entries(mapViews).map(([id,label])=>`<button type="button" data-nb-map-view="${id}" aria-pressed="${state.mapView===id}">${label}</button>`).join('')}</div>`;}
  function gridLesson(lesson,stage) {
    const {key,title,week,seen,done}=lesson;
    const parts=title.split(' · ');
    const topic=parts.length>1?parts.slice(1).join(' · '):title;
    const status=done?'已完成':seen?'已看 · 待做作业':'待看';
    const concepts=seen?conceptsFor(lesson):[];
    return `<details class="nb-grid-card" data-stage="${stage}">
      <summary><span class="nb-grid-meta"><span>${parts.length>1?html(parts[0]):''}</span><span>${status}</span></span>
      <strong>${html(topic)}</strong>${stage==='now'&&week.goal?`<span class="nb-grid-goal">${html(week.goal)}</span>`:''}</summary>
      <div class="nb-grid-card-body">
      ${stage!=='now'&&week.goal?`<p>${html(week.goal)}</p>`:''}
      ${week.learn?.length?`<ul aria-label="课程提纲">${week.learn.map(t=>`<li>${html(t)}</li>`).join('')}</ul>`:''}
      ${concepts.length?`<div class="nb-chips" aria-label="知识点分类">${concepts.map(n=>`<button class="nb-chip" type="button" data-nb-concept="${html(n.id)}">${html(n.title)} ↗</button>`).join('')}</div>`:''}
      <div class="nb-grid-actions"><button class="nb-plain" type="button" data-nb-note="${html(key)}">${seen?'我的笔记':'打开本讲'} ↗</button>
      ${O[key]?`<button class="nb-plain" type="button" data-nb-official="${html(key)}">官方笔记 ↗</button>`:''}</div></div></details>`;
  }
  function gridHTML() {
    const tracks=gridTracks.filter(track=>mem.courses[track.id]&&SYLLABI[track.id]).map(track=>{
      const done=sylDone(track.id);
      const lessons=SYLLABI[track.id].weeks.map((week,index)=>({
        course:track.id,index,week,title:week.t,key:`${track.id}:${index}`,
        seen:watched({course:track.id,index}),done:!!done[index],
      }));
      const [current,next,...later]=lessons.filter(lesson=>!lesson.done);
      return {...track,now:current?[current]:[],next:next?[next]:[],later,done:lessons.filter(lesson=>lesson.done),total:lessons.length};
    });
    const completed=tracks.filter(track=>track.done.length);
    const inProgress=tracks.filter(track=>track.now.length);
    return `${mapViewTabs()}<section class="nb-grid" aria-label="学习顺序">
      <header class="nb-grid-header"><h3>接下来学什么</h3><p>优先推进 Python，SQL 并行。每条线按你勾选的作业进度往前排。</p></header>
      ${inProgress.length?`<div class="nb-grid-stages" style="--grid-rows:${inProgress.length+1}">${gridStages.map(({id,name,description},index)=>`<section class="nb-grid-stage" data-stage="${id}" aria-labelledby="nb-grid-stage-${id}">
        <header><span class="nb-grid-number" aria-hidden="true">0${index+1}</span><div><h4 id="nb-grid-stage-${id}">${name}</h4><p>${description}</p></div></header>
        ${inProgress.map(track=>`<section class="nb-grid-track" data-track="${track.theme}"><h5>${track.name} <span>${track.role}</span></h5>
          ${track[id].map(lesson=>gridLesson(lesson,id)).join('')||'<p class="nb-grid-blank">这栏没有待学内容</p>'}</section>`).join('')}
      </section>`).join('')}</div>`:`<p class="nb-grid-blank">${tracks.length?'路线里的课都已标记完成。':'添加课程后，这里会显示学习顺序。'}</p>`}
      ${completed.length?`<details class="nb-grid-review"><summary><strong>已完成 · 随时复习</strong><span>${completed.reduce((total,track)=>total+track.done.length,0)} 讲</span></summary>
        <div class="nb-grid-done">${completed.map(track=>`<section class="nb-grid-track" data-track="${track.theme}"><h5>${track.name} <span>${track.done.length} / ${track.total} 讲</span></h5>${track.done.map(lesson=>gridLesson(lesson,'done')).join('')}</section>`).join('')}</div></details>`:''}
    </section>`;
  }
  function treeDetail(node,all){
    if(!node)return '<p>选择一个知识点，查看它的说明。</p>';
    const taxonomy=node.taxonomy,system=K.systems[taxonomy.system],relations=activeEdges(all).filter(e=>e.from===node.id||e.to===node.id);
    const lessons=[...new Map(node.refs.filter(watched).map(r=>[`${r.course}:${r.index}`,r])).values()];
    const overview=node.example
      ? `<div class="nb-detail-label">${html(system.label)} · ${html(taxonomy.kind)}</div><h3>${html(node.title)}</h3>${typeGuide(node)}`
      : `<div class="nb-detail-label">知识点说明</div><h3>${html(node.title)}</h3><p class="nb-tree-belongs">属于：<b>${html(system.label)}</b> → <b>${html(system.branches[taxonomy.branch])}</b></p><dl class="nb-concept-type"><dt>它是什么</dt><dd>${html(taxonomy.kind)}</dd></dl><p>${html(node.description)}</p>${taxonomy.scope?`<details class="nb-tree-extra"><summary>补充说明</summary><p>${html(taxonomy.scope)}</p></details>`:''}`;
    return `${overview}<h4>课上在哪里讲过</h4>${lectureLinks(lessons)}${practiceLink(node)}<details class="nb-tree-extra"><summary>相关知识 · ${relations.length}</summary><p class="nb-save">这里是知识之间的联系，不代表分类归属。</p>${relations.map(e=>{const other=all.find(n=>n.id===(e.from===node.id?e.to:e.from));return `<button type="button" class="nb-relation" data-nb-tree-node="${other.id}"><small>${html(e.label)}</small>${html(other.title)}</button>`;}).join('')}</details><details class="nb-tree-extra"><summary>查看来源</summary>${sources(node.refs)}</details>`;
  }
  function sqlShortcuts(all) {
    const topics=sqlCaseIds.map(id=>all.find(n=>n.id===id)).filter(n=>n?.practice);
    if(!topics.length)return '';
    return `<nav class="nb-sql-cases" aria-label="第 2 周作业复习"><span>第 2 周作业</span>${topics.map(n=>
      `<button type="button" data-nb-tree-node="${n.id}" aria-pressed="${state.node===n.id}">${html(n.practice.name)}</button>`
    ).join('')}</nav>`;
  }
  function treeHTML(){
    const all=activeNodes(),systems=Object.entries(K.systems).filter(([id])=>all.some(n=>n.taxonomy.system===id));
    const selectedSystem=systems.find(([id])=>id===state.treeSystem)||systems[0];
    if(!selectedSystem)return mapViewTabs()+'<div class="nb-map-empty">还没有已看课程的知识点。</div>';
    const [systemId,system]=selectedSystem,branches=Object.entries(system.branches).filter(([id])=>all.some(n=>n.taxonomy.system===systemId&&n.taxonomy.branch===id));
    const [branchId,branchTitle]=branches.find(([id])=>id===state.treeBranch)||branches[0];
    state.treeSystem=systemId;state.treeBranch=branchId;
    const family=all.filter(n=>n.taxonomy.system===systemId&&n.taxonomy.branch===branchId);
    const node=family.find(n=>n.id===state.node)||family[0];
    if(node)state.node=node.id;
    const query=normalize(state.graphQuery.trim()),results=query?searchConcepts(all,query):[];
    const column=(title,subtitle,body)=>`<section class="nb-tree-column"><header><h3>${title}</h3><p>${subtitle}</p></header><div class="nb-tree-options">${body}</div></section>`;
    const columns=column('体系','先选一个学习领域',systems.map(([id,s])=>`<button type="button" data-nb-tree-system="${id}" aria-pressed="${id===systemId}"><span>${html(s.label)}</span><small>${all.filter(n=>n.taxonomy.system===id).length}</small></button>`).join(''))+
      column('分类',html(system.label)+'里面的分类',branches.map(([id,label])=>`<button type="button" data-nb-tree-branch="${id}" aria-pressed="${id===branchId}"><span>${html(label)}</span><small>${all.filter(n=>n.taxonomy.system===systemId&&n.taxonomy.branch===id).length}</small></button>`).join(''))+
      column('知识点',node?.example?'点开查看用法和输出':html(branchTitle)+'包含的知识点',family.map(n=>`<button type="button" data-nb-tree-node="${n.id}" aria-pressed="${n.id===state.node}"><span>${html(n.title)}</span>${n.example?`<code class="nb-type-literal">${html(n.example.literal)}</code>`:''}</button>`).join(''));
    return `${mapViewTabs()}<div class="nb-map-intro"><p>从左往右看：体系 → 分类 → 知识点。</p><div class="nb-map-controls"><input type="search" id="nb-graph-search" placeholder="搜索 []、{}、JOIN、pytest…" value="${html(state.graphQuery)}" aria-label="搜索知识点"></div></div>${query?`<section class="nb-tree-results" aria-label="知识点搜索结果"><h3>搜索结果 · ${results.length}</h3>${results.map(n=>`<button type="button" data-nb-tree-node="${n.id}"><strong>${html(n.title)}</strong><span>${html(K.systems[n.taxonomy.system].label)} → ${html(K.systems[n.taxonomy.system].branches[n.taxonomy.branch])} → ${html(n.title)}${n.practice?' · '+html(n.practice.name):''}</span></button>`).join('')||'<p>没有匹配的知识点，换个词试试。</p>'}</section>`:''}<div class="nb-tree-path" aria-label="当前知识点的分类路径"><span>${html(system.label)}</span><b>→</b><span>${html(branchTitle)}</span><b>→</b><strong>${html(node?.title||'')}</strong></div>${systemId==='sql'?sqlShortcuts(all):''}<div class="nb-tree-layout"><div class="nb-tree-columns" aria-label="知识分类三栏">${columns}</div><aside class="nb-map-detail" aria-label="知识点说明">${treeDetail(node,all)}</aside></div>`;
  }
  function mapHTML() {
    if(state.mapView==='grid')return gridHTML();
    if(state.mapView==='tree')return treeHTML();
    const eligible=graphData();
    if(!eligible.nodes.some(node=>node.id===state.node)){
      state.node=eligible.nodes.find(node=>eligible.edges.some(edge=>edge.from===node.id))?.id??eligible.nodes[0]?.id??null;
    }
    const {nodes,edges}=visibleFlow(eligible.nodes,eligible.edges);
    if(!edges.some(edge=>edge.id===state.edge))state.edge=null;
    const viewKey=html([state.flowScope,state.flowScope==='near'?state.node:'',state.system,state.branch,state.graphQuery].join('|'));
    const options=[['near','相关路径'],['all','全部关系']].map(([id,label])=>`<button type="button" data-nb-flow-scope="${id}" aria-pressed="${state.flowScope===id}">${label}</button>`).join('');
    return `${mapViewTabs()}<div class="nb-map-intro"><p>沿箭头看知识点之间的关系。</p><div class="nb-map-controls"><input type="search" id="nb-graph-search" placeholder="搜索 JOIN、Moneyball、HTTP…" value="${html(state.graphQuery)}" aria-label="搜索知识点"></div></div>
      ${taxonomyHTML()}<div class="nb-map-layout nb-flow-layout"><section class="nb-flow-panel" aria-label="知识关系图"><header class="nb-flow-heading"><div><strong>${state.flowScope==='near'&&state.node?html(eligible.nodes.find(node=>node.id===state.node).title):'全部关系'}</strong><span>${nodes.length} 个知识点 · ${edges.length} 条关系</span></div><div class="nb-flow-options" aria-label="显示范围">${options}</div></header>
      <div class="nb-flow-scroll" id="nb-flow-scroll" data-view-key="${viewKey}" tabindex="0" aria-label="可滚动的知识关系图">${graphSVG(nodes,edges)}</div></section><aside class="nb-map-detail" aria-label="知识关系详情">${graphDetail(nodes,edges)}</aside></div>`;
  }
  function renderWorkspace() {
    loadDrafts();
    // A shared link may arrive before the signed-in user's progress has loaded.
    if(requestedConcept){
      const found=activeNodes().find(n=>n.id===requestedConcept);
      if(found){
        Object.assign(state,{mode:'map',mapView:'tree',node:found.id,treeSystem:found.taxonomy.system,treeBranch:found.taxonomy.branch});
        requestedConcept=null;
      }
    }
    return `<div class="nb">${header()}${state.mode==='rank'&&rank?rank.panel():state.mode==='map'?mapHTML():noteHTML()}</div>`;
  }
  function updateStatus() {
    const el=document.getElementById('nb-save-status');if(!el)return;
    el.textContent=saveLabel(state.selected);el.classList.toggle('bad',['failed','conflict','quota'].includes(statuses[state.selected]));
  }
  function input(text) {
    loadDrafts();const key=state.selected;
    const existing=drafts[key];drafts[key]={text,base:existing?.base??serverText(key),updatedAt:Date.now()};
    statuses[key]=persistDrafts()?'pending':'quota';updateStatus();
    const count=document.getElementById('nb-word-count');if(count)count.textContent=text.length.toLocaleString()+' 字符';
    clearTimeout(timer);timer=setTimeout(()=>save(key),850);
  }
  function save(key=state.selected) {
    clearTimeout(timer);
    const owner=accountKey;
    const write=async()=>{
      if(owner!==accountKey||owner!=='study-notebook-drafts-v2:'+(sess?.email||'local'))return;
      const entry=drafts[key];if(!entry)return;
      const snapshot={...entry},remote=serverText(key);
      if(remote!==snapshot.base&&remote!==snapshot.text){statuses[key]='conflict';if(state.selected===key)render();return;}
      if(!db&&sess){statuses[key]='local';updateStatus();return;}
      statuses[key]='saving';updateStatus();
      const isLoose=key.startsWith('note:'),[course,index]=key.split(':'),col=isLoose?'notes':'syllabus',id=isLoose?key.slice(5):course;
      const previous=mem[col][id];
      const payload=isLoose?{...(previous||{subject:'computer',createdAt:now()}),text:snapshot.text,updatedAt:now()}:{...(previous||{}),notes:{...(previous?.notes||{}),[index]:snapshot.text}};
      try {
        if(db)await db.doc(`${col}/${id}`).set(payload);
        mem[col][id]=payload;lsSave();
        if(drafts[key]?.text===snapshot.text){delete drafts[key];statuses[key]=db?'saved':'local';}
        else if(drafts[key]){drafts[key].base=snapshot.text;statuses[key]='pending';}
        persistDrafts();updateStatus();
      } catch(_) {statuses[key]='failed';updateStatus();}
    };
    queue=queue.then(write,write);return queue;
  }
  function select(key,source='mine') {loadDrafts();save();state.selected=key;state.mode='notes';state.noteSource=source==='official'?'official':'mine';state.editing=false;persistView();render();}
  function setMode(mode){if(state.mode==='courses'&&openWk)wknCommit(openWk);save();state.mode=mode;persistView();render();}
  function focusEditor(){const el=document.getElementById('nb-editor');if(el)el.focus({preventScroll:true});}
  function toggleSql(button, expanded) {
    button.setAttribute('aria-expanded',String(expanded));
    button.closest('figure').querySelectorAll('code span').forEach(span=>{span.hidden=!expanded;});
  }
  async function copyExample(button) {
    const label=button.closest('.nb-sql-guide')?'复制完整示例':'复制代码';
    const code=button.closest('figure').querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent='已复制';
    } catch {
      const toggle=button.closest('figure').querySelector('[data-nb-sql-toggle]');
      if(toggle)toggleSql(toggle,true);
      const range=document.createRange();
      range.selectNodeContents(code);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent='已选中，请手动复制';
    }
    setTimeout(()=>{button.textContent=label;},2400);
  }
  function handleClick(e) {
    if(e.target.closest('[data-open-roadmap]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();
      loadDrafts();cur='computer';setMode('courses');
      document.getElementById('study-route')?.scrollIntoView({block:'start'});
      return true;
    }
    const review=e.target.closest('[data-sr-review]');
    if(rank&&review?.dataset.srReview){
      rank.start(review.dataset.srReview);setMode('rank');
      document.querySelector('.sr-quiz')?.scrollIntoView({block:'nearest'});
      return true;
    }
    if(state.mode==='rank'&&rank?.handleClick(e))return true;
    const toggle=e.target.closest('[data-nb-sql-toggle]');
    if(toggle){toggleSql(toggle,toggle.getAttribute('aria-expanded')!=='true');return true;}
    const example=e.target.closest('[data-nb-copy-example]');
    if(example){copyExample(example);return true;}
    const target=e.target.closest('[data-nb-mode],[data-nb-note],[data-nb-edit],[data-nb-save],[data-nb-new],[data-nb-node],[data-nb-edge],[data-nb-concept],[data-nb-flow-scope],[data-nb-copy],[data-nb-duplicate],[data-nb-system],[data-nb-tax-node],[data-nb-source],[data-nb-official],[data-nb-map-view],[data-nb-tree-system],[data-nb-tree-branch],[data-nb-tree-node]');
    if(!target)return false;
    const d=target.dataset;
    requestedConcept=null;
    if(d.nbMapView&&Object.hasOwn(mapViews,d.nbMapView)){
      const selected=activeNodes().find(n=>n.id===state.node);
      if(selected && d.nbMapView==='tree' && state.mapView==='flow'){
        state.treeSystem=selected.taxonomy.system;
        state.treeBranch=selected.taxonomy.branch;
      }
      if(selected && d.nbMapView==='flow' && !taxonomyMatches(selected)){
        state.system=state.branch='all';
      }
      state.mapView=d.nbMapView;state.edge=null;state.graphQuery='';render();return true;
    }
    if(['near','all'].includes(d.nbFlowScope)){state.flowScope=d.nbFlowScope;render();return true;}
    if(d.nbTreeSystem){state.treeSystem=d.nbTreeSystem;state.treeBranch='';state.graphQuery='';state.edge=null;render();return true;}
    if(d.nbTreeBranch){state.treeBranch=d.nbTreeBranch;state.graphQuery='';state.edge=null;render();return true;}
    if(d.nbTreeNode){
      const n=activeNodes().find(n=>n.id===d.nbTreeNode);
      if(n){state.node=n.id;state.treeSystem=n.taxonomy.system;state.treeBranch=n.taxonomy.branch;state.graphQuery='';state.edge=null;}
      render();
      if(n?.group==='sql' && window.matchMedia('(max-width:1150px)').matches)
        document.querySelector('.nb-tree-layout .nb-map-detail')?.scrollIntoView({block:'start'});
      return true;
    }
    if(d.nbOfficial){select(d.nbOfficial,'official');return true;}
    if(d.nbSource){save();beforeRender();state.noteSource=d.nbSource==='official'?'official':'mine';state.editing=false;render();return true;}
    if(d.nbSystem){state.system=d.nbSystem;state.branch=d.nbBranch||'all';state.group='all';state.graphQuery='';state.edge=null;const family=activeNodes().filter(taxonomyMatches);if(!family.some(n=>n.id===state.node))state.node=family[0]?.id||null;render();return true;}
    if(d.nbTaxNode){state.node=d.nbTaxNode;state.edge=null;state.graphQuery='';render();return true;}
    if(d.nbMode){setMode(d.nbMode);return true;}
    if(d.nbNote){
      const keepReading=state.mode==='notes'&&state.noteSource==='official'&&O[d.nbNote];
      select(d.nbNote,keepReading?'official':'mine');return true;
    }
    if(d.nbEdit){if(d.nbEdit==='read')save();state.noteSource='mine';state.editing=d.nbEdit==='write';render();if(state.editing)focusEditor();return true;}
    if('nbSave'in d){save();return true;}
    if('nbNew'in d){save();const id=uid(),key=`note:${id}`;mem.notes[id]={subject:'computer',text:'',createdAt:now()};lsSave();state.selected=key;state.editing=true;state.mode='notes';render();focusEditor();return true;}
    if(d.nbNode||d.nbConcept){state.node=d.nbNode||d.nbConcept;state.edge=null;const n=activeNodes().find(n=>n.id===state.node);if(n){state.treeSystem=n.taxonomy.system;state.treeBranch=n.taxonomy.branch;}if(d.nbConcept){save();state.mode='map';if(state.mapView==='grid')state.mapView='tree';state.group='all';state.system='all';state.branch='all';state.graphQuery='';persistView();}render();return true;}
    if(d.nbEdge){state.edge=d.nbEdge;render();return true;}
    if('nbCopy'in d){copyText(textFor(current()),'草稿已复制');return true;}
    if('nbDuplicate'in d){const text=textFor(current()),id=uid();store.set('notes',id,{subject:'computer',text,createdAt:now()});state.selected=`note:${id}`;state.mode='notes';state.editing=false;render();return true;}
    return false;
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='nb-editor'){if(!e.isComposing)input(e.target.value);else{loadDrafts();const key=state.selected;drafts[key]={text:e.target.value,base:drafts[key]?.base??serverText(key),updatedAt:Date.now()};persistDrafts();}return;}
    if(e.target.id==='nb-search'){state.query=e.target.value;render();}
    if(e.target.id==='nb-graph-search'){state.graphQuery=e.target.value;focusMatch(state.graphQuery);render();}
  });
  document.addEventListener('compositionend',e=>{if(e.target.id==='nb-editor')input(e.target.value);});
  document.addEventListener('change',e=>{if(e.target.id==='nb-course'){state.course=e.target.value;render();}if(e.target.id==='nb-group'){state.group=e.target.value;state.edge=null;render();}});
  function indentEditor(el,outdent) {
    const text=el.value,start=el.selectionStart,end=el.selectionEnd,direction=el.selectionDirection;
    const top=el.scrollTop,left=el.scrollLeft;
    if(!outdent&&start===end){
      el.setRangeText('    ',start,end,'end');
    }else{
      const first=start===0?0:text.lastIndexOf('\n',start-1)+1;
      const lastSelected=end>start&&text[end-1]==='\n'?end-1:end;
      const nextBreak=text.indexOf('\n',lastSelected),last=nextBreak<0?text.length:nextBreak;
      const edits=[];let offset=first;
      const replacement=text.slice(first,last).split('\n').map(line=>{
        const removed=outdent?(line.match(/^(?: {1,4}|\t)/)?.[0].length||0):0;
        edits.push({at:offset,removed,added:outdent?0:4});offset+=line.length+1;
        return outdent?line.slice(removed):'    '+line;
      }).join('\n');
      if(replacement===text.slice(first,last))return false;
      const position=pos=>pos+edits.reduce((delta,edit)=>pos<edit.at?delta:delta+edit.added-Math.min(edit.removed,pos-edit.at),0);
      el.setRangeText(replacement,first,last,'preserve');
      el.setSelectionRange(position(start),position(end),direction);
    }
    el.scrollTop=top;el.scrollLeft=left;
    return true;
  }
  document.addEventListener('keydown',e=>{
    if(cur==='computer'&&state.mode==='notes'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();}
    if((e.key==='Enter'||e.key===' ')&&e.target.matches('.nb-node,.nb-edge')){e.preventDefault();handleClick(e);}
    if(e.target.id==='nb-editor'&&e.key==='Tab'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){e.preventDefault();if(indentEditor(e.target,e.shiftKey))input(e.target.value);}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
  window.addEventListener('pagehide',persistDrafts);
  function beforeRender(){
    const list=document.getElementById('nb-note-list'), active=document.activeElement;
    if(list) noteListScroll={key:list.dataset.viewKey,top:list.scrollTop};
    focusedListNote=list?.contains(active)?active.dataset.nbNote:null;
    const flow=document.getElementById('nb-flow-scroll');
    if(flow)flowScroll={key:flow.dataset.viewKey,left:flow.scrollLeft,top:flow.scrollTop};
    const reader=document.getElementById('nb-official-frame');
    if(reader)try{if(reader.contentDocument?.readyState==='complete'&&reader.contentDocument.querySelector('main'))officialScroll.set(reader.dataset.noteKey,{x:reader.contentWindow.scrollX,y:reader.contentWindow.scrollY});}catch(_){}
  }
  return {get mode(){loadDrafts();return state.mode;},render:renderWorkspace,tabs,handleClick,save,select,activeNodes,activeEdges,graphData,beforeRender,afterRender};
})();
