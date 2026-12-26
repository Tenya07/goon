const StudyRank = (()=>{
  // Each prompt uses an example invented for practice. Indexed by the same course and week as the notebook.
  const practiceCards = {
   'y1-cs50p':[
   ['strings','函数与变量','下面的代码会显示什么？','name = "  luna  "\nprint(name.strip().title())',['luna','Luna','  Luna  '],1,'strip() 先去掉两侧空格，title() 再把单词首字母变成大写。'],
   ['if','条件判断','哪个分支会先命中？','score = 90\nif score >= 80:\n    print("A")\nelif score >= 90:\n    print("S")',['A','S','A 和 S'],0,'if 已命中，Python 会跳过后面的 elif。'],
   ['dict','字典取值','只想拿到第二个名字，方括号里怎么写？','team = {"names": ["Kai", "Mia"]}\nprint(team["names"][___])',['0','2','1'],2,'先用字符串键拿到列表。列表下标从 0 开始，第二个元素的下标是 1。'],
   ['except','异常处理','输入的是字母，哪种异常会被捕获？','try:\n    int("abc")\nexcept ___:\n    print("再试一次")',['ValueError','KeyError','IndexError'],0,'int 接受字符串参数，但这个字符串的内容无法转成整数。'],
   ['cli','命令行参数','这条命令里，哪个参数是字体名？','python figlet.py -f slant',['sys.argv[0]','sys.argv[1]','sys.argv[2]'],2,'下标 0 是脚本名，1 是 -f，2 才是 slant。'],
   ['tests','单元测试','哪一行能在返回值错误时让测试失败？','def test_total():\n    ___',['print(total(2, 3))','assert total(2, 3) == 5','total(2, 3) == 5'],1,'assert 会检查条件。单独写比较表达式或 print 并不会让测试失败。'],
   ['csv','文件读写','想把新记录写在末尾，又保留原来的记录，应该用哪个模式？','with open("practice.csv", "___") as f:\n    f.write("SQL,20\\n")',['w','a','r'],1,'a 表示追加。w 会清空原内容，r 只读。'],
   ['re','正则表达式','要求整个字符串正好是三位数字，应该用哪个函数？','pattern = r"\\d{3}"\n# "123" ✓   "1234" ✗   "abc123" ✗',['re.search','re.match','re.fullmatch'],2,'fullmatch 要求完整匹配。match 只检查开头，search 可以从任意位置开始。'],
   ['oop','面向对象','下面哪个表达式会得到 7？','class Rank:\n    def __init__(self, level):\n        self.level = level\n\nme = Rank(7)',['me.level','Rank.level','me.level()'],0,'self.level 是实例属性。me 是这个实例，level 是数字。'],
   ['set','集合','下面会输出几？','tags = {"SQL", "Python", "SQL"}\nprint(len(tags))',['1','2','3'],1,'集合会去重，只有两个不同的标签。']
   ],
   'y1-cs50sql':[
   ['sort','查询','找出身高最高的 10 位日本出生球员，空白处填什么？','SELECT first_name, height FROM players\nWHERE birth_country = \'Japan\'\nORDER BY height ___ LIMIT 10;',['ASC','DESC','DISTINCT'],1,'DESC 从高到低排序，LIMIT 10 再取前十行。'],
   ['join','关联表','想保留所有球员，包括还没有工资记录的，应该用哪种连接？','SELECT p.id, s.salary\nFROM players AS p\n___ salaries AS s ON s.player_id = p.id;',['INNER JOIN','CROSS JOIN','LEFT JOIN'],2,'LEFT JOIN 会保留左表的每一行，右表没有匹配时对应的列为 NULL。'],
   ['schema','设计','哪个约束可以防止两个用户使用同一个昵称？','CREATE TABLE players (\n    id INTEGER PRIMARY KEY,\n    nickname TEXT NOT NULL ___\n);',['UNIQUE','DEFAULT 0','NOT NULL'],0,'UNIQUE 限制重复值，NOT NULL 只禁止空值。'],
   ['write','写入','下面这条语句会影响哪些行？','UPDATE practice SET minutes = 20;',['只有第一行','所有行','只有空值行'],1,'没有 WHERE 条件，所有行都会被更新。'],
   ['view','视图','要保存可重复查询的视图，缺哪个词？','CREATE ___ top_scores AS\nSELECT * FROM scores WHERE points > 90;',['VIEW','INDEX','TRIGGER'],0,'普通视图保存查询定义，查询视图时会根据底层表取数据。'],
   ['index','优化','想在 SQLite 中看查询是否走了索引，使用什么？','___ SELECT * FROM players WHERE id = 7;',['SELECT COUNT(*)','CREATE INDEX','EXPLAIN QUERY PLAN'],2,'EXPLAIN QUERY PLAN 会列出 SQLite 计划采用的访问方式。'],
   ['scale','扩展','把不同球员的记录分配到不同服务器上，这叫做什么？','A–M → server 1\nN–Z → server 2',['Replication','Sharding','Sorting'],1,'分片把不同的数据子集分开保存。复制会在多个节点维护相同数据的副本。']
   ],
   'y1-cs50t':[
   ['bits','硬件','一个字节有多少位？','1 byte = ? bits',['4','8','16'],1,'1 byte 等于 8 bits。'],
   ['dns','互联网','输入网址后，通常负责把域名解析到 IP 地址的是谁？','example.org → IP',['DNS','HTML','CPU'],0,'DNS 用于查询域名对应的地址等记录。'],
   ['pixels','多媒体','屏幕上一个 RGB 像素的三个通道代表什么？','RGB (0, 255, 0)',['红黄蓝','青品黄','红绿蓝'],2,'RGB 是红、绿、蓝。这个例子只点亮绿色。'],
   ['auth','安全','除了密码，还要求输入验证器上的动态码，叫什么？','密码 + 验证器',['双重验证','文件压缩','缓存'],0,'这个例子把你知道的密码和你拥有的验证器结合起来。'],
   ['html','网页开发','下面哪种语言负责给标题改颜色？','h1 { color: teal; }',['HTML','CSS','SQL'],1,'CSS 控制网页样式，HTML 描述内容结构。'],
   ['alg','编程','把一本按姓氏排序的通讯录每次对半排除，属于什么方法？','128 → 64 → 32 → 16 → …',['顺序查找','冒泡排序','二分查找'],2,'在有序数据中，每次比较中间项后，就能排除一半的查找范围。']
   ]
  };
  const courses = {'y1-cs50p':'CS50P', 'y1-cs50sql':'CS50 SQL', 'y1-cs50t':'CS50T'};
  const ranks = [
    ['青铜',0,'#eea579'],['白银',60,'#c2d9f4'],['黄金',150,'#ffca68'],['铂金',280,'#77edd6'],
    ['钻石',440,'#80c8ff'],['大师',650,'#b19bff'],['宗师',880,'#ff90a1'],['传奇',1100,'#ffdc86']
  ];
  const pts={seen:10,done:30,clear:20};
  let active=null, answer=null, owner=null, noticeTimer;
  const cards=Object.entries(practiceCards).flatMap(([course,rows])=>rows.map(([id,name,question,code,options,right,why],i)=>({
    course,i,key:course+':'+i,id:'review-'+id,name,question,code,options,right,why,
    label:`${courses[course]} · ${course==='y1-cs50t'?`第 ${i+1} 讲`:`第 ${i} 周`}`
  })));
  // XP is always derived from unique milestones. Never add to a stored counter.
  function stats(){
    const lessons=cards.map(c=>{
      const done=!!sylDone(c.course)[c.i], seen=done||!!sylWatch(c.course)[c.i];
      return {...c,seen,done,clear:mem.studyRank?.[c.id]?.passed===true};
    });
    const count=(type,course)=>lessons.filter(c=>c[type]&&(!course||c.course===course)).length;
    const seen=count('seen'), done=count('done'), clear=count('clear');
    const xp=seen*pts.seen+done*pts.done+clear*pts.clear;
    const tier=ranks.filter(r=>xp>=r[1]).length-1;
    const [name,base,color]=ranks[tier], next=ranks[tier+1];
    const medals=[
      ['start','初次启程','看完讲座',seen,1,'M5 20V4M6 5c5-5 8 4 14-1v10c-6 5-9-4-14 1'],
      ['first','独立通关','完成作业',done,1,'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18'],
      ['recall','记忆猎手','答对不同复习题',clear,3,'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 1v3h3'],
      ['web','数字领航员','看完 CS50T',count('seen','y1-cs50t'),6,'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M2.5 12h19M12 2.5q-9 9.5 0 19 9-9.5 0-19Z'],
      ['python','驯蛇师','完成 Python 作业',count('done','y1-cs50p'),5,'M5 6h11a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h9M3 6l3-3 4 3-4 3Z'],
      ['sql','数据侦探','完成 SQL 作业',count('done','y1-cs50sql'),3,'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0'],
      ['mix','跨界玩家','三门课各答对一道',Object.keys(courses).filter(id=>count('clear',id)).length,3,'M12 3l10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5'],
      ['ace','全知之眼','通过全部复习题',clear,cards.length,'M1 12q11-16 22 0-11 16-22 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0']
    ].map(([id,title,task,n,goal,path])=>({id,title,task,n,goal,path,earned:n>=goal}));
    const unlocked=medals.filter(m=>m.earned);
    const equipped=unlocked.find(m=>m.id===mem.studyRank?.profile?.badge)||unlocked[unlocked.length-1];
    return {lessons,seen,done,clear,xp,tier,name,base,color,next,medals,unlocked,equipped};
  }
  function toast(title,subtitle=''){
    let el=document.getElementById('sr-notice');
    if(!el){
      el=document.createElement('div');el.id='sr-notice';el.setAttribute('role','status');
      document.body.appendChild(el);
    }
    el.innerHTML=`<b>${esc(title)}</b>${subtitle?`<span>${esc(subtitle)}</span>`:''}`;
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.remove(),3800);
  }
  function reward(before,label){
    const after=stats(),gain=after.xp-before.xp;
    if(gain<=0)return;
    const newTitles=after.unlocked.filter(m=>!before.unlocked.some(old=>old.id===m.id));
    const extra=newTitles.map(m=>m.title).join('、');
    toast(`${after.tier>before.tier?'晋级 '+after.name:label}　+${gain} XP`,extra?'解锁称号 · '+extra:
      after.next?`距${after.next[0]}还差 ${after.next[1]-after.xp} XP`:'已达到传奇');
  }
  function tab(){
    const s=stats();
    return `排位 <span class="sr-mini" style="--sr-gem:${s.color}">${s.name}</span>`;
  }
  function crest(s){
    // The three crown points and wing facets build up as a learner ranks up.
    const wings=Array.from({length:2+Math.floor(s.tier/2)},(_,i)=>`<path d="M${55+i*3} ${77+i*9}L${6+i*9} ${52+i*14}l11 20 42 24Z" fill="url(#sr-steel)" stroke="#061326" stroke-width="2"/>`).join('');
    return `<svg class="sr-crest" viewBox="0 0 220 188" aria-hidden="true">
      <defs>
        <linearGradient id="sr-steel" x1="0" x2=".45" y1=".2" y2="1">
          <stop stop-color="#fff"/><stop offset=".27" stop-color="currentColor"/><stop offset=".52" stop-color="#45657a"/><stop offset=".57" stop-color="currentColor"/><stop offset="1" stop-color="#253750"/>
        </linearGradient>
        <linearGradient id="sr-light" x2=".42" y2="1"><stop stop-color="#fffcf4"/><stop offset=".55" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".4"/></linearGradient>
      </defs>
      <g transform="translate(110,94)" fill="none" stroke="currentColor" stroke-opacity=".38">
        <circle r="81" stroke-dasharray="1 6"/><circle r="73" stroke-width=".6"/><path d="M-68 -43Q0 -102 68 -43M-55 59Q0 105 55 59" stroke-width="2"/>
      </g>
      <g>${wings}</g><g transform="translate(220 0) scale(-1 1)">${wings}</g>
      <path d="M110 21L171 67 160 119 110 168 60 119 49 67Z" fill="url(#sr-steel)" stroke="#0c1829" stroke-width="3"/>
      <path d="M110 32L159 71 149 114 110 151 71 114 61 71Z" fill="#0a1a2d" stroke="currentColor" stroke-width="2"/>
      <path d="M110 44L147 78 133 113 110 137 87 113 73 78Z" fill="url(#sr-light)"/>
      <path d="M110 44L110 137 87 113 73 78Z" fill="#08122b" opacity=".37"/>
      <path d="M73 78L110 94 147 78 110 137Z" fill="#061b33" opacity=".38"/>
      <path d="M110 55L119 81 138 88 119 95 110 120 101 95 82 88 101 81Z" fill="#fffceb"/>
      <path d="M110 72l5 16-5 15-5-15Z" fill="currentColor"/>
      ${s.tier>=3?'<path d="M84 24l-6-17 20 10 12-16 12 16 20-10-6 17-26-9Z" fill="url(#sr-light)"/>':''}
    </svg>`;
  }
  function hero(s){
    const part=s.next?Math.round(100*(s.xp-s.base)/(s.next[1]-s.base)):100;
    return `<section class="sr-hero" style="--sr-gem:${s.color}" aria-label="当前段位">
      <div class="sr-portrait">${crest(s)}</div>
      <div class="sr-profile">
        <div class="sr-eyebrow">STUDY RANK　/　${String(s.tier+1).padStart(2,'0')}</div>
        <div class="sr-headline"><h3>${s.name}</h3>${s.equipped?`<span class="sr-title">✦　${s.equipped.title}</span>`:''}</div>
        <div class="sr-tally"><b>${s.xp} XP</b><span>${s.next?'距'+s.next[0]+'还差 '+(s.next[1]-s.xp)+' XP':'已达到最高段位'}</span></div>
        <div class="sr-meter" role="progressbar" aria-label="段位进度" aria-valuenow="${part}" aria-valuemin="0" aria-valuemax="100"><i style="width:${part}%"></i></div>
      </div>
      <div class="sr-totals">${[[s.seen,'讲座已看'],[s.done,'作业完成'],[s.clear,'复习通过']].map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    </section>
    <details class="sr-rules"><summary>段位路线与计分规则</summary>
      <ol>${ranks.map(([rank,min,c],i)=>`<li class="${i<=s.tier?'sr-achieved':''}" style="--sr-gem:${c}"><b>${rank}</b>${min} XP</li>`).join('')}</ol>
      <p>CS50P、CS50 SQL 和 CS50T 共 ${cards.length} 讲。每讲看完 +${pts.seen} XP，完成作业再加 ${pts.done} XP，首次答对复习题 +${pts.clear} XP。直接勾选完成作业会同时记为已看。</p>
      <p>已有进度自动计入。纠正勾选会重新计算段位和徽章，重复勾选不多加分。答错、休息或中断学习都不扣分。作业进度按你的记录计算，与课程官方成绩无关。</p>
    </details>`;
  }
  function pick(lessons){
    return lessons.find(c=>c.seen&&!c.clear)||lessons.find(c=>!c.clear)||lessons[0];
  }
  function current(s){
    const who=sess?.email||'local';
    if(owner!==who){active=null;answer=null;owner=who;}
    return s.lessons.find(c=>c.key===active)||pick(s.lessons);
  }
  function quiz(s){
    const c=current(s);
    const feedback=answer?.key===c.key?answer:null;
    const correct=feedback?.choice===c.right;
    const jump=mem.courses[c.course]?`<button type="button" class="sr-link" data-nb-official="${c.key}">看本讲笔记 ↗</button>`:'';
    return `<section class="sr-card sr-quiz" aria-label="复习挑战">
      <div class="sr-bar"><h3>复习挑战</h3><span class="sr-xp">${c.clear?'✓ 已通过':'首次答对 +'+pts.clear+' XP'}</span></div>
      <select aria-label="选择复习题" id="nb-sr-pick">${Object.entries(courses).map(([id,course])=>`<optgroup label="${course}">${
        s.lessons.filter(t=>t.course===id).map(t=>`<option value="${t.key}" ${t.key===c.key?'selected':''}>${t.clear?'✓ ':''}${t.label} · ${t.name}</option>`).join('')
      }</optgroup>`).join('')}</select>
      <p class="sr-question">${esc(c.question)}</p>
      <pre><code>${esc(c.code)}</code></pre>
      <div class="sr-choices">${c.options.map((o,i)=>{
        const picked=feedback?.choice===i;
        return `<button class="sr-choice ${picked?(correct?'is-right':'is-wrong'):''}" data-sr-answer="${i}" data-sr-key="${c.key}" type="button" ${correct?'disabled':''}><span>${'ABC'[i]}</span><code>${esc(o)}</code>${picked?`<b>${correct?'✓':'×'}</b>`:''}</button>`;
      }).join('')}</div>
      <div class="sr-why ${feedback&&!correct?'is-wrong':''}" role="status">${feedback?`<b>${correct?(feedback.first?'答对了　+'+pts.clear+' XP':'答对了'):'再试一次'}</b>　${esc(c.why)}`:c.clear?'这题已经拿过经验，可以再练一次。':'答错可以重试，不扣分。'}</div>
      <div class="sr-bar">${jump}<button type="button" class="sr-next" data-sr-next>${correct?'下一题':'换一题'}　→</button></div>
    </section>`;
  }
  function cabinet(s){
    return `<section class="sr-card sr-collection" aria-label="徽章与称号">
      <div class="sr-bar"><h3>徽章与称号</h3><span>${s.unlocked.length} / ${s.medals.length}</span></div>
      <div class="sr-medals">${s.medals.map(m=>{
        const on=m.id===s.equipped?.id;
        return `<button type="button" class="sr-medal ${m.earned?'earned':''}" data-sr-title="${m.id}" aria-pressed="${on}" ${!m.earned||on?'disabled':''}>
          <svg viewBox="0 0 40 44" aria-hidden="true"><path class="sr-shield" d="M20 1L38 9V26L20 43 2 26V9Z"/>
          <path transform="translate(8 9)" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" d="${m.path}"/></svg>
          <span><b>${m.title}</b><small>${m.task} · ${Math.min(m.n,m.goal)}/${m.goal}</small></span>
          <em>${on?'佩戴中':m.earned?'佩戴':'待解锁'}</em>
        </button>`;
      }).join('')}</div>
      <p class="sr-help">解锁徽章后，点它就能佩戴对应称号。</p>
    </section>`;
  }
  function panel(){
    const s=stats();
    return `<div class="sr">${hero(s)}<div class="sr-columns">${quiz(s)}${cabinet(s)}</div></div>`;
  }
  function handleClick(e){
    const button=e.target.closest('[data-sr-next],[data-sr-answer],[data-sr-title]');
    if(!button||button.disabled)return false;
    const d=button.dataset,s=stats(),c=current(s);
    if(d.srTitle){
      const m=s.unlocked.find(t=>t.id===d.srTitle);
      if(m&&m.id!==s.equipped?.id){
        store.set('studyRank','profile',{badge:m.id});
        toast('已佩戴 · '+m.title);
      }
    }else if('srNext'in d){
      const start=s.lessons.findIndex(t=>t.key===c.key);
      const others=s.lessons.slice(start+1).concat(s.lessons.slice(0,start));
      active=pick(others).key;answer=null;render();
      document.querySelector('.sr-quiz')?.scrollIntoView({block:'nearest'});
    }else if(d.srKey===c.key){
      const choice=Number(d.srAnswer);
      if(!Number.isInteger(choice)||choice<0||choice>=c.options.length)return true;
      active=c.key;
      const first=choice===c.right&&!c.clear;
      answer={key:c.key,choice,first};
      if(first){
        store.set('studyRank',c.id,{passed:true});
        reward(s,'复习通过');
      }
      render();
    }
    return true;
  }
  document.addEventListener('change',e=>{
    if(e.target.id!=='nb-sr-pick'||!cards.some(c=>c.key===e.target.value))return;
    active=e.target.value;answer=null;render();
    document.getElementById('nb-sr-pick')?.focus({preventScroll:true});
  });
  function lessonButton(key){
    const c=cards.find(x=>x.key===key);
    if(!c)return '';
    const passed=mem.studyRank?.[c.id]?.passed===true;
    return `<button type="button" class="sr-start" data-sr-review="${c.key}">${passed?'✓ 再练本讲':'复习本讲 · +'+pts.clear+' XP'} →</button>`;
  }
  function start(key){
    if(!cards.some(c=>c.key===key))return;
    owner=sess?.email||'local';active=key;answer=null;
  }
  return {tab,panel,handleClick,lessonButton,start,reward,stats};
})();
