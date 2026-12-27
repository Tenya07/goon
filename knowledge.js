/* Reviewed course relationships. Visibility is gated by the user's lecture progress.
   Notes are never treated as an exhaustive syllabus or as proof of mastery. */
const NotebookKnowledge = (() => {
  const nodes = [], edges = [];
  const T = 'y1-cs50t', P = 'y1-cs50p', Q = 'y1-cs50sql';
  const ref = (course, index, anchor = '') => ({course, index,
    url: course === T ? `https://cs50.harvard.edu/technology/notes/${index + 1}/${anchor}` : `https://cs50.harvard.edu/${course===Q?'sql':'python'}/notes/${index}/${anchor}`});
  function n(id, title, group, course, index, description, aliases = [], anchor = '') {
    nodes.push({id, title, group, description, aliases:[title, ...aliases], refs:[ref(course,index,anchor)]});
  }
  function e(from, to, label, explanation, course, index, anchor = '') {
    edges.push({id:`${from}--${to}`, from, to, label, explanation, refs:[ref(course,index,anchor)]});
  }
  n('binary','二进制','hardware',T,0,'用 0 和 1 表示数据。位的位置对应 2 的幂。',['binary','二进制'],'#binary');
  n('encoding','文字编码','hardware',T,0,'ASCII 等约定文字与数字的对应关系；文字最终以位保存。',['ASCII','编码']);
  n('cpu','CPU','hardware',T,0,'执行指令的处理器。主频和核心数只是影响性能的部分因素。',['处理器']);
  n('ram','内存 RAM','hardware',T,0,'暂存程序正在使用的数据；普通 RAM 断电后不保留内容。',['RAM','内存']);
  n('storage','硬盘与 SSD','hardware',T,0,'长期保存程序和文件，区别于运行时使用的内存。',['SSD','硬盘','HDD']);
  n('os','操作系统','hardware',T,0,'管理硬件资源，给应用提供运行环境。',['操作系统','operating system']);
  n('ip','IP 地址','network',T,1,'网络接口的地址，用于在 IP 网络中寻址。内网地址不等于可以从公网直接访问。',['IP','IP地址'],'#ip');
  n('domain','域名','network',T,1,'便于人记忆的名称，例如 example.com；它不是 URL 的全部。',['域名','domain'],'#dns');
  n('dns','DNS','network',T,1,'查询域名对应的记录，例如 IP 地址。缓存可让某次访问不必重新发起 DNS 查询。',['DNS'],'#dns');
  n('packet','数据包','network',T,1,'网络传递数据时使用的单位；一个资源可能需要多个包传输。',['packet','数据包'],'#packets');
  n('router','路由器','network',T,1,'根据目的 IP 等路由信息，把包转发到下一跳。',['router','路由器']);
  n('tcp','TCP','network',T,1,'提供可靠、有序的字节流；不等同于 HTTP，也不是所有网络应用都使用它。',['TCP'],'#tcpip');
  n('udp','UDP','network',T,1,'提供数据报传输，本身不保证送达或顺序；应用可以自行增加所需机制。',['UDP'],'#udp');
  n('dhcp','DHCP','network',T,1,'向设备提供 IP 地址等网络配置；与 DNS 查询域名的职责不同。',['DHCP'],'#ip');
  n('port','端口','network',T,1,'TCP、UDP 等传输协议用端口区分通信端点。IP 与端口的职责不同。',['port','端口']);
  n('http','HTTP','web',T,4,'浏览器和服务器交换请求与响应的应用层协议。',['HTTP','请求','响应'],'#http');
  nodes.find(x=>x.id==='http').refs.push(ref(T,1));
  n('https','HTTPS','security',T,3,'受 TLS 保护的 HTTP。保护传输，并不保证网站内容或运营者可信。',['HTTPS'],'#encryption');
  n('browser','浏览器','web',T,4,'请求资源，并解释 HTML、CSS 等来显示页面。',['浏览器','browser'],'#web-browser');
  n('server','Web 服务器','web',T,4,'接收请求并返回响应；服务器程序运行在有处理器、内存和存储的计算机上。',['服务器','server'],'#web-server');
  n('url','URL','web',T,4,'资源地址，可包含协议、主机、端口、路径和查询参数。主机可以是域名，也可以是 IP。',['URL','网址'],'#web-browser');
  n('html','HTML','web',T,4,'描述页面结构的标记语言；不是负责传输的协议。',['HTML','html'],'#html');
  n('tags','HTML 标签','web',T,4,'例如 head、body、p、table。用元素表达文档的结构与内容。',['<head>','<body>','<p>','<table>','<tr>','<td>','<ul>','<ol>','<li>'],'#html');
  n('link','链接 a / href','web',T,4,'a 元素定义超链接，href 给出目标地址；可以使用相对或绝对 URL。',['href','<a ','<a>'],'#links');
  n('form','表单 form','web',T,4,'收集输入，并按 action 和 method 向目标提交。',['<form','action=','method='],'#forms');
  n('get','GET','web',T,4,'HTTP 请求方法之一。HTML GET 表单会把成功控件的数据编码到 URL 的查询部分。',['method="get"','method=\'get\'','GET'],'#forms');
  n('css','CSS','web',T,4,'样式表语言，描述文档如何呈现。外部样式表可以通过 link 元素引用。',['CSS','style.css','stylesheet'],'#css');
  n('javascript','JavaScript','web',T,4,'编程语言，可以在浏览器里为网页添加交互；不是 Java。',['JavaScript'],'#javascript');
  n('headers','HTTP 响应头','web',T,4,'响应中的元信息，如状态和内容类型；与 HTML 正文不同。',['响应头','curl -I'],'#http');
  n('curl','curl','web',T,4,'命令行 HTTP 等协议客户端。curl -I 通常发送 HEAD 请求来获取响应头。',['curl'],'#http');
  n('pixels','像素与 RGB','media',T,2,'图像由像素构成；RGB 用红、绿、蓝分量表示颜色。',['像素','RGB','pixel'],'#rgb');
  n('image','图像文件','media',T,2,'JPEG、PNG、GIF 等格式用不同方式组织图像数据。',['JPEG','PNG','GIF'],'#graphics');
  n('compression','压缩','media',T,2,'用更少的位表示数据。有损压缩丢弃部分信息，无损压缩可恢复原始数据。',['压缩','有损','无损']);
  n('audio','数字音频','media',T,2,'把声音转为数字数据；采样率和位深描述采样的不同方面。',['声音','音频','采样率','位深'],'#audio');
  n('mp3','MP3','media',T,2,'通常采用有损音频压缩，以较小文件体积交换部分音频信息。',['MP3'],'#audio');
  n('wav','WAV','media',T,2,'音频容器格式，常见内容是未压缩 PCM；不能把所有 WAV 都等同于未压缩数据。',['WAV'],'#audio');
  n('midi','MIDI','media',T,2,'记录演奏事件等音乐指令，不是麦克风录下的声音波形。',['MIDI'],'#audio');
  n('video','视频','media',T,2,'由连续画面构成，通常还包含声音；帧率与分辨率影响体验和数据量。',['视频','帧率']);
  n('encryption','加密','security',T,3,'利用密钥把明文变成密文，保护数据机密性；不等于身份验证。',['加密','encryption'],'#encryption');
  n('cookie','Cookie','security',T,3,'浏览器保存并按规则随请求发送的小段数据，可用于维持登录状态。',['cookie','Cookie'],'#cookies');
  n('password','密码','security',T,3,'用于身份验证的秘密；长度、不可预测性和避免重复使用很重要。',['密码','password']);
  n('twofactor','双因素验证','security',T,3,'组合不同类型的验证因素；两个密码并不自动构成双因素。',['2FA','双因素','两步验证'],'#two-factor-authentication');
  n('manager','密码管理器','security',T,3,'帮助生成和保管不同账号的独立密码，仍需要妥善保护主密码等解锁方式。',['密码管理器'],'#password-managers');
  n('vpn','VPN','security',T,3,'在设备与 VPN 对端之间建立隧道；不意味着从对端到所有网站的连接也被它端到端保护。',['VPN'],'#vpn');
  n('firewall','防火墙','security',T,3,'按网络规则允许或阻止流量；不等于加密，也不保证绝对安全。',['防火墙','firewall'],'#firewall');
  n('variable','变量','python',P,0,'把名称绑定到值，便于在程序中再次使用。',['变量','variable']);
  n('function','函数','python',P,0,'可调用的代码单元，能够接收参数，也可能返回值。',['函数','function','def ']);
  n('string','字符串 str','python',P,0,'用成对的单引号或双引号包住文本。input() 读到的也是字符串。',['str','字符串','input(','""',"''",'引号']);
  n('number','数值 int / float','python',P,0,'数字直接写，不加引号。3 是整数 int，2.5 是浮点数 float。',['int(','float(','整数','浮点','小数']);
  n('return','return','python',P,0,'结束当前函数调用，并把值交给调用者；不同于 print 在屏幕上输出。',['return']);
  n('condition','条件判断','python',P,1,'根据条件选择执行分支，例如 if、elif、else。',['if ','elif','else','条件']);
  n('boolean','布尔值 bool','python',P,1,'直接写 True 或 False，首字母大写，不加引号。比较两个数也能得到布尔值。',['bool','True','False','布尔','真假']);
  n('loop','循环','python',P,2,'重复执行代码，例如 for、while；循环内部也可以调用函数。',['for ','while','循环']);
  n('list','列表 list','python',P,2,'用中括号 [] 把元素放在一起，用逗号隔开。空列表写成 []。',['list','列表','[]','中括号','方括号','索引']);
  n('dict','字典 dict','python',P,2,'用大括号 {} 创建字典。键和值之间用冒号，多对之间用逗号。空字典写成 {}。',['dict','字典','{}','大括号','花括号','键值对']);

  // Literal previews belong to the existing concepts, so they follow lecture visibility.
  const typeExamples = {
    string: {
      literal:'"奔跑"', usage:'用 [0] 取第一个字，用 + 拼接文本。',
      code:`song = "奔跑"
print(song[0])
print(song + "！")`,
      output:'奔\n奔跑！',
      quiz:'print("12" + "3")', answer:'123', why:'两边都加了引号，+ 会把两段文字拼起来。'
    },
    number: {
      literal:'3 或 2.5', usage:'输入是文本时，先用 int() 或 float() 转成数字再算。',
      code:`count = int("3")
price = float("2.5")
print(count * price)`,
      output:'7.5',
      quiz:'print(int("12") + 3)', answer:'15', why:'int("12") 得到整数 12，这次 + 做加法。'
    },
    boolean: {
      literal:'True 或 False', usage:'用 if 判断条件。条件为真时，才执行缩进的代码。',
      code:`score = 85
passed = score >= 60
print(passed)
if passed:
    print("通过")`,
      output:'True\n通过',
      quiz:'print("False" == False)', answer:'False', why:'左边加了引号，是字符串。右边是布尔值。用 == 比较是否相等。'
    },
    list: {
      literal:'["奔跑", "晴天"]', usage:'按位置取值，第一项用 [0]，最后一项用 [-1]。用 append() 在末尾加一项。',
      code:`songs = ["奔跑", "晴天"]
print(songs[0])
songs.append("稻香")
print(songs[-1])`,
      output:'奔跑\n稻香',
      quiz:'songs = ["奔跑", "晴天"]\nprint(songs[1])', answer:'晴天', why:'位置从 0 开始数，1 对应第二首歌。'
    },
    dict: {
      literal:'{"name": "Ana"}', usage:'取值时把键写在中括号 [] 里。给已有的键赋值会更新它，给新键赋值会新增一项。',
      code:`singer = {"name": "Ana"}
print(singer["name"])
singer["part"] = "Alto"
print(singer["part"])`,
      output:'Ana\nAlto',
      quiz:'group = [{"name": "Ana"}]\nprint(group[0]["name"])', answer:'Ana', why:'先用 [0] 取出列表里的第一个字典，再用 ["name"] 取出名字。'
    }
  };
  for (const node of nodes) if (typeExamples[node.id]) node.example = typeExamples[node.id];
  n('exception','异常','python',P,3,'程序运行中报告异常情况的机制，如 ValueError。',['Exception','ValueError','异常']);
  n('try','try / except','python',P,3,'捕获指定异常，以便处理失败或重新请求输入。',['try:','except']);
  n('library','库 library','python',P,4,'可复用代码的统称，可以由自己或他人编写。Python 有自带的标准库，也可安装第三方库；library 不是 Python 独有的概念。',['library','libraries','liblary','库'],'#libraries');
  n('module','模块与 import','python',P,4,'模块组织可复用的代码，import 是导入模块或其中名称的语句。库是较宽泛的称呼，模块与包是组织代码的方式，不是三个完全同级的东西。',['import ','模块'],'#libraries');
  n('random','random','python',P,4,'标准库模块，提供 choice、randint 等伪随机操作。',['random','randint','choice'],'#random');
  n('argv','sys.argv','python',P,4,'命令行参数列表。第 0 项通常是脚本名，其余项通常是文本参数。',['sys.argv','argv'],'#command-line-arguments');
  n('package','包与 pip','python',P,4,'第三方包可以用 pip 安装；安装和在代码中 import 是不同操作。',['pip','PyPI','package','cowsay'],'#packages');
  n('api','API','python',P,4,'软件之间约定的调用接口。课程以 HTTP API 为例，但 API 不限于网络接口。',['API'],'#apis');
  n('requests','requests','python',P,4,'Python 的第三方 HTTP 客户端包，可以发送请求并读取响应。',['requests'],'#apis');
  n('json','JSON','python',P,4,'交换数据的文本格式。解析后才变成 Python 的字典、列表等对象。',['JSON','json'],'#apis');
  n('unit-tests','单元测试 Unit Tests','python',P,5,'用代码检查某个函数在选定输入下是否表现符合预期。测试通过说明这些用例通过，不是证明程序永远没有错误。',['unit test','unit tests','单元测试'],'#unit-tests');
  n('assert','assert 断言','python',P,5,'在测试中表达预期，例如 assert square(2) == 4；断言不成立时抛出 AssertionError。',['assert','断言'],'#assert');
  n('assertion-error','AssertionError','python',P,5,'断言失败产生的异常。测试报告用它定位实际结果与预期不符的位置。',['AssertionError','断言失败'],'#assert');
  n('pytest','pytest','python',P,5,'第三方 Python 测试框架。先在所用环境执行 pip install pytest，再用 pytest test_calculator.py 等命令运行测试。',['pytest','pip install pytest'],'#pytest');
  n('test-cases','测试用例','python',P,5,'选择输入并给出预期：课堂用正数、负数、零和错误类型检查 square，也检查 hello 的默认参数和指定参数。',['测试用例','test case','corner cases'],'#pytest');
  n('test-functions','测试文件与 test_ 函数','python',P,5,'按课堂约定，在 test_calculator.py 中写 test_positive 等函数。拆成多个测试函数后，一个函数失败，其他测试函数仍可执行；同一函数中未捕获的失败断言会终止该函数。',['test_','test_calculator.py','test_positive'],'#pytest');
  n('pytest-raises','pytest.raises','python',P,5,'用 with pytest.raises(TypeError): 表达“这里应该抛出 TypeError”。没有抛出预期异常也会使测试失败。',['pytest.raises','异常测试'],'#pytest');
  n('main-guard','__name__ 与 main 入口','python',P,5,'用 if __name__ == "__main__": 控制入口调用：直接运行脚本时执行 main，测试导入函数时不会自动执行这个入口。',['__name__','__main__','main guard'],'#unit-tests');
  n('init-py','__init__.py 与测试目录','python',P,5,'课堂在测试目录加入空 __init__.py，把它作为常规 Python 包组织。它影响导入方式，不负责安装 pytest。',['__init__.py','测试目录'],'#organizing-tests-into-folders');
  nodes.find(x=>x.id==='init-py').refs.push({...ref(P,5),label:'pytest 官方文档 · 测试导入与包布局',url:'https://docs.pytest.org/en/stable/explanation/pythonpath.html'});
  for (const id of ['function','return','module','library','package','exception']) nodes.find(x=>x.id===id).refs.push(ref(P,5,id==='return'?'#testing-strings':id==='package'?'#organizing-tests-into-folders':'#unit-tests'));
  n('file-io','文件读写 File I/O','python',P,6,'程序可以从文件取数据，也可以把结果写进文件。写入并关闭文件后，下次运行还能重新读取，程序结束时变量里的值则不会自动保留。',['文件输入输出','读写文件'],'#file-io');
  n('file-open','open() 打开文件','python',P,6,'把路径和模式传给 open()，得到一个文件对象。后续的读取、写入和关闭操作都通过这个对象来做。',['open(','文件对象','文件路径'],'#open');
  n('file-modes','文件模式 r / w / a','python',P,6,'r 是默认的读取模式。w 打开时便清空已有文件，适合重新写入。a 把写入追加到末尾。w 和 a 都可以在路径允许时创建新文件。',['读模式','覆盖','写模式','追加模式'],'#open');
  n('file-with','with 管理文件','python',P,6,'用 with open(...) as file 打开文件。离开缩进块时，文件自动关闭，块内抛出异常时也会关闭。',['with open','文件自动关闭','上下文管理'],'#with');
  n('file-read','逐行读取与 readlines()','python',P,6,'for line in file 每次取一行，适合逐行处理。readlines() 一次返回剩余各行组成的列表。每行通常保留原来的换行符，最后一行可能没有。',['for line in','readlines','读取文件'],'#with');
  n('file-write','write() 写入文本','python',P,6,'write() 按给定字符串写入。要让每条记录各占一行，就在字符串末尾加上换行符 \\n。打开模式决定从头重写还是往末尾追加。',['file.write','写入文件','换行符','\\n'],'#with');
  n('text-rstrip','rstrip() 清理行尾','python',P,6,'默认移除末尾的空格、制表符和换行等空白，并返回新字符串。strip() 会同时清理两端。若只想去掉末尾的换行符，可以指定 rstrip("\\n")。',['rstrip','strip','尾部空白'],'#with');
  n('text-split','split() 拆分字符串','python',P,6,'按指定分隔符把字符串变成列表。例如 split(",") 会在每个逗号处拆开。CSV 字段可能用引号包住包含逗号的内容，这时应由 CSV 读取器解析。',['split','分隔符'],'#csv');
  n('list-append','append() 收集列表项','python',P,6,'append() 把一个对象放到列表末尾，修改原列表。逐行读取时可累积文本或字典，处理图像时也可按顺序累积帧。',['append','累积','收集'],'#with');
  n('sorted-key','sorted() 与 key 排序','python',P,6,'sorted() 读取可迭代对象，返回一个新的有序列表。key 接收一个函数，这个函数从每一项取出用于比较的值，例如从每条字典记录取出姓名。',['sorted','key=','排序键'],'#csv');
  n('lambda','lambda 匿名函数','python',P,6,'把一个表达式写成可调用的函数。用作 sorted() 的 key 时，可以直接写 lambda row: row["name"]，为每条记录取出姓名。先用 def 定义函数再传入也可以。',['lambda','匿名函数'],'#csv');
  n('csv-format','CSV 表格文本','python',P,6,'CSV 用行表示记录，用分隔符区分列。常见格式允许用引号包住包含分隔符的字段。第一行可以是列名。',['csv','逗号分隔值','表头'],'#csv');
  n('csv-module','csv 标准库模块','python',P,6,'import csv 后，可以用它按 CSV 的引号和分隔符规则读写记录。用 open() 打开的文本文件可以交给它。',['import csv','CSV模块'],'#csv');
  n('csv-reader','读取 CSV','python',P,6,'csv.reader 通常逐条返回字符串列表，按位置取列。csv.DictReader 默认把首行当列名，后续每条记录返回字典，可用列名取值。',['csv.reader','DictReader','读取表格'],'#csv');
  n('csv-writer','写入 CSV','python',P,6,'用 writerow() 写一条记录。writer 接收一组按顺序排列的值。DictWriter 接收按列名取值的字典，由 fieldnames 决定写出的列顺序。需要写表头时，可调用 writeheader()。',['csv.writer','DictWriter','writerow','fieldnames','writeheader'],'#csv');
  n('pillow','Pillow 处理图像文件','python',P,6,'Pillow 是第三方图像库。安装的包叫 Pillow，代码里用 from PIL import Image。Image.open() 读取图像文件，然后可以把图像对象保存为所需格式。',['PIL','Pillow','Image.open','图像读写'],'#binary-files-and-pil');
  n('animated-gif','把图像帧保存成 GIF','python',P,6,'按顺序收集图像，以第一帧调用 save()。save_all=True 与 append_images 一起保存后续帧，duration 以毫秒指定停留时间，loop=0 表示无限循环。',['GIF 动画','save_all','append_images','duration','loop=0'],'#binary-files-and-pil');
  e('binary','encoding','用于表示','字符先按编码约定对应数字，数字再以位表示。',T,0);
  e('os','cpu','管理资源','操作系统调度处理器资源供程序使用；这不是先后执行的流程线。',T,0);
  e('os','ram','管理资源','操作系统管理内存资源；程序运行时会使用内存。',T,0);
  e('os','storage','管理文件存储','操作系统通过文件系统等机制管理持久化存储。',T,0);
  e('domain','dns','查询名称','需要名称解析时，域名可以作为 DNS 查询的对象。已有缓存时不一定再发出网络查询。',T,1);
  e('dns','ip','可解析为','DNS 的 A / AAAA 记录给出 IP 地址；DNS 也有其他类型的记录。',T,1);
  e('router','packet','转发','路由器根据目的地址等信息把 IP 包送往下一跳，不负责解释 HTML。',T,1);
  e('packet','ip','携带寻址信息','IP 包头中包含源 IP、目的 IP 等信息。',T,1);
  e('tcp','port','使用端口','TCP 通信端点使用端口号，帮助区分连接；UDP 也有端口。',T,1);
  e('tcp','packet','借助 IP 包传输','TCP 数据通过 IP 网络传递；TCP 与 IP 的职责并不相同。',T,1);
  e('udp','port','也使用端口','UDP 和 TCP 都有端口，但它们是不同的传输协议。',T,1);
  e('dhcp','ip','可分配地址','DHCP 可分配 IP 地址并提供网关、DNS 服务器等配置；不是把网址翻译成 IP。',T,1);
  e('browser','url','访问资源地址','浏览器根据 URL 请求或打开资源；不是所有 URL 都要经过 DNS。',T,4);
  e('url','domain','主机可以是','URL 的主机部分可以是域名，也可以直接是 IP；因此这不是“必须依赖域名”。',T,4);
  e('browser','http','发送请求','浏览器通过 HTTP 请求资源，也接收 HTTP 响应。',T,4);
  e('http','server','请求 / 响应','客户端发请求，服务器返回响应；箭头表示协议交互对象，不代表只有单向通信。',T,4);
  e('http','tcp','课堂示例使用','课堂展示的 HTTP/1.1 使用 TCP 传输；不能推广为所有 HTTP 版本都必须使用 TCP。',T,4);
  e('server','cpu','运行所需硬件','服务器程序运行在计算机上，会使用 CPU 执行指令。',T,4);
  e('server','ram','运行所需内存','服务器运行时使用内存；服务器不是脱离硬件独立存在的网络名词。',T,4);
  e('server','html','可以返回','HTML 可以是响应正文；服务器也可以返回图片、JSON 等其他内容。',T,4);
  e('browser','html','解析文档','浏览器解释 HTML 的结构；不是把任意标签当作代码执行。',T,4);
  e('html','tags','使用元素组织','HTML 通过元素描述结构，标签是元素的语法表示。',T,4);
  e('html','css','可引用样式','HTML 可以通过 link、style 等方式使用 CSS。',T,4);
  e('html','javascript','可引入脚本','HTML 可以通过 script 引入 JavaScript，以实现交互。',T,4);
  e('html','link','包含链接元素','a 是 HTML 元素之一；链接并不是 HTTP 协议本身。',T,4);
  e('link','url','href 指定目标','href 保存链接目标，可以是绝对地址，也可以是相对地址。',T,4);
  e('html','form','包含表单元素','form 组织输入控件及其提交方式。',T,4);
  e('form','get','可选择此方法','method="get" 选择 GET；表单也可以使用 POST，不能画成“表单只能 GET”。',T,4);
  e('get','http','属于请求方法','GET 是 HTTP 方法之一，用于请求资源表示。',T,4);
  e('http','headers','响应包含','HTTP 响应包含状态和头字段，并可能有正文。响应头不是 HTML 正文。',T,4);
  e('curl','http','作为客户端使用','curl 能发送 HTTP 请求；它还支持其他协议，并不限于 HTTP。',T,4);
  e('curl','headers','-I 请求查看','curl -I 通常发送 HEAD 请求，只显示响应头；这里是大写字母 I。',T,4);
  e('https','http','受保护的版本','HTTPS 是通过 TLS 保护的 HTTP，不是另一种网页标记语言。',T,3);
  e('https','encryption','保护传输','TLS 加密连接中的数据；这不代表网站本身绝对可信。',T,3);
  e('cookie','http','随适用请求发送','浏览器按域、路径、安全属性等规则发送 Cookie，不会把所有 Cookie 发给所有网站。',T,3);
  e('twofactor','password','补充单一密码','密码可以是一个验证因素；双因素需要另一个不同类型的因素。',T,3);
  e('manager','password','生成和保管','密码管理器可帮助避免多个网站重复使用同一密码。',T,3);
  e('manager','encryption','通常加密保管','课程中的密码管理器使用加密来保护保存的凭据。',T,3);
  e('vpn','encryption','可保护隧道','这里讨论课程中的加密 VPN 隧道；保护范围到 VPN 对端，不是整个互联网。',T,3);
  e('firewall','packet','按规则筛选','防火墙检查适用流量并按规则放行或阻止；这里是职责关系，不是访问网页的固定先后顺序。',T,3);
  e('image','pixels','可由像素表示','这里讨论课堂里的位图图像；不能把这一结论扩大到所有图形表示方式。',T,2);
  e('image','compression','可以采用','图像格式可以采用有损或无损压缩，具体取决于格式与编码方式。',T,2);
  e('mp3','audio','是音频格式','MP3 用来存储经过编码的数字音频。',T,2);
  e('mp3','compression','采用有损压缩','MP3 的压缩会舍弃部分音频信息；文件小不等于声音必然更好。',T,2);
  e('wav','audio','是音频容器','WAV 常用于存储 PCM 音频，但容器与具体编码不是一回事。',T,2);
  e('midi','audio','可用于合成','MIDI 指令可以驱动音源合成声音；MIDI 文件本身不等于录音。',T,2);
  e('video','image','由连续画面构成','视频包含随时间呈现的画面，通常也带有音轨。',T,2);
  e('pixels','binary','以位编码','像素颜色等数据最终以二进制数据存储；这不是可见颜色与单个位一一对应。',T,2);
  e('variable','string','可绑定到','Python 的变量可以绑定字符串值，也可以绑定其他类型的值。',P,0);
  e('variable','number','可绑定到','变量可以绑定 int、float 等数值对象。',P,0);
  e('function','return','可以返回值','return 把结果交给调用者；函数没有显式返回值时通常返回 None。',P,0);
  e('variable','function','引用值可作为参数','调用函数时可传入变量引用的值；参数并不只限于字面量。',P,0);
  e('condition','boolean','根据真假分支','条件表达式会被判断为真或假，从而选择执行分支。',P,1);
  e('loop','list','可逐项遍历','for 可以遍历列表，也可以遍历其他可迭代对象。',P,2);
  e('loop','dict','默认遍历键','for 遍历字典时默认得到键；可用键读取值。',P,2);
  e('list','dict','每一项都可以是','用列表保存一组歌手，每个歌手用一个字典记录。group[0] 选中第一位歌手，group[0]["name"] 读出这位歌手的名字。',P,2);
  e('loop','function','可重复调用','循环体中可以调用函数；函数并不依赖必须先有循环。',P,2);
  e('loop','boolean','while 检查真假','while 会反复检查条件的真假；for 则从可迭代对象取得元素。',P,2);
  e('try','exception','捕获指定异常','except 处理相应异常；应避免把所有错误都无差别吞掉。',P,3);
  e('module','function','可以提供函数','导入模块后可以调用它公开的函数；模块还可能提供常量和其他对象。',P,4);
  e('library','module','可通过模块组织','library 是可复用代码的宽泛称呼；在 Python 课堂中，通过模块与 import 来组织和使用这些代码。',P,4,'#libraries');
  e('library','random','标准库中的例子','random 是 Python 标准库里的模块；随 Python 提供，不需要另外用 pip 安装。',P,4,'#random');
  e('library','requests','第三方库的例子','requests 是第三方 HTTP 客户端库，课程使用 pip 安装，再在 Python 代码中 import。它不是标准库。',P,4,'#apis');
  e('module','random','标准库实例','random 是 Python 标准库中的模块之一，不必先用 pip 安装。',P,4);
  e('argv','list','是参数列表','sys.argv 是字符串列表，参数个数可用 len() 检查。',P,4);
  e('package','requests','可安装的包','requests 是需要安装的第三方包，不属于 Python 标准库。',P,4);
  e('requests','http','发送网络请求','requests.get() 等接口发出 HTTP 请求；Python 程序也能扮演 HTTP 客户端。',P,4);
  e('api','http','可通过它提供','课程展示的是 HTTP API；并非所有 API 都基于 HTTP。',P,4);
  e('api','json','可用它交换数据','HTTP API 经常返回 JSON，但也可以使用其他格式。',P,4);
  e('json','dict','可解析成','JSON 对象解析后可成为 Python 字典；JSON 文本本身不是 dict。',P,4);
  e('unit-tests','function','检查函数行为','课堂把 square 和 hello 从交互入口中分离出来，再通过测试调用它们。',P,5,'#unit-tests');
  e('unit-tests','test-cases','通过用例检查','为选定输入写出预期结果；只检查 square(2) 会漏掉错误的 n+n 实现。',P,5,'#assert');
  e('unit-tests','pytest','可由框架运行','pytest 自动收集测试、执行测试函数并提供失败报告。单元测试也能不用 pytest 来编写。',P,5,'#pytest');
  e('assert','boolean','判断条件真假','assert square(2) == 4 检查比较表达式是否为真。',P,5,'#assert');
  e('assert','assertion-error','失败时抛出','断言为假时产生 AssertionError；断言不是把函数的结果改成正确答案。',P,5,'#assert');
  e('assertion-error','exception','是一种异常','课堂先用 try/except AssertionError 处理断言失败，再借助 pytest 报告失败。',P,5,'#assert');
  e('pytest','library','属于第三方库','pytest 是第三方测试框架，不是 Python 自动自带的标准库。',P,5,'#pytest');
  e('pytest','package','通过 pip 安装','pip install pytest 把框架安装到相应 Python 环境；import pytest 是使用它的另一个步骤。',P,5,'#pytest');
  e('pytest','test-functions','发现并运行','课堂使用 test_ 文件和函数组织测试；每个测试函数独立执行。',P,5,'#pytest');
  e('test-functions','assert','表达预期','测试函数内用 assert 比较实际值与预期值。一个函数中的第一个未处理失败会中断该函数。',P,5,'#pytest');
  e('test-functions','test-cases','组织不同情况','正数、负数、零拆成不同测试函数，避免一个失败遮住其余类别。',P,5,'#pytest');
  e('pytest','pytest-raises','提供异常检查','pytest.raises 是框架提供的异常断言工具。',P,5,'#pytest');
  e('pytest-raises','exception','检查预期异常','例如 square("cat") 应产生 TypeError；用测试确认这个失败方式。',P,5,'#pytest');
  e('unit-tests','return','课堂用返回值比较','hello 原本只 print，测试拿不到预期字符串。课堂改成 return 字符串，再在 main 中 print。',P,5,'#testing-strings');
  e('test-functions','module','导入被测代码','from calculator import square 导入被测函数，不是在测试文件里复制一份实现。',P,5,'#unit-tests');
  e('main-guard','module','区分运行与导入','测试导入模块时，__name__ 不是 "__main__"，因此受该条件保护的 main 调用不会执行。',P,5,'#unit-tests');
  e('init-py','package','标识常规包','课堂用 __init__.py 把测试目录组织为包；具体 pytest 导入布局也允许不含该文件的测试目录。',P,5,'#organizing-tests-into-folders');
  edges.find(x=>x.id==='init-py--package').refs.push({...ref(P,5),label:'pytest 官方文档 · 测试导入与包布局',url:'https://docs.pytest.org/en/stable/explanation/pythonpath.html'});
  e('storage','file-io','供文件长期保存','把数据写进存储设备上的文件，程序结束后仍可在之后的运行中读取。',P,6,'#file-io');
  e('ram','file-io','可把内存数据写入文件','列表和字典暂存在程序内存中；将它们转换成文件格式并写出，才可以下次重新读取。',P,6,'#file-io');
  e('file-io','file-open','先打开文件','文本读写例子用 open() 取得文件对象，再通过文件对象操作内容。',P,6,'#open');
  e('file-open','file-modes','用模式指定操作','在 open() 中选 r 读取、w 重写或 a 追加，再对返回的文件对象进行相应操作。',P,6,'#open');
  e('file-open','file-with','交给 with 管理','with 使用打开的文件对象，离开这段代码时会关闭它。',P,6,'#with');
  e('file-modes','file-read','用 r 打开再读','r 是读文本的默认模式。用它打开后，可以逐行遍历文件。',P,6,'#with');
  e('file-modes','file-write','用 w 重写或 a 追加','同样调用 write()，以 w 打开会从空文件写起，以 a 打开会在原有内容后继续写。',P,6,'#open');
  e('file-with','file-read','在块内读取','在 with 块中，可以逐行遍历文件，也可以把剩余各行读进列表。',P,6,'#with');
  e('file-with','file-write','在块内写入','在 with 块里调用 write()，离开块时关闭文件并写出缓冲的内容。',P,6,'#with');
  e('loop','file-read','用 for 逐行读','前面用 for 遍历列表；这里遍历文本文件，每次得到一行字符串。',P,6,'#with');
  e('file-read','text-rstrip','读完一行就清理','一行通常带着自己的换行符。输出或处理文字前，可以用 rstrip() 取得清理后的字符串。',P,6,'#with');
  e('string','text-rstrip','调用字符串方法','rstrip() 对读出来的字符串使用，结果还是字符串。',P,6,'#with');
  e('string','text-split','把一行拆成列表','对一行文本调用 split()，就能得到分隔后的若干字段。',P,6,'#csv');
  e('file-read','list-append','把各行收集起来','把逐行读取结果 append 到列表，就可以在读完之后统一处理。',P,6,'#with');
  e('list','list-append','在列表末尾加一项','用 append() 累积文本行、字典记录或图像对象。',P,6,'#with');
  e('list-append','sorted-key','收集后再排序','先把记录累积到列表，再用 sorted() 得到新的有序列表。',P,6,'#csv');
  e('function','sorted-key','把函数传给 key','传入函数本身，sorted() 会为每个元素调用它，使用返回值决定顺序。',P,6,'#csv');
  e('lambda','sorted-key','可直接写排序键','lambda 可以直接从一条字典记录取出指定列，替代为同一操作单独写的 def 函数。',P,6,'#csv');
  e('file-io','csv-format','可读写表格数据','文本文件既能保存普通文本，也能用 CSV 约定保存多行多列的记录。',P,6,'#csv');
  e('csv-format','csv-module','按格式解释字段','csv 模块会依据引号、分隔符和换行等约定处理 CSV 数据。',P,6,'#csv');
  e('file-with','csv-module','交给 csv 读写记录','在 with 块中把打开的文本文件对象传给 reader、writer 或对应的字典版本。',P,6,'#csv');
  e('module','csv-module','通过 import 使用','csv 随 Python 提供，通过 import csv 导入，就像之前导入其他标准库模块。',P,6,'#csv');
  e('text-split','csv-reader','带引号时用解析器','字段内部也可能有逗号，例如被引号包住的地址。CSV 读取器会识别引号范围。',P,6,'#csv');
  e('csv-module','csv-reader','从文本读出记录','reader 按列序生成列表；DictReader 按列名生成字典。两者都可用 for 逐条读取。',P,6,'#csv');
  e('csv-module','csv-writer','把记录写回文件','writer 和 DictWriter 都使用 writerow()，由模块处理引号、分隔符和换行。',P,6,'#csv');
  e('dict','csv-reader','可以按列名取值','DictReader 逐条返回字典，访问方式和前面学过的 dict 一样，用列名作键。',P,6,'#csv');
  e('dict','csv-writer','可按列名写入','DictWriter 将字典的键和值映射到列，按 fieldnames 的顺序写出。',P,6,'#csv');
  e('csv-reader','sorted-key','可以按某列排序','读入记录后，可用 sorted(records, key=...) 从每条字典中拿到同一列来比较。',P,6,'#csv');
  e('file-io','pillow','也能读写图像','图像是有特定二进制格式的文件。Pillow 能解析图像数据，并将结果按选定格式保存。',P,6,'#binary-files-and-pil');
  e('package','pillow','安装后导入','Pillow 通过 pip 安装到 Python 环境，再从 PIL 导入 Image。',P,6,'#binary-files-and-pil');
  e('image','pillow','可打开图像文件','Pillow 能把支持的图像文件读成 Python 中可以继续处理的图像对象。',P,6,'#binary-files-and-pil');
  e('argv','pillow','传入图像路径','课堂从 sys.argv[1:] 取命令行提供的路径，跳过脚本名，再用 Image.open() 依次打开。',P,6,'#binary-files-and-pil');
  e('list-append','animated-gif','累积按顺序播放的帧','循环里把每张图 append 到同一个列表。保存动图时使用这个顺序。',P,6,'#binary-files-and-pil');
  e('pillow','animated-gif','按帧保存动画','用第一张图像的 save() 保存 GIF，把剩余图像传给 append_images，并设置播放间隔和循环。',P,6,'#binary-files-and-pil');
  // A learning taxonomy is separate from semantic edges and lecture colors.
  // Its containers are navigation, not extra facts/nodes or prerequisites.
  const systems={
    python:{label:'Python 编程',color:'#e6c98e',branches:{basics:'名称与函数',types:'数据类型',flow:'控制流程',errors:'异常处理',reuse:'库与代码复用',cli:'命令行输入',testing:'单元测试与验证',files:'文件读写与 CSV'}},
    sql:{label:'数据库与 SQL',color:'#65d3d4',branches:{
      read:'数据库与查询',filter:'条件筛选',rank:'排序与截取',stats:'聚合与别名',
      keys:'表关系与键',join:'连接表',sets:'子查询与集合',groups:'分组与计算',
      design:'数据库设计',rules:'约束与表结构变更'
    }},
    web:{label:'Web 开发',color:'#79d8ca',branches:{structure:'网页结构 · HTML',style:'网页样式 · CSS',interaction:'网页交互 · JavaScript',client:'客户端与服务端'}},
    network:{label:'计算机网络',color:'#85b9fc',branches:{address:'地址与名称',transport:'数据传输',application:'应用层通信'}},
    hardware:{label:'计算机基础',color:'#b4a4e8',branches:{representation:'数据表示',components:'硬件组成',system:'系统软件'}},
    media:{label:'数字媒体',color:'#dc9fa9',branches:{images:'图像与颜色',audio:'声音与音乐',video:'动态画面',compression:'数据压缩'}},
    security:{label:'信息安全',color:'#b3d18b',branches:{crypto:'加密与传输保护',identity:'身份与凭据',access:'网络访问控制'}},
    shared:{label:'跨体系概念',color:'#a6bad8',branches:{interface:'软件接口',format:'数据交换格式'}}
  };
  function classify(system,branch,entries){for(const [id,kind,scope=''] of entries){const node=nodes.find(n=>n.id===id);if(!node)throw Error('Unknown taxonomy node: '+id);node.taxonomy={system,branch,kind,scope};}}
  classify('python','basics',[['variable','名称绑定'],['function','可调用代码单元','函数是通用编程概念；这里按 Python 课堂语境组织。'],['return','返回语句']]);
  classify('python','types',[['string','内置文本类型'],['number','内置数值类型'],['boolean','内置布尔类型'],['list','内置序列类型'],['dict','内置映射类型']]);
  classify('python','flow',[['condition','分支结构'],['loop','重复执行结构']]);
  classify('python','errors',[['exception','运行时异常机制'],['try','异常处理语句']]);
  classify('python','reuse',[['library','可复用代码的统称','库不是 Python 独有；这里展示 CS50P 中的库与使用方式。'],['module','代码组织 / 导入语句'],['random','标准库模块','随 Python 提供；不需要用 pip 安装。'],['package','代码组织 / 包安装工具','包与 pip 是组合知识点：包组织代码，pip 安装分发包；安装与 import 是不同步骤。'],['requests','第三方 HTTP 客户端库','不是 Python 标准库；需要在相应环境安装。']]);
  classify('python','cli',[['argv','sys 模块中的字符串列表','sys 属于 Python 标准库；argv 是其中的列表，不是独立的库。']]);
  classify('python','testing',[['unit-tests','验证函数行为的方法'],['assert','Python 断言语句','这里用于测试预期；断言不替代实际运行中的输入验证。'],['assertion-error','断言失败异常'],['pytest','第三方测试框架','需要安装到相应环境；不是 Python 自带模块。'],['test-cases','输入与预期结果'],['test-functions','测试收集与组织约定'],['pytest-raises','框架提供的异常断言工具']]);
  classify('python','reuse',[['main-guard','模块入口保护惯用写法'],['init-py','常规包的初始化文件','并非所有 pytest 测试目录都必须有 __init__.py；这里说明课堂使用的包布局。']]);
  classify('python','files',[
    ['file-io','持久化输入与输出'],['file-open','文件打开函数'],['file-modes','读写模式参数'],
    ['file-with','上下文管理语句'],['file-read','文本文件读取方法'],['file-write','文本文件写入方法'],
    ['text-rstrip','字符串方法'],['text-split','字符串方法'],['list-append','列表方法'],
    ['sorted-key','内置排序函数与键参数'],['lambda','匿名函数表达式'],
    ['csv-module','Python 标准库模块'],['csv-reader','CSV 解析工具'],['csv-writer','CSV 写入工具'],['pillow','第三方图像库']
  ]);
  classify('web','structure',[['html','标记语言'],['tags','元素的语法表示'],['link','HTML 超链接元素 / 属性'],['form','HTML 表单元素']]);
  classify('web','style',[['css','样式表语言']]);
  classify('web','interaction',[['javascript','编程语言','JavaScript 也可用于浏览器外；这里对应网页开发课。']]);
  classify('web','client',[['browser','客户端应用'],['server','服务端程序']]);
  classify('network','address',[['ip','网络层地址'],['domain','名称'],['dns','名称查询系统 / 协议'],['dhcp','网络配置协议'],['port','传输层端点标识'],['url','资源地址','也用于 Web 开发；不是网页内容或编程语言。']]);
  classify('network','transport',[['packet','传输数据单位'],['router','网络转发设备'],['tcp','传输层协议'],['udp','传输层协议']]);
  classify('network','application',[['http','应用层协议'],['https','受 TLS 保护的 HTTP','同时关联信息安全；不是另一种网页语言。'],['get','HTTP 请求方法'],['headers','HTTP 响应元信息'],['curl','命令行网络客户端','支持 HTTP 等多种协议；不是 Python 专属工具。'],['cookie','HTTP 状态管理机制','可用于会话与登录，安全课讨论了其风险；Cookie 本身不等于安全保护。']]);
  classify('hardware','representation',[['binary','数字表示方式'],['encoding','文字与数字的编码约定']]);
  classify('hardware','components',[['cpu','处理器'],['ram','运行时存储硬件'],['storage','持久化存储硬件']]);
  classify('hardware','system',[['os','系统软件']]);
  classify('media','images',[['pixels','图像单元 / 颜色表示'],['image','图像文件格式'],['animated-gif','多帧图像文件']]);
  classify('media','audio',[['audio','声音的数字表示'],['mp3','音频编码格式'],['wav','音频容器格式'],['midi','音乐演奏事件 / 指令']]);
  classify('media','video',[['video','随时间变化的画面']]);
  classify('media','compression',[['compression','减少数据体积的技术']]);
  classify('security','crypto',[['encryption','机密性保护技术'],['vpn','网络隧道技术','VPN 有多种实现；课堂语境为加密隧道。']]);
  classify('security','identity',[['password','身份验证凭据'],['twofactor','身份验证方式'],['manager','凭据管理工具']]);
  classify('security','access',[['firewall','流量访问控制工具']]);
  classify('shared','interface',[['api','软件调用接口','跨语言概念；本课用 Python 调用 HTTP API，并不代表 API 只属于 Python。']]);
  classify('shared','format',[['json','数据交换文本格式','跨语言格式；可以被解析成 Python 对象，但 JSON 本身不是 Python 的 dict。'],['csv-format','表格数据文本格式']]);

  // A concept belongs to one branch. Its lecture controls visibility.
  const practice = {
    cyberchase: [0, 'Cyberchase'], views: [0, '36 Views'], players: [0, 'Players'],
    packages: [1, 'Packages, Please'], dese: [1, 'DESE'], moneyball: [1, 'Moneyball'],
    atl: [2, 'ATL'], connect: [2, 'Happy to Connect'], donuts: [2, 'Union Square Donuts']
  };
  const sqlNodes = new Map();
  function sql(week, branch, slug, anchor, title, kind, description, aliases=[], task='') {
    const id='sql-'+slug;
    n(id,title,'sql',Q,week,description,aliases,'#'+anchor);
    const node=nodes[nodes.length-1];
    node.taxonomy={system:'sql',branch,kind,scope:''};
    sqlNodes.set(slug,node);
    if(task) {
      const [set,name]=practice[task];
      node.practice={name,url:`https://cs50.harvard.edu/sql/psets/${set}/${task}/`};
    }
  }

  sql(0,'read','database','what-is-a-database','数据库与表','数据组织方式','表里的一行是一条记录，一列是这类记录的一个属性。先说清一行代表什么，才能判断该数行数还是数不同的球员。',['database','table','row','column','数据库管理系统','行与列','база данных','таблица']);
  sql(0,'read','sqlite','getting-started-with-sqlite','SQL 与 SQLite','查询语言与数据库引擎','SQL 是描述查询的语言，SQLite 是执行它的数据库引擎。用 .open 打开具体的 .db 文件，再用 .tables 确认当前库里有哪些表。',['DBMS','Structured Query Language','.tables','.open','.quit','no such table','查询语言','запрос']);
  sql(0,'read','select','select','SELECT 与 FROM','选列与指定数据源','FROM 指定从哪张表取数，SELECT 决定结果显示哪些列。在 Cyberchase 里只想看剧名，就只选 title，筛选季数的列也可以不显示。',['SELECT','FROM','SELECT *','选列','查询','выбрать'],'cyberchase');
  sql(0,'read','quotes','where','列名与文本值','标识符与字符串','双引号标出表名和列名，单引号包住文本值。写 "artist" = \'Hokusai\' 时，左边取当前行的画家，右边是固定的名字。',['单引号','双引号','引号','identifier','строка'],'views');
  sql(0,'read','distinct','aggregate-functions','DISTINCT 去重','结果去重','按所选列的整个组合去重。只选画家时每位画家出现一次，再加上作品名就会保留每个不同的画家与作品组合。',['DISTINCT','重复','уникальные']);
  sql(0,'filter','where','where','WHERE 筛行','行过滤条件','WHERE 对每行判断条件，只留下结果为真的行。要看第一季的标题，先按 season 筛行，再用 SELECT 指定输出列。',['WHERE','过滤','筛选','条件','условие'],'cyberchase');
  sql(0,'filter','logic','where','AND · OR · NOT','逻辑运算','AND 要求同时成立，OR 允许任一成立，NOT 反转条件。找左右手交叉的球员时，把两种投打组合各用括号括好，再用 OR 连接。',['AND','OR','NOT','括号','逻辑','и или не'],'players');
  sql(0,'filter','between','ranges','BETWEEN 范围','比较运算','BETWEEN 2019 AND 2022 包括首尾两年。比较日期时要留意列里存的是日期还是含时间的时间戳。<> 表示不等于。',['BETWEEN','范围','<>','!=','比较','диапазон']);
  sql(0,'filter','null','null','NULL 与 IS NULL','缺失值判断','NULL 表示值缺失，和数字 0、空字符串含义不同。找没有首秀日期的球员，用 debut IS NULL。写 = NULL 得不到真值。',['NULL','IS NULL','IS NOT NULL','空值','缺失','пустое значение'],'players');
  sql(0,'filter','like','like','LIKE 模式匹配','文本匹配','% 可以匹配任意长度的文本，_ 只匹配一个字符。%river% 可找出标题中间含 river 的画，river% 则要求从 river 开头。',['LIKE','%','_','通配符','模糊匹配','шаблон'],'views');
  sql(0,'rank','order','order-by','ORDER BY 排序','多列排序','ASC 升序，DESC 降序。按首秀日期由近到远排，日期相同的球员再按名和姓升序排。第二个排序键只处理前一列并列的情况。',['ORDER BY','ASC','DESC','排序','сортировка'],'players');
  sql(0,'rank','limit','limit','LIMIT 取前几行','限制结果条数','LIMIT 10 最多返回十行。要取身高最高的十人，先按身高降序排。只按姓名排序，取到的就是姓名靠前的十人。',['LIMIT','前十','Top N','限制行数','ограничение'],'players');
  sql(0,'stats','count','aggregate-functions','COUNT 计数','聚合函数','COUNT(*) 数所有符合条件的行，COUNT(debut) 只数首秀日期有值的行。COUNT(DISTINCT 列名) 只数非空的不同值。',['COUNT','COUNT(*)','计数','количество'],'players');
  sql(0,'stats','aggregate','aggregate-functions','SUM 与 AVG','求和与平均值','SUM 把非空数值相加，AVG 对非空值求平均。缺失身高不参与平均，身高为 0 则会参与。',['SUM','AVG','聚合','平均数','平均值','总和','сумма','среднее'],'players');
  sql(0,'stats','minmax','aggregate-functions','MIN 与 MAX','求极值','查某位画家的最大对比度，先用 WHERE 保留他的作品，再对这些行求 MAX。若还要知道是哪幅画，可按对比度降序查看并留意并列。',['MIN','MAX','最大值','最小值','极值','максимум'],'views');
  sql(0,'stats','round','aggregate-functions','ROUND 与 AS','舍入与列别名','ROUND(AVG(height), 2) 先求平均身高，再把结果四舍五入到两位小数。AS 给结果列起名，原表里的列名不会改变。',['ROUND','AS','四舍五入','别名','alias','округление'],'players');

  sql(1,'keys','er','entity-relationship-diagrams','ER 图与关系','实体与基数','先问两边各能对应几条。一个球员可以有多条薪资记录，一条薪资记录只属于一个球员。读 ER 图还要看能否为零。',['ER','ERD','一对一','一对多','one to many','one to one','один ко многим']);
  sql(1,'keys','primary','primary-keys','主键 PRIMARY KEY','记录标识','主键用于唯一标识一行。不同球员可能同名，做排名交集时比较球员 ID，最后再显示姓名。',['主键','primary key','PK','первичный ключ'],'moneyball');
  sql(1,'keys','foreign','foreign-keys','外键 FOREIGN KEY','表之间的引用','包裹的寄出地址和收件地址都能指向地址表。先分清需要哪种地址，再用相应的地址 ID 关联。',['外键','foreign key','FK','внешний ключ'],'packages');
  sql(1,'keys','bridge','keys','多对多与关联表','关系建模','一本书可以有多位作者，一位作者也能写多本书。关联表用一行记录一对作者 ID 和书 ID，两边都能重复出现。',['多对多','many to many','关联表','中间表','многие ко многим']);
  sql(1,'join','join','join','JOIN 与 ON','按条件连接表','JOIN 把匹配的行拼在一起，ON 写匹配规则。查学区经费和师资时，按学区 ID 连表。表名.列名可以区分来自不同表的同名列。',['JOIN','ON','INNER JOIN','内连接','连表','表名.列名','соединение'],'dese');
  sql(1,'join','match','join','多条件连接','匹配粒度','同一球员有多年的工资和比赛记录。只按球员 ID 连接会把不同年份也配起来。再对齐年份后，同年仍可能有多条表现记录。',['多列连接','年份','匹配','重复行','player_id','year'],'moneyball');
  sql(1,'join','left','join','LEFT JOIN','左外连接','左表每行都会保留。左边有一个包裹，右边没有扫描记录，结果里仍有这个包裹，右侧各列填 NULL。若有三条匹配记录，就得到三行。',['LEFT OUTER JOIN','左连接','外连接','левое соединение'],'packages');
  sql(1,'join','outer','join','RIGHT 与 FULL JOIN','右外连接与全外连接','RIGHT JOIN 保留右表全部记录。FULL JOIN 还保留两边未匹配的记录，缺少的一侧填 NULL。FULL OUTER JOIN 是同一种写法。',['RIGHT JOIN','FULL JOIN','FULL OUTER JOIN','右连接','全连接']);
  sql(1,'join','natural','join','NATURAL JOIN','自动匹配同名列','数据库用两表所有同名列做等值匹配。它不会猜哪个 ID 代表同一种东西。两表都有 name 时，名字也会参与匹配。',['自然连接','同名列']);
  sql(1,'sets','subquery','subqueries','子查询','嵌套查询','一个 SELECT 的结果可以作为另一个查询的输入。DESE 中先求全体平均经费，再把每个学区的经费和这个数比较。',['subquery','subqueries','嵌套查询','подзапрос','подзапросы'],'dese');
  sql(1,'sets','in','in','IN 成员判断','集合筛选','子查询返回多条 ID 时，可以用 IN 检查当前 ID 是否在其中。比如先找到所有目标包裹的 ID，再筛选它们的扫描记录。',['IN','NOT IN','子查询结果','внутри'],'packages');
  sql(1,'sets','union','sets','UNION 并集','集合运算','把两份查询结果上下合并。两边列数要相同，列按位置对应。UNION 去掉重复行，UNION ALL 保留重复行。',['UNION','UNION ALL','并集','集合','объединение']);
  sql(1,'sets','intersect','sets','INTERSECT 交集','集合运算','Moneyball 第 12 题要找同时进入两份前十榜的球员。一份按每次安打的成本排，一份按每个打点的成本排。对两份球员 ID 取交集，最后再查姓名。',['INTERSECT','交集','两份榜单','RBI','12.sql','пересечение'],'moneyball');
  sql(1,'sets','except','sets','EXCEPT 差集','集合运算','保留只在第一份结果中出现的行。用全部包裹 ID 减去已扫描的包裹 ID，就能找到没有扫描记录的包裹。两边调换后含义也会改变。',['EXCEPT','差集','разность']);
  sql(1,'groups','group','groups','GROUP BY 分组','分组汇总','每个年份有许多球员的薪资。按年份分组再求 AVG，每年得到一个平均值。换成按球队分组，就是每队一个值。',['GROUP BY','分组','группировка'],'moneyball');
  sql(1,'groups','having','groups','HAVING 筛组','聚合后的条件','WHERE 决定哪些评分参与统计，HAVING 决定统计后保留哪些书。例如先按书分组求平均分，再保留平均分高于 4 的书。',['HAVING','组过滤','分组筛选','для групп']);
  sql(1,'groups','ratio','groups','比率与除零','计算列','算每次安打的成本前先排除安打为 0 的记录。在 SQLite 中，两个整数相除会截去小数部分。需要小数时，可先把分子乘以 1.0。',['除法','除零','整数除法','dollars per hit','salary','安打'],'moneyball');

  sql(2,'design','schema','creating-a-database-schema','表结构 Schema','数据库结构','先确定每张表的一行代表什么，再定列、主键和引用关系。在 SQLite 命令行用 .schema 查看已有的建表语句。',['schema','.schema','表结构','设计数据库','схема'],'atl');
  sql(2,'design','normal','normalizing','规范化','减少冗余','每次排练都抄一遍曲名和作曲家，改名时就要改很多行。把作品单独存表，排练记录只引用作品 ID，修改就有了明确的位置。',['normalize','normalization','normalizing','规范化','нормализация'],'donuts');
  sql(2,'design','create','create-table','CREATE TABLE','建表语句','把设计写成表名、列定义和约束。例如作品表用一个整数 ID 作主键，另设一列 TEXT 存曲名。建表后可以用 .schema 核对。',['建表','创建表','создание таблицы','错例','逗号','建表顺序','syntax error','登机区'],'atl');
  sql(2,'design','types','data-types-and-storage-classes','SQLite 存储类别','值的实际存储方式','SQLite 的五种存储类别是 NULL、INTEGER、REAL、TEXT、BLOB。作品编号可用整数，标题用文本，音频二进制内容可用 BLOB。',['storage classes','数据类型','integer','real','text','blob','типы данных'],'donuts');
  sql(2,'design','affinity','type-affinities','类型亲和性','列的类型偏好','在普通的 SQLite 表里，列声明会影响写入时的类型转换。例如有数字亲和性的列可能把字符串 42 存成整数。电话号码需要保留前导零时可用 TEXT。',['type affinity','类型倾向','NUMERIC','亲和性'],'connect');
  sql(2,'rules','composite','table-constraints','复合主键','表级约束','同一位歌手能唱多部作品，同一部作品也有多位歌手。若每对歌手与作品只允许记录一次，可以把两个 ID 一起作为主键。',['联合主键','composite key','表约束','好友关系','双向好友'],'connect');
  sql(2,'rules','constraints','column-constraints','NOT NULL 与 UNIQUE','非空与唯一约束','NOT NULL 要求不能缺值。UNIQUE 限制重复值，在 SQLite 里仍允许多个 NULL。若学号必填且不能重复，要同时表达两个要求。',['UNIQUE','NOT NULL','非空','唯一','列约束','constraints'],'connect');
  sql(2,'rules','check','column-constraints','CHECK 与 DEFAULT','范围约束与默认值','CHECK 可以限定评分在 1 到 5 之间。若评分必填，还需要 NOT NULL。DEFAULT 在插入时没有指定这一列的情况下提供默认值。',['CHECK','DEFAULT','检查约束','默认值','甜甜圈','订单数量'],'donuts');
  sql(2,'rules','alter','altering-tables','ALTER 与 DROP','结构变更','ALTER TABLE 可以重命名表或增减列。DROP TABLE 会移除整张表及其数据。改结构前先核对表名和依赖。',['ALTER TABLE','DROP TABLE','改表','删表','RENAME'],'atl');

  // Each connection is explained at the point where both ideas can be used.
  function link(from,to,label,explanation) {
    const a=sqlNodes.get(from), b=sqlNodes.get(to);
    const source=b.refs[0];
    const later=a && a.refs[0].index>source.index ? a.refs[0] : source;
    const edge={id:(a?.id||from)+'--'+b.id,from:a?.id||from,to:b.id,label,explanation,refs:[later]};
    if(!a) edge.refs.push(nodes.find(node=>node.id===from).refs[0]);
    edges.push(edge);
  }
  link('database','sqlite','用引擎打开库','一个 SQLite 文件可以装多张表。先用 .tables 看表名，避免在错误的库里查表。');
  link('sqlite','select','执行查询','在 SQLite 命令行中输入 SELECT 查询，分号表示语句结束。');
  link('database','select','从表中选列','表决定有哪些列可用，SELECT 决定展示哪些列。');
  link('select','quotes','区分列名和值','SELECT "title" 从每行取标题。单引号包住的 title 则是固定文本。');
  link('select','distinct','压缩重复结果','先想清楚要输出的列，再决定要不要按这些列的组合去重。');
  link('select','where','选列与筛行','在 Players 中筛选出生地可以用 WHERE，最终输出姓名只需在 SELECT 中列出姓名。');
  link('quotes','where','比较列和文本','等号左侧引用列，右侧可以给出单引号包住的文本常量。');
  link('where','logic','组合筛选条件','将左右手两种投打组合分别用 AND 写成一组，再用 OR 连接。');
  link('logic','between','简写闭区间','年份大于等于起点且小于等于终点，可以写成 BETWEEN 起点 AND 终点。');
  link('where','null','筛出缺失值','在 WHERE 中用 IS NULL 筛出没有值的记录，IS NOT NULL 则只保留有值的记录。');
  link('where','like','按文本模式筛选','WHERE 只保留 LIKE 匹配的行。百分号放在关键词两侧可查找包含该词的标题。');
  link('where','order','先筛选再排序','要在指定国家的球员中比较身高，先限定出生国家，再按身高降序。');
  link('order','limit','截取排名','先定方向和并列时的次序，再用 LIMIT 取前几行，结果才可复现。');
  link('select','count','从列值到统计','COUNT(*) 统计行数，COUNT(列名) 只统计该列有值的行。');
  link('distinct','count','统计不同值','同一名球员可能有多条记录。数不同球员时对球员 ID 使用 COUNT(DISTINCT …)。');
  link('null','count','影响计数','缺失的首秀日期会被 COUNT(debut) 跳过，球员这行仍会被 COUNT(*) 计入。');
  link('where','aggregate','决定统计范围','先按首秀年份筛选，再求平均身高，只有符合年份条件的球员才会参与统计。');
  link('where','minmax','限定极值范围','WHERE 选定画家，再由 MAX 计算这些作品中的最大对比度。');
  link('aggregate','round','整理结果列','先算平均值再舍入。逐条舍入后求平均可能得到不同结果。');
  link('minmax','order','从极值找到记录','MAX 只返回最高值。按该列排序还能显示对应的姓名或作品名，遇到并列要决定保留几行。');

  link('database','er','画出表之间的关系','从一行的含义出发，判断它能关联另一张表的几行。');
  link('er','primary','标识实体','ER 图中的实体落到表里后，要能区分每条记录。');
  link('primary','foreign','引用另一张表','地址表用 ID 标识一个地点。包裹表通过地址 ID 指向它，可以区分寄件地和收件地。');
  link('er','bridge','拆解多对多','作者与书的多对多关系可以拆成两条一对多关系，关联表每行存一对 ID。');
  link('foreign','bridge','用两列连接两端','关联表的一列引用书，另一列引用作者。查询一个方向时沿另一列找到对应实体。');
  link('foreign','join','给出匹配依据','学区表的 id 和经费表的 district_id 可以用 ON 对齐。字段名可以不同。');
  link('join','match','避免跨年错配','工资与表现都按年记录。同一人的不同年份若相互配对，工资与本垒打数就对不上。');
  link('join','left','保留未匹配的左行','内连接略过未匹配的包裹。用左连接可以继续追查没有扫描记录的包裹。');
  link('left','null','找出没有匹配的记录','左连接后检查右表本来不为空的主键。它为 NULL 时，说明这一行没有匹配到右表。');
  link('left','outer','改变保留哪一侧','左连接保留左表全部记录，右连接保留右表全部记录，全连接两边都保留。');
  link('join','natural','比较匹配规则','ON 明确指定匹配条件。NATURAL JOIN 会把所有同名列都算进条件，表结构变化后结果可能随之改变。');
  link('select','subquery','把查询结果用作输入','一个 SELECT 可以嵌在另一条语句里，先查出出版社的编号，再按编号查书。');
  link('aggregate','subquery','把平均值作为门槛','用子查询先算出总体平均支出，外层查询就能逐个比较各学区的支出。');
  link('subquery','in','接受多行结果','子查询可能给出多本书的 ID。用 IN 检查每本书是否在这个集合里。');
  link('bridge','in','沿关联表查找','先从关联表取出某位作者对应的全部书 ID，再按这些 ID 取书名。');
  link('join','union','横向配对与纵向合并','JOIN 让匹配记录的列并排出现，UNION 把两份列数相同的结果上下合并并去重。');
  link('distinct','union','理解去重范围','DISTINCT 在一次查询里去重。UNION 合并两份结果后去重，保留重复行时改用 UNION ALL。');
  link('union','intersect','从任一榜到两榜都有','两份榜单取并集会得到至少入围一次的人，取交集只留下两边都入围的人。');
  link('union','except','从合并改成排除','EXCEPT 只保留左侧有而右侧没有的行，顺序会影响答案。');
  link('intersect','in','按入围 ID 取姓名','用两个榜单的交集作为 IN 的输入，外层球员表就能取到对应姓名。');
  link('primary','intersect','用 ID 区分同名球员','取交集比较的是整行。两份结果都只选球员 ID，排名指标不同也能识别同一个人。');
  link('aggregate','group','每组单独统计','同一列工资按年分组后，AVG 对各年分别计算，得到每年一行。');
  link('group','having','只保留符合条件的组','按书分组后，可用 HAVING AVG(rating) > 4 检查整组的平均分。');
  link('where','having','区分筛行和筛组','先筛掉低分再算平均，会改变参与计算的记录。要找均分高的书，就在算完每组平均分后再筛组。');
  link('match','ratio','对齐分子和分母','计算每次安打成本时，先确认工资和安打数属于同一个人、同一年，再排除分母为零的记录。');
  link('ratio','order','按单位成本排名','安打成本和打点成本分别从小到大排序，两份排名可能不同。');
  link('limit','intersect','每榜先取前十','分别排序并截取前十，再对两份 ID 取交集。先求交集再截取不能保证都在前十。');

  link('er','schema','从图到结构','图里确定实体和对应数量，表结构中再明确列、键与约束。');
  link('database','schema','描述表的构成','数据行保存具体内容，表结构规定这些行有哪些列及限制。');
  link('schema','normal','减少重复维护','把多次出现且应保持一致的作品信息拆成独立表，排练表引用其主键。');
  link('normal','create','把拆表方案建出来','作品与排练分别建表，排练表保存关联作品的编号。');
  link('create','types','选择数据表示','指定列类型之前，先确定要保存整数、文本还是二进制内容。');
  link('types','affinity','区分值和列','存储类别描述一个具体值，亲和性描述列倾向于如何保存输入。');
  link('create','composite','在建表时指定组合键','建表时在列定义后写 PRIMARY KEY (singer_id, work_id)，让这两列一起标识一行。');
  link('bridge','composite','约束配对唯一','歌手和作品各自能重复，但把两列合成主键就能限制同一对只出现一次。');
  link('primary','composite','多列共同标识','无法用单列区分每行时，可以用多列的组合标识一条记录。');
  link('create','constraints','定义合法输入','建表时确定哪些列必填，哪些列不能重复，例如学生的学号。');
  link('null','constraints','防止缺失','IS NULL 能查到已有的缺失值，NOT NULL 可以在写入时阻止缺失值。');
  link('constraints','check','组合约束','必填评分同时需要非空和范围约束。只限制范围，缺失值仍可能通过检查。');
  link('create','alter','维护现有表','第一次创建用 CREATE TABLE，之后要修改表名或增减列时可以用 ALTER TABLE。');

  link('csv-format','database','表格数据的两种存法','CSV 按行存文本。导入数据库后，可以给每列指定用途，用查询筛选并关联记录。');
  link('csv-reader','select','按列读取数据','DictReader 读到一行后用列名取值，SELECT 可以在查询中提前选出需要的列。');
  link('condition','where','把条件用在每一行','Python 的 if 决定一段代码是否执行，SQL 的 WHERE 决定一条记录是否入选。');
  link('boolean','logic','组合真假条件','两边都能组合条件。SQL 遇到 NULL 时还可能得到未知，WHERE 只保留真值。');
  link('sorted-key','order','指定排序依据','Python 的 sorted 用 key 取比较值。ORDER BY 直接列出排序表达式及各自方向。');
  link('dict','primary','通过键定位记录','Python 字典的键能定位一个值，表的主键能定位一行。实际代码中两者由不同机制实现。');
  link('number','ratio','比较整数除法','Python 中 5 / 2 得到 2.5。在 SQLite 中，两个整数用 / 相除得到 2，使用 5.0 / 2 才得到 2.5。');
  link('test-cases','left','用未匹配的行做测试','准备两条左表记录，只让其中一条匹配到右表。若用了 LEFT JOIN，结果必须能找到两条左表记录。');

  return {nodes, edges, systems, groups:{sql:{label:'SQL',color:systems.sql.color},web:{label:'网页',color:'#79d8ca'},network:{label:'网络',color:'#85b9fc'},python:{label:'Python',color:'#e6c98e'},hardware:{label:'硬件',color:'#b4a4e8'},media:{label:'多媒体',color:'#dc9fa9'},security:{label:'安全',color:'#b3d18b'}}};
})();
