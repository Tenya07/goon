/* Navigation and visual preferences only. Lesson and calendar state still belong to the notebook. */
const Workbench = (() => {
  const paths = {
    pages:'M8 6V2h10l3 3v12h-4 M3 7h10l3 3v12H3z M12 7v4h4',
    search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
    tt:'M3 5h18v16H3z M3 10h18M7 3v4m10-4v4 M7 14h2m3 0h2m3 0h.1M7 17h2m3 0h2',
    exams:'M8 5H4v17h16V5h-4 M8 3h8v4H8z M8 14l3 3 5-6',
    home:'M3 3h7v9H3z M14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
    ielts:'M2 5h4m4 0h5M8 2v3M4 8c1.6 4 5 7 8 8M12 5c-1 5-5 10-10 12m10 4 5-12 5 12m-8-4h6',
    russian:'M4 4h16v12H9l-5 4z M8 8h8M8 12h5',
    computer:'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
    business:'M4 3h16v18H4z M4 9h16m-16 6h16M10 9v12',
    ai:'M11 4l2.4 6.6L20 13l-6.6 2.4L11 22l-2.4-6.6L2 13l6.6-2.4L11 4zM19 2v6m-3-3h6',
    mushist:'M9 17.5a3.5 2.5 0 1 0-7 0 3.5 2.5 0 0 0 7 0V6l12-3v12 M21 15a3.5 2.5 0 1 0-7 0 3.5 2.5 0 0 0 7 0 M9 10l12-3',
    politics:'M12 3v18M7 21h10M3 6h18M5 6l-4 9q4 4 8 0L5 6m14 0-4 9q4 4 8 0z',
    poem:'M3 21l8-8M6 18l1-8 7-7a5 5 0 0 1 7 7l-7 7-8 1M11 13h7',
    opera:'M3 4q5 2 9 0t9 0v7q0 7-9 11-9-4-9-11zM6 10l3 1m6 0 3-1M9 15q3 3 6 0',
    driving:'M2 17v-5l3-7h14l3 7v5H2z M2 11h20M5 14h2m10 0h2M5 17v3m14-3v3',
    book:'M2 4q5-2 10 1 5-3 10-1v16q-5-2-10 1-5-3-10-1z M12 5v16',
    close:'M5 5l14 14M5 19 19 5',
    menu:'M3 5h18M3 12h18M3 19h18',
    folder:'M2 5h8l2 2h10v13H2Z M2 10h20',
    prev:'M20 12H4m7-7-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7',down:'M5 9l7 7 7-7',
    side:'M2 3h20v18H2z M9 3v18',focus:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    gear:'M9.5 3l.5-1h4l.5 2 2.5 1.5 2-.5 2 3-1.5 2v4l1.5 2-2 3-2-.5-2.5 1.5-.5 2h-4l-.5-2L7 18.5 5 19l-2-3 1.5-2v-4L3 8l2-3 2 .5L9.5 4z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    exit:'M11 3H4v18h7M9 12h12m-5-5 5 5-5 5',collapse:'M3 8h13v13H3z M7 15h5M8 3h13v13',
    remote:'M5 4l8 8-8 8M19 4l-8 8 8 8',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 1v1m0 3v.1',
    external:'M10 5H4v15h15v-6M13 3h8v8M10 14 21 3',check:'M4 12l5 5L20 6',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    cloud:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8H6z',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v.3M12 11v6'
  };
  const icon = (name, size=16) => `<svg class="wb-icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.book}"/></svg>`;
  const groups = [
    ['日程', ['tt','exams','home']],
    ['学习', ['computer','ai','ielts','russian','business','politics','driving']],
    ['音乐与文学', ['mushist','opera','poem']]
  ];
  const short = {tt:'课表',exams:'考试课表',computer:'计算机',ielts:'英语 · 雅思',business:'财务与合同',poem:'古诗词',russian:'商务俄语'};
  const shell = document.querySelector('.shell'), nav = document.getElementById('nav');
  const $ = sel => shell.querySelector(sel);
  const mobile = matchMedia('(max-width: 860px)');
  const button = (act,label,symbol,size=17,attrs='')=>`<button data-wb="${act}" title="${label}" aria-label="${label}" ${attrs}>${icon(symbol,size)}</button>`;
  const mark = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3794ff" d="M2 3l10 5 10-5v15l-10 5-10-5z"/><path fill="#83caff" d="M12 8l10-5v15l-10 5z"/><path fill="#181818" d="M5 8l5 2.5v2L5 10zM5 12l5 2.5v2L5 14z"/></svg>';
  const quick = (id,label)=>`<button data-go="${id}" title="${label}" aria-label="${label}">${icon(id,23)}</button>`;
  $('#wb-head').innerHTML=`<div class="wb-identity">${button('side','打开导航','menu',20,'class="wb-mobile"')}${mark}<h1>五年学习本</h1></div>
    <div class="wb-center">${button('prev','返回上一页','prev')}${button('next','前进','next')}
    <button class="wb-find" data-wb="find">${icon('search',15)}<span>搜索页面和课程</span><kbd>Ctrl K</kbd></button></div>
    <div class="wb-tools">${button('side','切换侧边栏','side',18,'class="wb-desktop"')}

    ${button('focus','切换专注模式','focus',17,'class="wb-desktop"')}${button('settings','外观设置','gear',20,'class="wb-mobile"')}</div>`;
  $('#wb-rail').innerHTML=`${button('side','资源管理器','pages',24)}${button('find','搜索页面和课程 (Ctrl K)','search',23)}
    ${quick('tt','课表')}${quick('exams','考试课表')}${quick('computer','计算机')}
    <div class="wb-bottom">${button('settings','外观设置','gear',24)}</div>`;
  $('#wb-tree-head').innerHTML=`<span>资源管理器</span>${button('collapse','折叠或展开所有分组','collapse')}${button('side','收起导航','close',19,'class="wb-mobile"')}`;
  $('#logout').innerHTML=icon('exit')+'退出登录';
  $('#wb-status').insertAdjacentHTML('afterbegin',`<span class="wb-host">${icon('remote',17)}</span>`);
  $('#wb-sync').insertAdjacentHTML('afterbegin',icon('cloud'));
  const dialog=$('#wb-dialog');
  let tabs=['tt','exams','computer'], history=[], cursor=-1, active='', pages=[], all=[], selected=0;
  let compact=false, folded=false, focus=false;
  try {
    const saved=JSON.parse(localStorage.getItem('study-appearance-v1')||'{}');
    compact=!!saved.compact; folded=!!saved.folded;
  } catch {}
  const label = id=>short[id]||all.find(p=>p.id===id)?.name||id;
  function layout(){
    shell.classList.toggle('wb-compact',compact);
    shell.classList.toggle('wb-folded',folded);
    shell.classList.toggle('wb-focus',focus);
    const expanded=mobile.matches?shell.classList.contains('wb-drawer'):!folded&&!focus;
    shell.querySelectorAll('[data-wb=side]').forEach(b=>b.setAttribute('aria-expanded',expanded));
    $('[data-wb=focus]').setAttribute('aria-pressed',focus);
    $('.side').inert=!expanded;
    for(const el of [$('#main'),$('#wb-status'),$('#wb-strip')]) el.inert=mobile.matches&&expanded;
    try{localStorage.setItem('study-appearance-v1',JSON.stringify({compact,folded}));}catch{}
  }
  function closeDrawer(){
    if(shell.classList.contains('wb-drawer')){shell.classList.remove('wb-drawer');layout();}
  }
  mobile.addEventListener('change',()=>{closeDrawer();layout();});
  layout();

  function paintTabs(){
    const bar=$('#wb-tabs');
    bar.innerHTML=tabs.map(id=>`<div class="wb-tab ${active===id?'selected':''}"><button data-go="${id}" ${id===active?'aria-current="page"':''}>${icon(id)}${esc(label(id))}</button>
      ${tabs.length>1?button('close','关闭 '+esc(label(id)),'close',14,`data-id="${id}"`):''}</div>`).join('');
    const el=bar.querySelector('.selected');
    if(el && (el.offsetLeft<bar.scrollLeft||el.offsetLeft+el.offsetWidth>bar.scrollLeft+bar.clientWidth))
      bar.scrollLeft=el.offsetLeft-(bar.clientWidth-el.offsetWidth)/2;
    $('[data-wb=prev]').disabled=cursor<1;
    $('[data-wb=next]').disabled=cursor>=history.length-1;
  }
  function update(id,listed,subjects,count){
    all=subjects;pages=listed;
    const changed=id!==active;
    if(changed){
      active=id;
      if(!tabs.includes(id)) tabs.push(id);
      if(history[cursor]!==id){history.splice(++cursor);history.push(id);}
      document.title=label(id)+' · 五年学习本';
      paintTabs();
      const folder=groups.find(([,ids])=>ids.includes(id))?.[0]||'学习';
      $('#wb-path').innerHTML=`<span>五年学习本</span><i>›</i>${icon('folder',15)}${folder}<i>›</i>${icon(id,15)}<b>${esc(label(id))}</b>`;
      $('#wb-location').textContent=label(id);
      $('#main').dataset.page=id;
      closeDrawer();
    }
    const closed=new Set([...nav.querySelectorAll('details:not([open])')].map(d=>d.dataset.section));
    nav.innerHTML=groups.map(([name,ids])=>{
      const list=ids.map(k=>listed.find(p=>p.id===k)).filter(Boolean);
      return `<details data-section="${name}" ${!closed.has(name)||(changed&&ids.includes(id))?'open':''}>
        <summary>${icon('down',14)}${name}</summary>
        ${list.map(p=>`<button class="${id===p.id?'on':''}" data-go="${p.id}" title="${esc(p.name)}" ${id===p.id?'aria-current="page"':''}>
        ${icon(p.id,17)}<span>${esc(label(p.id))}</span><small>${count(p.id)||''}</small></button>`).join('')}</details>`;
    }).join('');
    $('#wb-rail').querySelectorAll('[data-go]').forEach(b=>b.classList.toggle('current',b.dataset.go===id));
  }

  function results(query){
    const key=query.trim().toLowerCase();
    const items=pages.map(p=>({id:p.id,name:p.name,hint:short[p.id]||'页面'}));
    for(const [id,c] of bySubj('courses','computer')){
      const weeks=SYLLABI[id]?.weeks;
      if(!weeks?.length) continue;
      const index=weeks.findIndex((_,i)=>!sylDone(id)[i]);
      items.push({id:'computer',key:id+':'+Math.max(index,0),name:c.title,hint:'课程笔记'});
    }
    const filtered=items.filter(i=>[i.name,i.hint,i.id].join(' ').toLowerCase().includes(key));
    $('#wb-results').innerHTML=filtered.map(i=>`<button ${i.key?'data-csgo="'+esc(i.key)+'"':'data-go="'+i.id+'"'}>${icon(i.id)}<span>${esc(i.name)}</span><small>${esc(i.hint)}</small></button>`).join('')||'<p>找不到匹配项</p>';
    selectResult(0);
  }
  function selectResult(index){
    const buttons=dialog.querySelectorAll('#wb-results button');
    if(!buttons.length)return;
    selected=(index+buttons.length)%buttons.length;
    buttons.forEach((b,i)=>b.classList.toggle('chosen',i===selected));
    buttons[selected].scrollIntoView({block:'nearest'});
  }
  function panel(title,body){
    closeDrawer();
    dialog.innerHTML=`<div class="wb-dialog-head"><strong>${title}</strong>${button('dismiss','关闭','close')}</div>${body}`;
    if(!dialog.open)dialog.showModal();
  }
  function search(){
    panel('快速打开',`<input type="search" id="wb-query" aria-label="搜索页面和课程" autocomplete="off" placeholder="输入页面或课程名称"><div id="wb-results"></div>`);
    const q=$('#wb-query'); q.focus(); results('');
    q.oninput=()=>results(q.value);
    q.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Enter'){e.preventDefault();$('#wb-results .chosen')?.click();}
      if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();selectResult(selected+(e.key==='ArrowDown'?1:-1));}
    };
  }
  function go(id){
    if(!all.some(p=>p.id===id))return;
    const b=document.createElement('button');b.hidden=true;b.dataset.go=id;
    shell.append(b);b.click();b.remove();
  }
  function updateClock(){
    const now=new Date();
    $('#wb-time').textContent=new Intl.DateTimeFormat('zh-CN',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now)+' MSK';
  }
  updateClock();setInterval(updateClock,30000);
  shell.addEventListener('click',e=>{
    if(e.target===dialog){dialog.close();return;}
    if(e.target.closest('[data-go],[data-csgo]')){
      closeDrawer();
      if(dialog.open)dialog.close();
      return;
    }
    const b=e.target.closest('[data-wb]');if(!b)return;
    const action=b.dataset.wb;
    if(action==='day'){
      const wrap=$('.ttwrap'), th=wrap.querySelectorAll('thead th')[Number(b.dataset.index)+1];
      wrap.scrollLeft+=th.getBoundingClientRect().left-wrap.querySelector('th.rn').getBoundingClientRect().right;
      return;
    }
    if(action==='prev'||action==='next'){
      const pos=cursor+(action==='prev'?-1:1);
      if(history[pos]){cursor=pos;go(history[pos]);}
    } else if(action==='close'){
      const i=tabs.indexOf(b.dataset.id);
      if(i<0||tabs.length<=1)return;
      tabs.splice(i,1);
      if(active===b.dataset.id)go(tabs[Math.min(i,tabs.length-1)]);
      else paintTabs();
    } else if(action==='side'){
      if(mobile.matches)shell.classList.toggle('wb-drawer');
      else{folded=focus?false:!folded;focus=false;}
      layout();
      if(mobile.matches&&shell.classList.contains('wb-drawer'))$('#wb-tree-head .wb-mobile').focus();
      if(!mobile.matches)paintTabs();
    } else if(action==='collapse'){
      const open=!nav.querySelector('details[open]');
      nav.querySelectorAll('details').forEach(d=>d.open=open);
    } else if(action==='focus'){
      focus=!focus;layout();paintTabs();
    } else if(action==='dismiss')dialog.close();
    else if(action==='find')search();
    else if(action==='settings'){
      panel('外观设置',`<label class="wb-opt"><input type="checkbox" id="wb-density" ${compact?'checked':''}>紧凑布局</label>
        <label class="wb-opt wb-desktop"><input type="checkbox" id="wb-fold" ${folded?'':'checked'}>显示资源管理器</label>`);
      $('#wb-density').onchange=e=>{compact=e.target.checked;layout();};
      $('#wb-fold').onchange=e=>{folded=!e.target.checked;focus=false;layout();paintTabs();};
    } else if(action==='help'){
      panel('课表操作',`<p>点格子编辑。点别处或按 <kbd>Ctrl + Enter</kbd> 保存，按 <kbd>Esc</kbd> 取消。</p>
        <p>点格子右上角的 + 记作业。拖动右下角的 ⠿ 交换格子，作业会跟着走。</p>
        <p>拖动行号旁的 ⠿ 交换整行。点 + 在下方插入一行，点 × 删除空行。</p>`);
    } else if(action==='sync')panel('同步状态',`<p>${esc($('#sync').textContent)}</p>`);
  });
  document.addEventListener('keydown',e=>{
    if(document.body.classList.contains('locked')||e.isComposing)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey){
      e.preventDefault();search();
    }
    if(e.key==='Escape'&&!dialog.open){
      if(shell.classList.contains('wb-drawer')){closeDrawer();$('#wb-head .wb-mobile').focus();}
      else if(focus&&!e.target.matches('input,textarea,select,[contenteditable]')){focus=false;layout();paintTabs();}
    }
  });
  function day(text,today){
    const parts=String(text).trim().match(/^(周.|星期.)\s*([a-z]+)?$/i);
    const name=parts?parts[1]:text;
    return `<th scope="col" class="${today?'today':''}"><span>${esc(name)}</span>${parts?.[2]?`<small title="${esc(parts[2])}">${esc(parts[2].slice(0,3).toUpperCase())}</small>`:''}${today?'<em>今天</em>':''}</th>`;
  }
  function toolbar(t,today){
    const custom=t.title&&t.title!=='课表';
    return `<div class="wb-tt-head">
      <div class="wb-tt-title"><h2>每周课表</h2>${custom?`<span>${esc(t.title)}</span>`:''}</div>
      <div class="wb-tt-actions">
        ${t.source?`<a href="${esc(t.source)}" target="_blank" rel="noopener" title="在金山文档打开原表">${icon('external')}<span>原表</span></a>`:''}
        <button data-ttcopy="1" title="复制课表和作业给手机小组件" aria-label="复制给手机小组件">${icon('pages')}<span>复制到小组件</span></button>
        <button data-ttrow="trim" title="删掉末尾空行" aria-label="删掉末尾空行">${icon('minus')}<span>移除末尾空行</span></button>
        <button class="wb-add" data-ttrow="add">${icon('plus')}加一行</button>
        ${button('help','课表操作说明','help',18)}
      </div>
    </div>
    <nav class="wb-jump" aria-label="跳到星期">
      ${(t.days||[]).map((name,i)=>`<button data-wb="day" data-index="${i}" title="${esc(name)}" ${i===today?'aria-current="date"':''}>${esc(String(name).split(/\s/)[0])}</button>`).join('')}
    </nav>`;
  }
  return {update,day,toolbar,icon};
})();
