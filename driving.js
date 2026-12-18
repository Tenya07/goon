// Local, account-scoped study progress. No passport details or remote storage.
const Driving = (() => {
  const {sources,route,abroad,checklist,groups,lessons,practical,phrases,signs,questions:qs}=DrivingCourse;
  const tabs=['报考路线','交规课','路牌图鉴','实操路考','俄语口令','刷题模考','认车资料'];
  const root=()=>document.getElementById('driving-hub');
  const num=i=>String(i).padStart(2,'0');
  const money=n=>n.toLocaleString('ru-RU')+' ₽';
  let state, key, cars, saved, timer, session, saying, search='', category='全部';
  const save=()=>{
    try {localStorage.setItem(key,JSON.stringify(state)); saved=true;}
    catch {saved=false;}
  };
  function render(user,renderCars){
    const next='drive-msk:v1:'+(user||'guest');
    if(key!==next){
      key=next;
      let old;
      try{old=JSON.parse(localStorage.getItem(key));}catch{}
      state={tab:0,unit:0,done:[],checks:[],costs:[],wrong:[],seen:[],ru:false,last:'',foreign:false,step:0,...old};
      clearInterval(timer);session=null;search='';category='全部';save();
    }
    cars=renderCars;
    return `<section id="driving-hub" class="drv" aria-label="莫斯科学车">${content()}</section>`;
  }
  const btn=(act,label,cl='',extra='')=>`<button type="button" data-drive="${act}" class="${cl}" ${extra}>${label}</button>`;
  const refs=keys=>`<div class="dr-links">${keys.split(' ').map(id=>{
    const [title,url]=sources[id];return `<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
  }).join('')}</div>`;
  const copy=([,,keys,paras])=>`<div class="dr-text">${paras.map(p=>`<p>${p}</p>`).join('')}${refs(keys)}</div>`;
  const title=(t,sub)=>`<div class="dr-title"><h3>${t}</h3><span>${sub}</span></div>`;
  const art=`<svg class="dr-art" viewBox="0 0 390 194" aria-hidden="true">
    <defs>
      <pattern id="drGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#9ccaff" stroke-width=".8" opacity=".21" fill="none"/></pattern>
      <linearGradient id="drRoad" x2="0" y2="1"><stop stop-color="#477acd"/><stop offset="1" stop-color="#182d51"/></linearGradient>
    </defs>
    <rect width="390" height="194" fill="url(#drGrid)"/>
    <circle cx="286" cy="93" r="79" fill="#68b6fc" opacity=".09"/>
    <g fill="none" stroke="#678ccc" stroke-width="1.5" opacity=".62"><path d="M0 155L92 63H183L241 6M95 196L191 100H302L389 13M220 195L270 145H390M46 0L185 139M325 0V96L390 161"/></g>
    <path d="M38 220C72 116 304 149 186 85C94 37 238 39 227 -23" fill="none" stroke="#10203a" stroke-width="59"/>
    <path d="M38 220C72 116 304 149 186 85C94 37 238 39 227 -23" fill="none" stroke="url(#drRoad)" stroke-width="52"/>
    <path d="M38 220C72 116 304 149 186 85C94 37 238 39 227 -23" fill="none" stroke="#def1ff" stroke-dasharray="13 11" stroke-width="2.6"/>
    <path d="M304 189V84" stroke="#afc9ec" stroke-width="7"/>
    <path d="M304 136L248 39H360Z" stroke="#fff" stroke-width="16" stroke-linejoin="round"/>
    <path d="M304 136L248 39H360Z" fill="#fffef4" stroke="#fa594a" stroke-width="11" stroke-linejoin="round"/>
    <circle cx="88" cy="101" r="9" fill="#72edd5" stroke="#153454" stroke-width="3"/>
    <path d="M88 88V65H35" stroke="#72edd5" fill="none"/><text x="35" y="56" fill="#7cf4db" font-size="12" letter-spacing="2">MSK</text>
  </svg>`;
  function content(){
    const {tab,done,unit}=state;
    const next=done.includes(unit)?lessons.findIndex((_,i)=>!done.includes(i)):unit;
    const views=[path,course,atlas,road,speech,practice,cars];
    return `<header class="dr-hero">${art}<div>
      <div class="dr-kicker">МОСКВА &nbsp; / &nbsp; КАТЕГОРИЯ B</div>
      <h2>莫斯科学车</h2>
      <div class="dr-progress"><span>交规课 &nbsp;<b>${done.length}</b> / ${lessons.length}</span><progress value="${done.length}" max="${lessons.length}"></progress><span>错题 ${state.wrong.length}</span></div>
      <div class="dr-row">${btn('unit:'+(next<0?0:next),next<0?'回顾交规':!done.length&&!unit?'开始第一课 →':'继续第 '+(next+1)+' 课 →','dr-primary')}${session?btn('tab:5',session.finished?'查看结果':'继续答题'):btn('start:short','练 5 题')}</div>
    </div></header>
    <nav class="dr-tabs" aria-label="学车栏目">${tabs.map((t,i)=>btn('tab:'+i,t,tab===i?'active':'',tab===i?'aria-current="page"':'')).join('')}</nav>
    <div class="dr-body">${views[tab]()}</div>
    <footer class="dr-foot">${saved?'学习进度与错题仅保存在本浏览器':'浏览器未允许保存，进度只在本次访问有效'} · 资料核对 2026.12.18<br>面向莫斯科普通 B 类小汽车。自学资料不能代替驾校培训，报名和上路前请复核现行规则。${refs('pdd b exam police public')}</footer>`;
  }
  const sum=()=>money(4000+state.costs.reduce((n,x)=>n+Number(x||0),0));
  const costs=['驾校合同总价','体检','翻译与公证','额外练车与用车'];
  function path(){
    const stages=state.foreign?[abroad,...route]:route;
    return `${title('拿到驾照的路线','先选你的情况，按步骤准备')}
      <div class="dr-path"><div>
      <div class="dr-row">${['首次申领','已有外国驾照'].map((t,i)=>btn('path:'+i,t,state.foreign===!!i?'dr-chosen':'',`aria-pressed="${state.foreign===!!i}"`)).join('')}</div>
      <p class="dr-note">${state.foreign?'先确认换证资格和可否临时驾驶。下方 01–06 是需要重新培训时的路线。':'现在可以先学交规。确定报名时间后再约体检，以免结论过期。'}</p>
      ${stages.map((item,i)=>`<details class="dr-panel dr-step" data-step="${i}" ${i===state.step?'open':''}>
        <summary><b>${state.foreign&&i===0?'↳':num(i+1-Number(state.foreign))}</b><span>${item[0]}<small lang="ru">${item[1]}</small></span></summary>
        ${copy(item)}</details>`).join('')}
      </div><aside>
      <div class="dr-panel dr-pad"><div class="dr-between"><strong>报考清单</strong><span class="dr-kicker" data-counter>${state.checks.length} / ${checklist.length}</span></div>
      ${checklist.map(([id,t])=>`<label class="dr-check"><input type="checkbox" data-checklist="${id}" ${state.checks.includes(id)?'checked':''}><span>${t}</span></label>`).join('')}</div>
      <div class="dr-panel dr-pad"><strong>预算估算 · ₽</strong><p class="dr-note">用实际报价填写，已含在学费里的项目不用再填。</p>
      ${costs.map((label,i)=>`<label class="dr-price">${label}<input type="number" min="0" step="1" inputmode="numeric" placeholder="0" value="${Number(state.costs[i])||''}" data-cost="${i}"></label>`).join('')}
      <div class="dr-price">普通制证规费<span>4 000 ₽</span></div>
      <div class="dr-between dr-total">已填合计 <strong data-total>${sum()}</strong></div>${refs('fee')}</div>
    </aside></div>`;
  }
  function diagram(type){
    if(!type)return '';
    const cross=type==='cross';
    const label=cross?'同等级无信号路口，两车均直行。橙车从你右边来，你让它先过。':'沿箭头行驶。横道前不足 5 米内及横道上都不能主动停车。';
    return `<figure><svg viewBox="0 0 410 156" role="img" aria-label="${label}">
      <rect x="0" y="36" width="410" height="84" fill="#304460"/>
      ${cross?`<rect x="162" width="86" height="156" fill="#304460"/>
      <path d="M0 78H162M248 78H410M205 0V36M205 120V156" stroke="#becde2" stroke-dasharray="9 6"/>
      <path d="M226 132V24" stroke="#65e6cd" stroke-width="3" stroke-dasharray="5 3"/>
      <path d="M219 31L226 18L233 31Z" fill="#65e6cd"/><rect x="215" y="113" width="22" height="36" rx="6" fill="#65e6cd"/><path d="M218 121H234V128H218Z" fill="#193e4a"/>
      <path d="M323 57H104" stroke="#ffb35e" stroke-width="3"/><path d="M110 50L96 57L110 64Z" fill="#ffb35e"/><rect x="284" y="46" width="36" height="22" rx="6" fill="#ffb35e"/><path d="M292 49H300V65H292Z" fill="#663f23"/>
      <text fill="#ffbd72" x="278" y="27">① 右方来车</text><text fill="#7fead1" x="256" y="140">② 你</text>`:
      `<path d="M0 78H410" stroke="#acbdd7" stroke-dasharray="9 6"/>
      <path d="M296 36V120" stroke="white" stroke-width="44" stroke-dasharray="8 5"/>
      <path d="M165 100H274" stroke="#fa7766" stroke-width="38" opacity=".52"/>
      <path d="M165 130V144M165 137H274M274 130V144" stroke="#ffbd72" stroke-width="2"/>
      <text x="191" y="151" fill="#ffbd72">5 м</text><text x="271" y="24" fill="white">人行横道</text>
      <path d="M33 99H125" stroke="#65e6cd" stroke-width="3"/><path d="M120 92L134 99L120 106Z" fill="#65e6cd"/>`}
      </svg><figcaption>${label}</figcaption></figure>`;
  }
  function course(){
    const {unit:i,done}=state, l=lessons[i], g=Math.floor(i/4);
    return `${title('交规课','ПДД России · 4 单元 / 16 课')}
    <div class="dr-course"><div class="dr-menu dr-panel">${groups.map((name,j)=>`<details ${j===g?'open':''}><summary>${num(j+1)} · ${name}</summary>
    ${lessons.slice(j*4,j*4+4).map(([t],k)=>{
      const m=j*4+k;return btn('unit:'+m,`<span>${done.includes(m)?'✓':num(m+1)}</span> ${t}`,m===i?'dr-chosen':'');
    }).join('')}</details>`).join('')}</div>
    <article class="dr-panel dr-pad"><div class="dr-kicker">${num(i+1)} / 16 &nbsp; · &nbsp; ${l[1]}</div>
    <h4>${l[0]}</h4>${diagram(l[4])}${copy(l)}
    <div class="dr-row">${btn('done:'+i,done.includes(i)?'✓ 已学完':'标记学完',done.includes(i)?'dr-chosen':'dr-primary')}${btn('start:'+g,'本单元练习') }${i===1?btn('tab:2','看路牌'):''}</div>
    <div class="dr-between dr-total">${i?btn('unit:'+(i-1),'← 上一课'):''}${i<15?btn('unit:'+(i+1),'下一课 →'):btn('tab:5','去模考 →')}</div></article></div>`;
  }
  function sign(id){
    const red='#e02929',blue='#0754b6',ink='#101522',white='#fff', arrow='M44 76V42H32L50 19L68 42H56V76Z';
    const line=(d,c=ink,w=9)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
    const text=(s,y=63,size=34,c=ink)=>`<text x="50" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="${size}" fill="${c}">${s}</text>`;
    const slash=line('M21 21L79 79',red,7);
    const shape=`<circle cx="50" cy="50" r="44" stroke="${red}" fill="white" stroke-width="10"/>`;
    const box=`<rect x="3" y="3" width="94" height="94" rx="6" fill="${blue}" stroke="white" stroke-width="3"/>`;
    const sym=(d,r=0)=>`<path fill="white" transform="rotate(${r} 50 50)" d="${d}"/>`;
    let icon=shape;
    if(id[0]==='1')icon=`<path d="M50 9L95 89H5Z" stroke="${red}" stroke-linejoin="round" stroke-width="9" fill="white"/>`+(id==='1.6'?line('M33 44L67 76M33 76L67 44',ink,8):text('!',78,54));
    if(id==='2.1'||id==='2.2')icon='<path fill="white" d="M50 1L99 50L50 99L1 50Z"/><path fill="#ffcd16" stroke="black" d="M50 11L89 50L50 89L11 50Z"/>'+(id==='2.2'?line('M18 63L63 18M22 70L70 22M26 77L77 26M32 82L82 32M39 86L86 39',ink,3):'');
    if(id==='2.4')icon=`<path d="M50 91L95 11H5Z" fill="white" stroke="${red}" stroke-linejoin="round" stroke-width="10"/>`;
    if(id==='2.5')icon=`<path d="M31 4H69L96 31V69L69 96H31L4 69V31Z" fill="${red}" stroke="white" stroke-width="4"/>${text('STOP',61,30,white)}`;
    if(id==='3.1')icon=`<circle cx="50" cy="50" r="48" fill="${red}"/>${line('M18 50H82',white,15)}`;
    if(id.startsWith('3.18'))icon+=`<path transform="${id.endsWith('2')?'translate(100) scale(-1 1)':''}" d="M28 77V35H58V24L80 40L58 57V46H39V77Z"/>`+slash;
    if(id==='3.19')icon+=line('M69 75V44A17 17 0 0 0 35 44V58')+'<path d="M20 54H50L35 74Z"/>'+slash;
    if(id==='3.24')icon+=text('40',65,43);
    if(['3.27','3.28','3.29','3.30'].includes(id))icon=shape.replace('white',blue)+(id==='3.29'?line('M50 23V77',white):id==='3.30'?line('M40 23V77M60 23V77',white):id==='3.27'?line('M21 79L79 21',red,7):'')+slash;
    if(id==='3.31')icon='<circle cx="50" cy="50" r="48" fill="white"/>'+line('M11 72L72 11M14 78L78 14M18 83L83 18M23 87L87 23M30 90L90 30',ink,3);
    if(id[0]==='4')icon=`<circle cx="50" cy="50" r="47" stroke="white" stroke-width="3" fill="${blue}"/>`+(id==='4.3'?[0,120,240].map(r=>sym('M72 32Q55 17 40 27L43 33L20 30L30 10L34 17Q57 6 78 24Z',r)).join(''):sym(arrow,{'4.1.1':0,'4.1.2':90,'4.1.3':-90,'4.2.1':135,'4.2.2':225}[id]));
    if(id==='5.1')icon=box.replace(blue,'#00784c')+sym('M33 14H40L31 86H18ZM60 14H67L82 86H69ZM48 14H52V86H48Z')+line('M10 39H90M16 39V54M84 39V54',white,7);
    if(id==='5.19.1')icon=box+sym('M50 13L91 84H9Z')+'<circle cx="47" cy="37" r="5"/>'+line('M48 44L54 58L38 74M52 58L65 74M36 55L47 44L62 54',ink,5)+line('M21 79H30M35 79H44M49 79H58M63 79H72',ink,4);
    if(id==='6.16')icon='<rect x="2" y="27" width="96" height="46" rx="4" fill="white" stroke="#101522" stroke-width="2"/>'+text('СТОП',61,30);
    if(id==='5.5')icon=box+sym(arrow);
    if(id==='6.4')icon=box+text('P',78,77,white);
    return `<svg viewBox="0 0 100 100" width="70" height="70" aria-hidden="true">${icon}</svg>`;
  }
  const filterInput=hint=>`<input type="search" data-dr-search placeholder="${hint}" aria-label="${hint}">`;
  function atlas(){
    return `${title('常见路牌','Дорожные знаки · '+signs.length+' 块示意图')}
      ${filterInput('搜编号、中文或俄语，例如 3.27 / 停车 / стоянка')}
      <p class="dr-note">认形状，再看附牌和现场标线。这里选了常见和容易混淆的标志，完整目录见下方交规附录。</p>
      <div class="dr-atlas">${signs.map(([id,t,ru,h])=>`<article data-item class="dr-panel">${sign(id)}<div><div class="dr-kicker">${id}</div><strong>${t}</strong><small lang="ru">${ru}</small></div><p>${h}</p></article>`).join('')}</div>
      <p data-empty hidden>没找到，换个关键词试试。</p>${refs('p28 p29 p30 p31 p32 p33 pdd')}`;
  }
  function road(){
    return `${title('跟教练练的 6 组动作','Вождение · 实操与路考')}
    <p class="dr-note">每次选一个动作，练完记录哪一步还需要教练提示。真实道路请用合规教学车，在合格教练指导下练习。</p>
    ${practical.map((p,i)=>`<details class="dr-panel dr-step" ${!i?'open':''}><summary><b>${num(i+1)}</b><span>${p[0]}<small lang="ru">${p[1]}</small></span></summary>${copy(p)}</details>`).join('')}
    ${btn('tab:4','练俄语口令 →','dr-primary')}`;
  }
  function speech(){
    return `${title('听懂教练和考官','Русский за рулём · '+phrases.length+' 句')}
    ${filterInput('搜索口令，例如 掉头 / развернитесь')}
    <p class="dr-note" data-audio role="status">${'speechSynthesis' in window?'点朗读听俄语，使用设备提供的语音。':'当前设备不支持朗读，可看中俄对照。'}</p>
    <div class="dr-row">${['全部',...new Set(phrases.map(p=>p[0]))].map(t=>btn('cat:'+t,t,category===t?'dr-chosen':'')).join('')}</div>
    <div class="dr-phrases">${phrases.map(([group,ru,zh],i)=>`<div class="dr-between" data-item="${group}" ${category!=='全部'&&category!==group?'hidden':''}>
    <div><strong lang="ru">${ru}</strong><small>${zh}</small></div>${'speechSynthesis' in window?btn('speak:'+i,'▷ 朗读','',`aria-label="朗读 ${ru}"`):''}</div>`).join('')}</div><p data-empty hidden>没找到，换个关键词或分类试试。</p>`;
  }
  function filter(){
    const input=root().querySelector('[data-dr-search]');
    if(!input)return;
    input.value=search;
    let count=0;
    root().querySelectorAll('[data-item]').forEach(el=>{
      const match=!el.dataset.item||category==='全部'||category===el.dataset.item;
      el.hidden=!match||!el.textContent.toLowerCase().includes(search.trim().toLowerCase());
      if(!el.hidden)count++;
    });
    root().querySelector('[data-empty]').hidden=count>0;
  }
  function listen(n){
    const synth=window.speechSynthesis, output=root().querySelector('[data-audio]');
    if(!synth||!output)return;
    if(saying){saying.onerror=null;synth.cancel();}
    saying=new SpeechSynthesisUtterance(phrases[n][1]);
    saying.lang='ru-RU';saying.rate=.86;
    const voice=synth.getVoices().find(v=>/^ru/i.test(v.lang));
    if(voice)saying.voice=voice;
    output.textContent='正在朗读 · '+phrases[n][1];
    saying.onerror=()=>{output.textContent='无法播放，请检查系统是否已安装俄语语音。';};
    saying.onend=()=>{output.textContent='朗读结束，可以再听一遍。';};
    synth.speak(saying);
  }
  function shuffle(array){
    const out=array.slice();
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  const item=q=>({q,order:shuffle([0,1,2])});
  const perGroup=g=>qs.filter(q=>q.group===g);
  function start(mode){
    const exam=mode==='exam';
    let list;
    if(exam)list=groups.flatMap((_,i)=>shuffle(perGroup(i)).slice(0,5));
    else if(mode==='wrong')list=shuffle(qs.filter(q=>state.wrong.includes(q.id)));
    else if(mode==='all')list=shuffle(qs);
    else if(mode==='short')list=[...shuffle(qs.filter(q=>!state.seen.includes(q.id))),...shuffle(qs.filter(q=>state.seen.includes(q.id)))].slice(0,5);
    else list=shuffle(perGroup(+mode)).slice(0,5);
    if(!list.length)return;
    state.tab=5;
    session={exam,mode,list:list.map(item),i:0,errors:[],deadline:exam?Date.now()+1200000:0};
  }
  const answered=r=>r.choice!=null;
  const secs=()=>Math.max(0,Math.ceil((session.deadline-Date.now())/1000));
  const clock=()=>num(Math.floor(secs()/60))+':'+num(secs()%60);
  function finish(message,pass=false){
    session.finished=message;session.pass=pass;
    if(session.exam)state.last=message;
    clearInterval(timer);
  }
  function checkTime(){
    if(!session?.exam||session.finished||secs())return false;
    finish('未通过 · 时间已到');save();return true;
  }
  function answer(n){
    const s=session,r=s.list[s.i];
    if(s.finished||answered(r)||checkTime())return;
    r.choice=r.order[n];
    const {id,group:g}=r.q;
    if(!state.seen.includes(id))state.seen.push(id);
    if(r.choice!==0){
      if(!state.wrong.includes(id))state.wrong.push(id);
      s.errors.push(g);
    }else if(s.mode==='wrong')state.wrong=state.wrong.filter(x=>x!==id);
    if(!s.exam)return;
    if(s.i>=20&&r.choice!==0)return finish('未通过 · 加题答错');
    if(s.errors.length>=3)return finish('未通过 · 基础题错了 3 题');
    if(new Set(s.errors).size<s.errors.length)return finish('未通过 · 同组错了 2 题');
    s.i++;
    if(s.i===20&&s.errors.length){
      const extra=s.errors.flatMap(group=>shuffle(perGroup(group).filter(q=>!s.list.some(t=>t.q===q))).slice(0,5));
      s.list.push(...extra.map(item));
      s.deadline=Date.now()+s.errors.length*300000;
    }
    if(s.i===s.list.length)finish('模拟通过 · '+(s.errors.length?'加题全对':'20 题全对'),true);
  }
  const langSwitch=()=>btn('lang',state.ru?'显示中文':'只看俄语','',`aria-pressed="${state.ru}"`);
  const option=t=>{const [ru,zh]=t.split('~');return `<span lang="ru">${ru}</span>${!state.ru&&zh?`<small>${zh}</small>`:''}`;};
  function feedback(r){
    const {q}=r;
    return `<div class="dr-explain"><strong>${!r.choice?'回答正确':'正确答案 · '+q.choices[0].replace('~',' / ')}</strong>
      <p>${q.why}</p>${btn('unit:'+q.lesson,'复习第 '+(q.lesson+1)+' 课 · '+lessons[q.lesson][0]+' →')}${refs(lessons[q.lesson][2])}</div>`;
  }
  function practice(){
    const s=session;
    if(!s)return `${title('理论练习','已练 '+state.seen.length+' / '+qs.length+' 题')}
      <div class="dr-panel dr-pad"><div class="dr-between"><strong>中俄双语 · 自编练习</strong>${langSwitch()}</div>
      <p class="dr-note">每题单选，答完看中文解析。答错自动收进错题本，在错题本里答对才会移出。</p>
      <div class="dr-row">${btn('start:short','随机 5 题','dr-primary')}${btn('start:all','全部 '+qs.length+' 题')}${btn('start:wrong','错题本 · '+state.wrong.length,'',state.wrong.length?'':'disabled')}</div>
      <div class="dr-row dr-total">${groups.map((g,i)=>btn('start:'+i,g+' · 5')).join('')}</div></div>
      <div class="dr-panel dr-pad"><div class="dr-kicker">ЭКЗАМЕН &nbsp; / &nbsp; 20 МИН</div><h4>计时模考</h4>
      <p>20 分钟答 4 组，每组 5 题。错 1 题加同组 5 题、5 分钟。不同组各错 1 题，加 10 题、10 分钟。同组错 2 题、累计错 3 题、加题出错或超时未完成就未通过。</p>
      <p class="dr-note">按顺序答，不可回退。离开本栏仍计时，刷新结束本场。只模拟计时与判分，单元按本课划分。自编题含莫斯科本地场景，不能代替官方题库。备考请再到交管官网找 «Экзаменационные билеты» 的 ABM 类习题。</p>
      ${btn('start:exam','开始模考 →','dr-primary')}${state.last?`<p>上次 · ${state.last}</p>`:''}${refs('tickets theory police')}</div>`;
    if(s.finished){
      const missed=s.list.filter(r=>answered(r)&&r.choice!==0),count=s.list.filter(answered).length;
      return `<div class="dr-panel dr-pad"><div class="dr-kicker">${s.exam?'模考结果':'练习结果'}</div><h4>${s.finished}</h4>
        <p>已答 ${count} / ${s.list.length} &nbsp; · &nbsp; 正确 ${count-missed.length} &nbsp; · &nbsp; 错误 ${missed.length}</p>
        <div class="dr-row">${btn('exit','返回练习','dr-primary')}${state.wrong.length?btn('start:wrong','重练错题 · '+state.wrong.length):''}${s.mode!=='wrong'?btn('start:'+s.mode,'再来一组'):''}</div>
        ${missed.map(r=>`<div class="dr-total">${r.q.sign?sign(r.q.sign):''}<strong>${r.q.ru}</strong> <p>${r.q.zh}</p>你的选择 · ${option(r.q.choices[r.choice])}${feedback(r)}</div>`).join('')}</div>`;
    }
    const r=s.list[s.i],q=r.q,locked=answered(r),extra=s.i>=20&&s.exam;
    return `<div class="dr-panel dr-pad dr-question">
      <div class="dr-between"><div class="dr-kicker">${extra?'加题 · 必须全对':s.exam?'模考 · 第 '+(q.group+1)+' 组':groups[q.group]} &nbsp; ${s.i+1} / ${s.list.length}</div>${s.exam?`<strong data-time>${clock()}</strong>`:''}${langSwitch()}</div>
      <progress value="${s.i+Number(locked)}" max="${s.list.length}"></progress>
      <h4 lang="ru">${q.ru}</h4>${state.ru?'':`<p>${q.zh}</p>`}${q.sign?sign(q.sign):''}
      ${r.order.map((c,n)=>btn('answer:'+n,`<b>${n+1}</b><span>${option(q.choices[c])}</span>${locked&&c===0?'✓':locked&&c===r.choice?'✕':''}`,'dr-choice'+(locked&&c===0?' dr-right':locked&&c===r.choice?' dr-bad':''),locked?'disabled':'')).join('')}
      ${locked?feedback(r):''}<div class="dr-between dr-total">${btn('exit','结束本组')}${locked?btn('next',s.i+1===s.list.length?'查看结果':'下一题 →','dr-primary'):''}</div></div>`;
  }
  function paint(scroll){
    clearInterval(timer);
    checkTime();
    save();
    const el=root();
    if(el){
      el.innerHTML=content();
      filter();
      if(scroll)el.querySelector('.dr-tabs').scrollIntoView({block:'start'});
    }
    if(session?.exam&&!session.finished)timer=setInterval(()=>{
      if(checkTime()){paint(false);return;}
      const target=root()?.querySelector('[data-time]');
      if(target)target.textContent=clock();
    },400);
  }
  function flip(list,id){
    const n=list.indexOf(id);
    if(n>=0)list.splice(n,1);else list.push(id);
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('#driving-hub [data-drive]');
    if(!el)return;
    const [a,v]=el.dataset.drive.split(':'),i=+v;
    let scroll=false;
    switch(a){
      case 'tab': state.tab=i;search='';category='全部';scroll=true;break;
      case 'path': state.foreign=!!i;state.step=0;break;
      case 'unit': state.unit=i;state.tab=1;scroll=true;break;
      case 'done': flip(state.done,i);break;
      case 'cat': category=v;break;
      case 'speak': listen(i);return;
      case 'lang': state.ru=!state.ru;break;
      case 'start': start(v);scroll=true;break;
      case 'answer': answer(i);scroll=session.exam;break;
      case 'next':
        if(++session.i===session.list.length)finish('本组完成',true);
        scroll=true;break;
      case 'exit': session=null;scroll=true;break;
      default:return;
    }
    paint(scroll);
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(!el.closest?.('#driving-hub'))return;
    if(el.hasAttribute('data-dr-search')){search=el.value;filter();}
    if(el.hasAttribute('data-cost')){
      let amount=Number(el.value);
      if(!Number.isFinite(amount)||amount<0){el.value='';amount=0;}
      state.costs[+el.dataset.cost]=amount;
      root().querySelector('[data-total]').textContent=sum();save();
    }
    if(el.hasAttribute('data-checklist')){
      if(state.checks.includes(el.dataset.checklist)!==el.checked)flip(state.checks,el.dataset.checklist);
      root().querySelector('[data-counter]').textContent=state.checks.length+' / '+checklist.length;save();
    }
  });
  document.addEventListener('toggle',e=>{
    const el=e.target;
    if(el.open&&el.matches?.('#driving-hub details[data-step]')&&el.isConnected){
      state.step=+el.dataset.step;save();
    }
  },true);
  return {render};
})();
