// Small independent SQLite examples. Sample rows live only for one query.
// The map owns the concepts and lecture visibility. This file adds no progress.
((graph) => {
  const nodes = new Map(graph.nodes.filter(n => n.group === 'sql').map(n => [n.id.slice(4), n]));
  const artists = "art(id, artist) AS (\n  VALUES (1, 'Hokusai'),\n         (2, 'Hiroshige'),\n         (3, 'Hokusai')\n)";
  const roster = "team(name, height) AS (\n  VALUES ('Ana', 170), ('Bo', 180),\n         ('Kai', 180), ('Li', NULL)\n)";
  const works = "works(id, title) AS (\n  VALUES (1, 'Echo'), (2, 'Rain')\n)";
  const scores = "marks(score) AS (\n  VALUES (4), (5), (NULL)\n)";
  const people = "people(id, name) AS (\n  VALUES (1, 'Ana'), (2, 'Bo')\n)";
  const parts = "parts(id, role) AS (\n  VALUES (1, 'Alto'), (3, 'Bass')\n)";
  const groups = "votes(team, score) AS (\n  VALUES ('A', 4), ('A', 2), ('B', 5)\n)";
  const sets = "a(id) AS (VALUES (1), (2)),\nb(id) AS (VALUES (2), (3))";
  const pair = people + ',\n' + parts;
  const demo = (key, literal, usage, data, code, output, quiz, answer, why, extra = {}) => {
    const node = nodes.get(key);
    const setup = data ? 'WITH ' + data : '';
    node.example = {language:'SQLite', literal, usage, setup, code, output, quiz, answer, why, ...extra};
  };

  // Querying
  demo('database', '表名(列名, …)', '看 works 的两行。id 区分作品，title 存曲名。星号表示取出所有列。', works,
    'SELECT * FROM works\nORDER BY id;', '1 | Echo\n2 | Rain',
    '只看 title 列，会剩几行、几列？', '2 行，1 列', '选列只改变每行展示的内容，两条作品记录都还在。');
  demo('sqlite', '.tables', '在 sqlite3 提示符下用 .tables 查表名，再写查询。下面这句不用打开文件就能跑。', '',
    'SELECT 6 * 7 AS result;', '42',
    '在 sqlite3 里，.tables 后面要加分号吗？', '不用', '点命令由命令行工具处理，直接回车。SQL 语句通常用分号结束。');
  demo('select', 'SELECT … FROM …', '要看一列就写列名，要看多列就用逗号隔开。例如只列出曲名。', works,
    'SELECT title\nFROM works\nORDER BY id;', 'Echo\nRain',
    '把 title 改成 id, title，第一行会显示什么？', '1 | Echo', '结果列从左到右按 SELECT 后的顺序排列。');
  demo('quotes', '"列名" = \'文本\'', '查画家名时，左边引用列，右边写要匹配的文字。', artists,
    'SELECT "id" FROM "art"\nWHERE "artist" = \'Hokusai\'\nORDER BY "id";', '1\n3',
    '把条件写成 \'artist\' = \'Hokusai\' 会返回几行？', '0 行', '两边都用单引号时，比较的是两个固定字符串，没有读取 artist 列。');
  demo('distinct', 'SELECT DISTINCT …', '同一个画家有多幅作品。只想知道有哪些画家，就只对名字去重。', artists,
    'SELECT DISTINCT artist\nFROM art ORDER BY artist;', 'Hiroshige\nHokusai',
    '换成 SELECT DISTINCT id, artist 会返回几行？', '3 行', '每个 id 都不同，三个组合各自唯一。');
  demo('where', 'WHERE …', '把筛选条件写在 FROM 后面。这里要找身高至少 180 的队员。', roster,
    'SELECT name FROM team\nWHERE height >= 180\nORDER BY name;', 'Bo\nKai',
    '把 >= 换成 > 呢？', '0 行', '最高的两人都是 180，未知身高也不会通过比较。');
  demo('logic', '(a OR b) AND NOT c', '先用括号把可选条件分组，再排除一个名字。AND 的优先级高于 OR。', roster,
    "SELECT name FROM team\nWHERE (height = 170 OR height = 180)\n  AND NOT (name = 'Ana')\nORDER BY name;", 'Bo\nKai',
    '去掉包住 OR 的那对括号，谁会多出来？', 'Ana', '170 这个条件单独就能成立，排除姓名的条件只和 180 那一组结合。');
  demo('between', 'BETWEEN a AND b', '范围的上下界都算在内。这里 170 和 180 都能被选中。', roster,
    'SELECT name FROM team\nWHERE height BETWEEN 170 AND 180\nORDER BY name;', 'Ana\nBo\nKai',
    '上界降到 179 后，还剩谁？', 'Ana', 'Bo 和 Kai 都是 180，Li 的身高未知。');
  demo('null', 'IS NULL', '找没有填写身高的行。找已填写的行就用 IS NOT NULL。', roster,
    'SELECT name FROM team\nWHERE height IS NULL;', 'Li',
    '写成 height = NULL 能查到 Li 吗？', '查不到', '与 NULL 做等号比较得不到真值。WHERE 只保留条件为真的行。');
  demo('like', "LIKE '%词%'", '两边放 % 表示任意位置包含它。只在右边放 % 就是按开头查找。', works,
    "SELECT title FROM works\nWHERE title LIKE '%ai%';", 'Rain',
    "把模式换成 'R__n'，还会匹配 Rain 吗？", '会', '两个下划线各匹配一个字符，正好对应 a 和 i。');
  demo('order', 'ORDER BY … DESC', '先排身高，两个队员一样高时再按名字升序排。', roster,
    'SELECT name, height FROM team\nWHERE height IS NOT NULL\nORDER BY height DESC, name ASC;', 'Bo | 180\nKai | 180\nAna | 170',
    '把 name ASC 改成 name DESC，第一名是谁？', 'Kai', '身高仍然是第一排序条件，只有同身高的人交换顺序。');
  demo('limit', 'LIMIT n', '先确定排名标准，再截取前两名。用第二个排序条件固定同分次序。', roster,
    'SELECT name FROM team\nWHERE height IS NOT NULL\nORDER BY height DESC, name\nLIMIT 2;', 'Bo\nKai',
    '如果只写 LIMIT 2，能保证选出最高的两人吗？', '不能', 'LIMIT 只限制行数。要保证最高的人排在前面，必须指定排序。');
  demo('count', 'COUNT(*)', '比较总行数和已填身高的人数。COUNT(列) 跳过 NULL。', roster,
    'SELECT COUNT(*), COUNT(height)\nFROM team;', '4 | 3',
    'COUNT(DISTINCT height) 是多少？', '2', '去重且跳过 NULL，剩下 170 和 180。');
  demo('aggregate', 'SUM(x), AVG(x)', '分别求总分和平均分。两项统计都会跳过没填的分数。', scores,
    'SELECT SUM(score), AVG(score)\nFROM marks;', '9 | 4.5',
    '如果把缺失的分数改成 0，平均分变成多少？', '3.0', '总分仍然是 9，参与平均的记录从两条变成三条。');
  demo('minmax', 'MIN(x), MAX(x)', 'WHERE 先留下要比较的行，MIN 和 MAX 再计算两端的数值。', roster,
    'SELECT MIN(height), MAX(height)\nFROM team WHERE height >= 175;', '180 | 180',
    '去掉 WHERE 条件，最小值是多少？', '170', 'Ana 的身高加入了计算，NULL 仍会被忽略。');
  demo('round', 'ROUND(x, 2) AS …', '先求平均，再按指定小数位四舍五入。AS 给结果列取名。', roster,
    'SELECT ROUND(AVG(height), 2)\n  AS "Mean height"\nFROM team;', '176.67',
    '把 2 改成 1，结果是多少？', '176.7', '530 除以 3 约等于 176.6667，保留一位小数得到 176.7。');

  // Relating
  const bookings = "bookings(person_id, day) AS (\n  VALUES (1, 'Mon'), (1, 'Tue'),\n         (2, 'Wed')\n)";
  demo('er', '1 → N', '一名歌手可以有多次预约。把预约按歌手编号分组，就能看到一对多。', bookings,
    'SELECT person_id, COUNT(*)\nFROM bookings\nGROUP BY person_id\nORDER BY person_id;', '1 | 2\n2 | 1',
    '能把 person_id 单独设成预约表的主键吗？', '不能', '编号 1 有两次预约，设成单列主键就无法保存第二次。');

  // DDL uses temporary tables and cleans up its own work, even on repeated runs.
  function tableDemo(key, literal, usage, code, output, quiz, answer, why, extra = {}) {
    demo(key, literal, usage, '', code, output, quiz, answer, why, {
      setup:'SAVEPOINT nb_example;', cleanup:'ROLLBACK TO nb_example;\nRELEASE nb_example;', ...extra
    });
  }
  tableDemo('primary', 'id INTEGER PRIMARY KEY', '两个同名歌手可以拥有不同的 ID。查询时用 ID 指定其中一人。', `CREATE TEMP TABLE demo_cast (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO demo_cast VALUES
  (1, 'Ana'), (2, 'Ana');
SELECT id, name FROM demo_cast
WHERE id = 2;`, '2 | Ana',
    '如果改成按名字 Ana 查，会有几行？', '2 行', '主键 id 唯一，名字可以重复。');
  tableDemo('foreign', 'REFERENCES 表(列)', '每次预约用 person_id 指向歌手的 id。要让 SQLite 检查引用，需在事务外开启 PRAGMA foreign_keys = ON。', `CREATE TEMP TABLE demo_people (
  id INTEGER PRIMARY KEY
);
CREATE TEMP TABLE demo_visits (
  person_id INTEGER NOT NULL
    REFERENCES demo_people(id)
);
INSERT INTO demo_people VALUES (7);
INSERT INTO demo_visits VALUES (7);
SELECT person_id FROM demo_visits;`, '7',
    '开启外键检查后，预约可以引用不存在的编号 9 吗？', '不可以', '引用的值必须能在父表的目标键中找到。');
  demo('bridge', 'A ↔ 关联表 ↔ B', '一行代表一次搭配。用歌手编号查关联表，就知道她唱哪些作品。', "cast_list(singer, song) AS (\n  VALUES (1, 7), (1, 8), (2, 7)\n)",
    'SELECT song FROM cast_list\nWHERE singer = 1\nORDER BY song;', '7\n8',
    '作品 7 分配给了几位歌手？', '2 位', '配对 (1, 7) 和 (2, 7) 指向同一部作品。');
  demo('join', 'JOIN … ON …', 'people 存姓名，parts 存声部。按两表的 id 匹配，只看两边都有的人。', pair,
    'SELECT p.name, r.role\nFROM people AS p\nJOIN parts AS r ON p.id = r.id;', 'Ana | Alto',
    '为什么没有 Bo？', '编号 2 没有匹配的声部', '普通 JOIN 是内连接。只有编号 1 在两张表里都出现。');
  demo('match', 'ON … AND …', '同一人在不同年份有不同记录。同时对上编号和年份，避免把去年的场次配到今年的报酬。', 'pay(id, yr, fee) AS (\n  VALUES (1, 2025, 80), (1, 2026, 90)\n),\nshows(id, yr, n) AS (\n  VALUES (1, 2025, 2), (1, 2026, 3)\n)',
    'SELECT p.yr, p.fee, s.n\nFROM pay AS p JOIN shows AS s\n  ON p.id = s.id\n AND p.yr = s.yr\nORDER BY p.yr;', '2025 | 80 | 2\n2026 | 90 | 3',
    '删掉 AND p.yr = s.yr 后会有几行？', '4 行', '同一个 id 在两张表中各有两行，单按 id 会两两组合。');
  demo('left', 'LEFT JOIN … ON …', '要保留所有人，就把 people 放在左边。可以用右表的非空键找出还没有分配声部的人。', pair,
    'SELECT p.name, r.role\nFROM people AS p\nLEFT JOIN parts AS r ON p.id = r.id\nORDER BY p.id;', 'Ana | Alto\nBo | NULL',
    '在 ORDER BY 前加 WHERE r.id IS NULL 会剩谁？', 'Bo', 'Bo 的编号 2 没匹配到声部，右表各列被填入 NULL。');
  demo('outer', 'FULL JOIN … ON …', '要同时找出没声部的人和没有对应歌手的声部，用 FULL JOIN。此例需要 SQLite 3.39 或更新版本。', pair,
    'SELECT p.name, r.role\nFROM people AS p\nFULL JOIN parts AS r ON p.id = r.id\nORDER BY COALESCE(p.id, r.id);', 'Ana | Alto\nBo | NULL\nNULL | Bass',
    '换成 RIGHT JOIN 后，哪一行会消失？', 'Bo | NULL', '右连接保留 parts 的全部记录。Bo 只在左边出现。');
  demo('natural', 'NATURAL JOIN', '两表只共享一个列名 id，所以 SQLite 自动用它连接。列名相同却含义不同的时候，手写 ON 更清楚。', pair,
    'SELECT name, role\nFROM people NATURAL JOIN parts;', 'Ana | Alto',
    '两张表如果都多了一列 city，会按什么匹配？', 'id 和 city 都要相等', '每一个同名列都会参与自然连接。');
  demo('subquery', 'WHERE x > (SELECT …)', '括号里的查询得到平均分，外层再选出高于平均分的记录。', scores,
    'SELECT score FROM marks\nWHERE score > (\n  SELECT AVG(score) FROM marks\n);', '5',
    '括号里的查询返回什么？', '4.5', '空值不参与平均，(4 + 5) ÷ 2 等于 4.5。');
  demo('in', 'IN (…)', '当子查询给出多个编号时，用 IN 判断当前编号是否在其中。', pair,
    'SELECT name FROM people\nWHERE id IN (SELECT id FROM parts);', 'Ana',
    '右边改成 IN (1, 2) 后会匹配几人？', '2 人', '只要当前编号与列表中的任意一个相等，就会通过。');
  demo('union', 'UNION', '把两份名单合在一起，同一个编号只保留一次。', sets,
    'SELECT id FROM a\nUNION\nSELECT id FROM b\nORDER BY id;', '1\n2\n3',
    '改用 UNION ALL 后有几行？', '4 行', '编号 2 出现两次，UNION ALL 两次都保留。');
  demo('intersect', 'INTERSECT', '找两张榜单里都有的编号。先比较编号，避免重名影响结果。', sets,
    'SELECT id FROM a\nINTERSECT\nSELECT id FROM b;', '2',
    '如果 b 只剩编号 3，会有几个结果？', '0 个', '第一份名单是 1 和 2，与只含 3 的名单没有交集。');
  demo('except', 'EXCEPT', '从第一份名单中去掉第二份已有的编号。', sets,
    'SELECT id FROM a\nEXCEPT\nSELECT id FROM b;', '1',
    '把 a 和 b 对调会得到什么？', '3', '只有编号 3 在 b 中出现且不在 a 中。');
  demo('group', 'GROUP BY …', '按队名分组，每队只返回一行，统计该队收到的评分次数。', groups,
    'SELECT team, COUNT(*)\nFROM votes GROUP BY team\nORDER BY team;', 'A | 2\nB | 1',
    '只写 SELECT COUNT(*) FROM votes 会得到什么？', '3', '没有分组时，所有评分一起统计。');
  demo('having', 'HAVING COUNT(*) …', '先按队名分组，再筛出收到至少两次评分的队。', groups,
    'SELECT team, AVG(score)\nFROM votes GROUP BY team\nHAVING COUNT(*) >= 2;', 'A | 3.0',
    '如果分组前先用 WHERE score >= 4 筛行，最后还剩几组？', '0 组', '预筛选后 A 和 B 各只剩一次评分，两个组都达不到两次。');
  demo('ratio', '1.0 * a / NULLIF(b, 0)', '先用 1.0 把分子变成实数，再把为零的分母换成 NULL。这样可以保留没有安打的记录。', 'stats(id, cost, hits) AS (\n  VALUES (1, 5, 2), (2, 8, 0)\n)',
    'SELECT id, 1.0 * cost / NULLIF(hits, 0)\nFROM stats ORDER BY id;', '1 | 2.5\n2 | NULL',
    '去掉 1.0 * 后，第一行的比率是多少？', '2', 'SQLite 对两个整数做除法会截掉小数部分。');

  // Designing. These are tiny analogues of the problem sets, not submissions.
  tableDemo('schema', 'CREATE TABLE …', 'ATL 里，旅客、航班和一次值机是三个概念。先说清一行代表什么，再看这张练习表有哪些列。', `CREATE TEMP TABLE demo_trip (
  id INTEGER PRIMARY KEY,
  destination TEXT NOT NULL
);
SELECT name, type
FROM pragma_table_info('demo_trip')
ORDER BY cid;`, 'id | INTEGER\ndestination | TEXT',
    '空表里还没有航班，能查出列名吗？', '能', '建表时就定义了列名和类型。表里有没有记录不影响结构。');
  demo('normal', '一份信息只存一处', 'Donuts 里，一种口味会出现在许多订单中。口味名称单独保存，订单明细只记录编号和数量。', "menu(id, flavor) AS (VALUES (7, 'Berry')),\nitems(receipt, item, qty) AS (\n  VALUES (11, 7, 2), (12, 7, 3)\n)",
    'SELECT receipt, flavor, qty\nFROM items JOIN menu\n  ON items.item = menu.id\nORDER BY receipt;', '11 | Berry | 2\n12 | Berry | 3',
    'Berry 改名时，要修改几行菜单记录？', '1 行', '两行明细都引用编号 7，名称只在菜单中保存一次。');
  tableDemo('create', 'CREATE TABLE 表名 (…)', '在 ATL 里建登机区表时，先写完所有列，再写表级约束。相邻项之间放逗号，最后一项后直接闭合括号。', `CREATE TEMP TABLE demo_gate (
  id INTEGER,
  name TEXT NOT NULL,
  PRIMARY KEY (id)
);
INSERT INTO demo_gate VALUES (1, 'A');
SELECT * FROM demo_gate;`, '1 | A',
    '把 PRIMARY KEY (id) 移到 name 列上面，还能建表吗？', '不能', '这里写的是表级主键。也可以把它写成列级约束 id INTEGER PRIMARY KEY，后面照常定义其他列。',
    {mistakes:[
      ['顺序错了', 'id INTEGER,\nPRIMARY KEY (id),\nname TEXT NOT NULL', '表级约束放到最后一列后面。'],
      ['逗号跟错了行', 'id INTEGER,\nname TEXT NOT NULL\nPRIMARY KEY (id),', '把末尾的逗号移到 name 行末。'],
      ['正确写法', 'id INTEGER,\nname TEXT NOT NULL,\nPRIMARY KEY (id)', '逗号用来分隔相邻两项。']
    ]});
  demo('types', 'typeof(x)', 'Donuts 里可以用整数保存数量，用文本保存口味。用 typeof 看实际值的存储类别。', '',
    "SELECT typeof(2),\n       typeof('Berry'),\n       typeof(2.5);", 'integer | text | real',
    "typeof('2') 返回什么？", 'text', '引号中的 2 是文本字面量，这个查询没有把它写入带亲和性的列。');
  tableDemo('affinity', 'handle TEXT, value NUMERIC', '在 Connect 里保存像 007 这样的用户名时，用 TEXT 保留前导零。比较同一条输入放进两种列后的结果。', `CREATE TEMP TABLE demo_profile (
  handle TEXT,
  value NUMERIC
);
INSERT INTO demo_profile
VALUES ('007', '007');
SELECT handle, value
FROM demo_profile;`, '007 | 7',
    'typeof(value) 会返回什么？', 'integer', 'NUMERIC 亲和性让可无损转换的数字文本优先按数值保存。');
  tableDemo('composite', 'PRIMARY KEY (a, b)', 'Connect 的双向好友关系只需记一次。让较小的编号放前面，再用复合主键避免重复配对。', `CREATE TEMP TABLE demo_pair (
  a INTEGER NOT NULL,
  b INTEGER NOT NULL,
  PRIMARY KEY (a, b),
  CHECK (a < b)
);
INSERT INTO demo_pair
VALUES (1, 2), (1, 3);
SELECT COUNT(*) FROM demo_pair;`, '2',
    '已经有 (1, 2)，再插入 (2, 1) 时，哪条约束会拦住它？', 'CHECK (a < b)', '复合主键只拦完全相同的组合。两列交换顺序后是另一对值，所以还要统一编号顺序。');
  tableDemo('constraints', 'NOT NULL UNIQUE', '以 Connect 的用户名为例，要求它不能是 NULL，也不能重复。把两个约束写在同一个列定义里。', `CREATE TEMP TABLE demo_login (
  username TEXT NOT NULL UNIQUE
);
INSERT INTO demo_login VALUES ('Ana');
INSERT OR IGNORE INTO demo_login
VALUES ('Ana'), (NULL), ('Bo');
SELECT username FROM demo_login
ORDER BY username;`, 'Ana\nBo',
    '只写 UNIQUE 时，SQLite 能插入两个 NULL 吗？', '能', 'UNIQUE 把不同的 NULL 视作彼此不同。NOT NULL 仍允许空字符串。示例中 OR IGNORE 会跳过违反约束的行，普通 INSERT 默认会报错。');
  tableDemo('check', 'CHECK (…) DEFAULT …', '在 Donuts 的订单明细里，数量要大于零。这个练习额外约定，省略数量时默认买 1 个。', `CREATE TEMP TABLE demo_basket (
  qty INTEGER NOT NULL
    CHECK (qty > 0) DEFAULT 1
);
INSERT INTO demo_basket DEFAULT VALUES;
SELECT qty FROM demo_basket;`, '1',
    '明确写入 NULL，会自动变成 1 吗？', '不会', '省略列时才使用默认值。这里明确给 NULL 会触发 NOT NULL，传 0 则违反 CHECK。');
  tableDemo('alter', 'ALTER TABLE …', '以 ATL 的练习表为例，改列名用 RENAME COLUMN。DROP TABLE 会移除整张表，示例只改临时表。', `CREATE TEMP TABLE demo_stop (
  label TEXT
);
ALTER TABLE temp.demo_stop
RENAME COLUMN label TO name;
SELECT name
FROM pragma_table_info('demo_stop');`, 'name',
    '把 label 改名为 name，会丢掉原有的值吗？', '不会', 'RENAME COLUMN 只更新列名。删除整张表的语法是 DROP TABLE 表名。');
})(NotebookKnowledge);
