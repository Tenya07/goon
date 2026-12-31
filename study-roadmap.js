/* Read-only planning view; existing course checkboxes remain authoritative. */
const StudyRoadmap = (() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  // These are self-study resources. The existing course and syllabus records hold all progress.
  const x = 'https://cs50.harvard.edu/x/';
  const web = 'https://cs50.harvard.edu/web/';
  const lesson = (t, en, url, goal, learn, pset) => ({t, en, url, goal, learn, pset});
  const courses = {
    'y2-cs50x': {
      year:'第二年', area:'algo', title:'CS50x · 算法、内存与数据结构', url:x, unit:'讲',
      note:'选学第 1–5 周。用 C 理解数组、搜索、内存和链表。',
      sub:'选学 5 讲 · 从 C 语言到数据结构',
      how:['按第 1–5 周顺序学习。遇到陌生的 C 语法先写一个小例子，再做练习。','这里记录个人选学进度。申请课程证书时，请核对完整课程要求。'],
      weeks:[
        lesson('第 1 周 · C 语言','C',x+'weeks/1/','把一个熟悉的 Python 小程序改写成 C。',['编译与运行','变量类型、条件和循环','函数与返回值'],'写一个输入分数、输出等级的函数，检查分数刚好落在边界的情况。'),
        lesson('第 2 周 · 数组','Arrays',x+'weeks/2/','说明数组怎样保存一串成绩，为什么不能访问越界位置。',['数组与下标','字符串','命令行参数'],'用数组保存五局比赛的得分，输出平均分和最高分。'),
        lesson('第 3 周 · 算法','Algorithms',x+'weeks/3/','判断什么时候值得先排序再搜索。',['线性查找与二分查找','排序与递归','时间复杂度'],'用同一份有序名单比较两种查找方式，记录找到目标和找不到时的比较次数。'),
        lesson('第 4 周 · 内存','Memory',x+'weeks/4/','解释变量的值和地址有什么区别。',['指针与地址','字符串复制','内存分配与释放'],'画出两个指针与字符串的关系，复制字符串并验证修改副本不会改变原文。'),
        lesson('第 5 周 · 数据结构','Data Structures',x+'weeks/5/','根据查找、插入和删除需求选择容器。',['栈与队列','链表与树','哈希表'],'用队列模拟排练候场，说明为什么要先到先出。')
      ]
    },
    'y3-cs50web': {
      year:'第三年', area:'webapp', title:'CS50 Web · 用 Python 和 JavaScript 开发网站', url:web, unit:'节',
      note:'把 HTML、CSS、Git、Django、SQL 和 JavaScript 串成一个能用的网站。',
      sub:'9 讲 + 期末项目 · Python 与 JavaScript Web 开发',
      how:['先用已有的 HTML、CSS 和 JavaScript 练习查漏补缺。重点是把页面、服务器和数据库连起来。','每节都有自学练习。请按 <a href="https://cs50.harvard.edu/web/projects/" target="_blank" rel="noopener noreferrer">官方项目清单</a> 核对课程项目。'],
      weeks:[
        lesson('第 0 讲 · 网页与样式','HTML, CSS',web+'weeks/0/','做一张在手机上也能读的搜索页。',['HTML 表单','选择器与布局','响应式页面'],'用姓名输入框和搜索按钮做一个选手查询页。'),
        lesson('第 1 讲 · 版本管理','Git',web+'weeks/1/','把修改拆成可回看的记录。',['提交与差异','分支与合并','协作流程'],'在练习分支加一项筛选条件，查看差异后合并。'),
        lesson('第 2 讲 · Python 复习','Python',web+'weeks/2/','用函数和类组织页面需要的数据。',['列表和字典','类与方法','异常处理'],'把选手信息组织成对象，处理查无此人的情况。'),
        lesson('第 3 讲 · Django','Django',web+'weeks/3/','跟踪从访问网址到显示页面的过程。',['路由与视图','模板','表单与会话'],'做出选手列表页和详情页，让两页互相跳转。'),
        lesson('第 4 讲 · 数据库与迁移','SQL, Models, and Migrations',web+'weeks/4/','把表之间的关系写成 Django 模型。',['关系与外键','模型查询','数据库迁移'],'建立战队与选手模型，为选手添加位置字段并保留旧记录。'),
        lesson('第 5 讲 · 浏览器交互','JavaScript',web+'weeks/5/','用脚本响应点击和输入。',['事件','DOM','异步请求与 JSON'],'输入关键词后刷新匹配结果，空结果要有提示。'),
        lesson('第 6 讲 · 用户界面','User Interfaces',web+'weeks/6/','让页面根据数据和用户操作更新。',['界面状态','组件','单页交互'],'在列表和详情之间切换，返回后保留筛选条件。'),
        lesson('第 7 讲 · 测试与持续集成','Testing, CI/CD',web+'weeks/7/','让测试在每次改动后自动运行。',['单元测试','网页测试','持续集成与交付'],'为查询功能写正常、空值和无匹配结果三组测试。'),
        lesson('第 8 讲 · 扩展与安全','Scalability and Security',web+'weeks/8/','为用户增长和数据保护做准备。',['缓存与负载','权限管理','数据保护'],'给列表添加分页，并验证不同用户只能编辑自己的记录。'),
        lesson('期末项目 · 独立网站','Capstone',web+'projects/final/capstone/','独立设计并完成一款 Web 应用。',['Django 模型','JavaScript 交互','移动端适配与说明文档'],'先核对官方项目要求，列出核心功能，完成后录制演示并写清运行方法。')
      ]
    },
    'y4-fullstack': {
      year:'第四年', area:'proj', title:'全栈实践 · TypeScript、React、FastAPI、Docker', unit:'项',
      note:'用同一个小项目练习前端、后端和部署。可选比赛记录或声乐练习日志。',
      sub:'4 项实践 · 完成一个能在另一台电脑上运行的作品',
      how:['从几条模拟记录开始，逐步做出新增、筛选、保存和统计功能。每一步都能独立验证。'],
      weeks:[
        lesson('01 · TypeScript','数据类型','https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html','先把一条记录包含的信息写清楚。',['对象类型与接口','可选字段','联合类型与类型收窄'],'定义记录类型，用几条模拟数据测试，确认类型检查能发现错误的字段。'),
        lesson('02 · React','前端界面','https://react.dev/learn','用可复用的组件搭建界面。',['组件与属性','状态与事件','表单与列表'],'用上一步的模拟记录做列表、新增表单和筛选器，检查手机端布局。'),
        lesson('03 · FastAPI','Python 后端','https://fastapi.tiangolo.com/tutorial/','用接口连接 React 和 SQL 数据库。',['GET 与 POST','请求校验','数据库读写与接口测试'],'完成新增和查询接口，接上前端，重启服务后确认刚才的记录还能查到。'),
        lesson('04 · Docker','打包与运行','https://docs.docker.com/get-started/','让项目离开开发环境也能运行。',['镜像与容器','Dockerfile','Compose 与数据卷'],'写好启动说明，用 Compose 启动前后端，验证重建容器后已保存的记录仍在。')
      ]
    }
  };
  const syllabi = Object.fromEntries(Object.entries(courses).map(([id,c])=>[id,{...c,name:c.title}]));
  const planned = Object.fromEntries(Object.entries(courses).map(([id,{title,url,note,area}])=>[id,{title,url:url||'',note,area,status:'want'}]));

  const directions = [
    {title:'数据分析', question:'一堆记录里，能看出什么？',
      before:'Python 函数、文件读写 + SQL 查询、分组、关联；补均值、中位数和图表读法。',
      task:'用自己记录或模拟的学习 / 游戏 CSV，清理缺失值、算每周时长、画一张图；解释图表能说明什么、不能说明什么。',
      deep:'Pandas、统计基础、数据可视化；数据分析不等于只会画图。',
      url:'https://pandas.pydata.org/docs/getting_started/intro_tutorials/',label:'Pandas 官方入门'},
    {title:'手机应用与移动网络', question:'学习本怎样在手机上更好用？',
      before:'HTML、CSS、JavaScript + HTTP、客户端与服务器；做原生 App 时再补对应平台工具。',
      task:'独立做一个手机尺寸的课程清单，能增加条目、保存到本机、重新打开还在；再追踪一次请求走过的网络。',
      deep:'想做 App 就深入平台开发；想懂连接原理就深入无线网络。两者相关，但不是同一门课。',
      url:'https://developer.mozilla.org/en-US/docs/Learn_web_development',label:'MDN Web 学习路径'},
    {title:'人工智能', question:'程序怎样搜索、预测或学习？',
      before:'熟练 Python、递归与基本数据结构；按主题补概率、向量和矩阵。CS50 AI 官方先修为 CS50x 或至少一年 Python 经验。',
      task:'实现一个小迷宫的路径搜索，对比不同方法访问的格子数；之后用模拟数据做简单预测，分开训练集与测试集。',
      deep:'CS50 AI 的搜索、知识表示、概率、学习等主题；调用聊天 API 是另一项应用技能。',
      url:'https://cs50.harvard.edu/ai/',label:'CS50 AI 官方课程'},
    {title:'密码学', question:'密码、哈希、加密分别解决什么？',
      before:'二进制、模运算、离散概率；先会读懂简单算法，再进入安全定义。',
      task:'用标准库比较文件哈希，观察改一个字后摘要如何变化；能解释哈希不是可解密的密文。',
      deep:'Dan Boneh 的 Cryptography I：对称加密、认证、公钥；练习算法与生产环境的安全实现分开。',
      url:'https://crypto.stanford.edu/~dabo/courses/OnlineCrypto/',label:'Stanford 密码学课程'},
    {title:'编译原理', question:'一行代码怎样被理解并执行？',
      before:'递归、树、栈 + 基础语法概念；读 Crafting Interpreters 的 Java 实现前先补 Java，C 实现前再补 C 与内存。',
      task:'做一个能计算带括号表达式的小计算器：分别说明分词、解析、求值，并处理非法输入。',
      deep:'Crafting Interpreters 从解释器入手；之后补类型检查、字节码、优化、代码生成，逐渐走向更完整的编译原理。',
      url:'https://craftinginterpreters.com/',label:'作者公开教材'},
    {title:'物联网 IoT', question:'现实里的设备怎样把数据送到程序？',
      before:'基础编程、网络请求、输入输出；接硬件时再补电路、电压与传感器基础。',
      task:'先用程序模拟温度传感器，把读数存进数据库并显示；确认喜欢这个过程后，再决定是否买硬件。',
      deep:'选择一个 Raspberry Pi / Pico 官方项目，真正采集数据、处理断线并展示；纯模拟只是体验，不代表硬件已经学会。',
      url:'https://projects.raspberrypi.org/en/projects',label:'Raspberry Pi 官方项目'}
  ];
  function progressLine(course) {
    if (!course || !course.total) return '还没有课程进度记录';
    return `讲次作业 ${Number(course.done)}/${Number(course.total)}` + (course.next ? ` · 下一步：${esc(course.next)}` : ' · 讲次作业已勾完，检查课程期末项目要求');
  }
  function yearPanel(id, progress) {
    const c = courses[id];
    const resources = c.url ? link(c.url, '官方课程 ↗') : '';
    return `<details class="study-route-step">
      <summary>${esc(c.year)} · ${esc(c.title)}<span class="study-route-count">${progress ? progress.done+'/'+progress.total+' 已完成' : esc(c.sub)}</span></summary>
      <div class="study-route-body">
        <p>${esc(c.note)}</p>
        <p class="study-route-sequence">${c.weeks.map(w=>link(w.url,w.t.replace(/^[^·]+ · /,''))).join(' <span>→</span> ')}</p>
        <p class="study-route-links">
          ${progress ? `<button class="btn ghost" data-plan-syllabus="${id}" aria-label="打开${esc(c.year)}课程大纲">打开课程大纲</button>` : ''}
          ${resources}
        </p>
      </div>
    </details>`;
  }
  function render(progress = {}) {
    return `<section class="study-route" aria-labelledby="study-route-title" id="study-route">
      <header class="study-route-head"><div><p class="study-route-kicker">计算机自学</p><h3 id="study-route-title">四年计划</h3></div><span class="study-route-budget">每周 ${esc(progress.hours ?? 6)} 小时</span></header>
      <p class="study-route-intro">按自己的进度往下学。展开每一年，点主题看官方材料，打开大纲记录练习和笔记。</p>
      <div class="study-route-now"><strong>Python 和 SQL 进度</strong><div class="study-route-progress"><p><b>CS50P</b> ${progressLine(progress.python)}</p><p><b>CS50 SQL</b> ${progressLine(progress.sql)}</p></div>
        <p>后续三门课先放在「想学」里，开课时再切到「在学」。</p></div>
      <details class="study-route-step" open><summary>第一年 · CS50P 和 CS50 SQL</summary><div class="study-route-body">
        <p>完成两门课的剩余讲次、作业和期末项目。用学习记录做一次综合练习，从 CSV 读取数据，检查后写入 SQLite，再按课程统计练习时间。</p>
        <p>试着独立处理一次错误输入，写个测试验证结果。课程项目要求以各自的官方说明为准。</p>
        <p class="study-route-links">${link('https://cs50.harvard.edu/python/','CS50P 官方大纲 ↗')} ${link('https://cs50.harvard.edu/sql/','CS50 SQL 官方大纲 ↗')}</p>
      </div></details>
      ${Object.keys(courses).map(id=>yearPanel(id,progress[id])).join('')}
      <details class="study-route-step"><summary>选修 · 六个探索方向</summary><div class="study-route-body">
        <p>每次挑一个感兴趣的小项目，先用 6–12 小时体验。做完后记下哪里有趣、哪里卡住，再决定要不要继续。</p>
        <p class="study-route-links">${link('https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/','补充基础 · 离散数学')} ${link('https://developer.mozilla.org/en-US/docs/Learn_web_development','MDN 网页开发教材')}</p>
        <div class="study-route-directions">${directions.map((d,i)=>`<details><summary>${i+1}. ${esc(d.title)}<span>${esc(d.question)}</span></summary><div><p><b>开始前：</b>${esc(d.before)}</p><p><b>先做一件事：</b>${esc(d.task)}</p><p><b>喜欢再深入：</b>${esc(d.deep)}</p>${link(d.url,d.label)}</div></details>`).join('')}</div>
      </div></details>
      <footer class="study-route-foot">这是个人自学计划，按学习本的年级分区整理，不兑换大学学分。${link('https://ucc-ie-public.courseleaf.com/programmes/bscs/bscs.pdf','查看 UCC 原课程方案 ↗')}</footer>
    </section>`;
  }
  return {render, syllabi, planned};
})();
