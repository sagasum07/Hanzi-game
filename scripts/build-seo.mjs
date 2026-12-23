// 검색엔진용 정적 페이지를 만듭니다.
//   words/index.html          HSK 급수별 단어 목록 모음
//   words/hsk-1.html ~ hsk-6  급수별 단어 목록 (한자·병음·뜻)
//   guide/index.html, guide/* 문법·어휘 가이드 (원고: scripts/guides.mjs)와 단어 데이터 분석 글
//   sitemap.xml               검색엔진에 알려 줄 페이지 목록
// 단어 데이터(data*.js)를 바꾼 뒤에는 `npm run build:seo` 로 다시 만드세요.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
import { sentencePinyin } from './pinyin.mjs';
import { GUIDES, FALSE_FRIENDS } from './guides.mjs';

const SITE = 'https://www.zhongwenxuexi-app.com';
const TODAY = new Date().toISOString().slice(0, 10);

// 브라우저용 데이터 파일(const hsk1Words = [...])을 읽어서 급수별 단어 배열로
const dataCode = ['data.js', 'data_hsk3.js', 'data_hsk4.js', 'data_hsk5.js', 'data_hsk6.js']
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');
const wordsByLevel = vm.runInNewContext(
  `${dataCode}\n({ 1: hsk1Words, 2: hsk2Words, 3: hsk3Words, 4: hsk4Words, 5: hsk5Words, 6: hsk6Words })`
);

// 단어마다 직접 만든 예문: { 한자: [중국어, 병음, 해석, 단어 카드] }
const examplesByLevel = Object.fromEntries([1, 2, 3, 4, 5, 6]
  .map((l) => [l, JSON.parse(readFileSync(`examples/hsk${l}.json`, 'utf8'))]));

const LEVELS = {
  1: { name: '입문', plan: '3주', days: 20, total: 300,
    about: '중국어를 처음 시작하는 단계예요. 인사, 숫자, 가족, 시간처럼 일상에서 가장 자주 쓰는 기초 단어를 익히고, 아주 간단한 문장을 이해하고 말할 수 있게 됩니다.' },
  2: { name: '초급', plan: '2주', days: 14, total: 500,
    about: '간단한 일상 대화를 나눌 수 있는 단계예요. 날씨, 쇼핑, 교통, 음식처럼 생활과 가까운 주제의 단어가 늘어나고, 자기 생각을 짧게 표현할 수 있게 됩니다.' },
  3: { name: '중급', plan: '한 달', days: 30, total: 1000,
    about: '생활·학습·업무에서 기본적인 의사소통을 할 수 있는 단계예요. 감정을 나타내는 말과 문장을 이어 주는 접속사가 많아지고, 여행지에서 대부분의 상황에 대처할 수 있게 됩니다.' },
  4: { name: '고급', plan: '두 달', days: 60, total: 2000,
    about: '여러 주제에 대해 원어민과 비교적 자연스럽게 대화할 수 있는 단계예요. 추상적인 개념을 나타내는 단어와 2음절 동사·형용사가 본격적으로 나옵니다.' },
  5: { name: '심화', plan: '석 달', days: 90, total: 3600,
    about: '중국어 신문과 잡지를 읽고 영화나 드라마를 즐길 수 있는 단계예요. 사회, 경제, 문화와 관련된 어휘가 크게 늘어나고, 긴 글의 흐름을 따라갈 수 있게 됩니다.' },
  6: { name: '마스터', plan: '석 달', days: 90, total: 5400,
    about: '중국어로 된 정보를 쉽게 이해하고 자신의 의견을 유창하게 표현할 수 있는 최상위 단계예요. 성어(사자성어)와 문어체 표현이 많이 나옵니다.' },
};

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page({ path, title, description, body, jsonLd, type = 'website' }) {
  const url = `${SITE}${path}`;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="中文学习">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/og-image.png">
  <link rel="icon" href="/favicon.png">
  <link rel="stylesheet" href="/pages.css">
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
  <!-- adsense:start (웹사이트 전용 — 앱용 파일을 만들 때 scripts/build-web.mjs 가 자동으로 제거) -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8544888666744598" crossorigin="anonymous"></script>
  <!-- adsense:end -->
</head>
<body>
  <header class="site-header">
    <a class="brand" href="/">中文学习</a>
    <nav>
      <a href="/words">단어 목록</a>
      <a href="/guide">학습 가이드</a>
      <a class="nav-about" href="/about">소개</a>
      <a class="nav-cta" href="/">게임 시작</a>
    </nav>
  </header>
  <main>
${body}
  </main>
  <footer class="site-footer">
    <p><a href="/">中文学习</a> · <a href="/words">HSK 단어 목록</a> · <a href="/guide">학습 가이드</a> · <a href="/about">소개</a> · <a href="/privacy">개인정보처리방침</a></p>
    <p>문의: <a href="mailto:sagasum07@gmail.com">sagasum07@gmail.com</a></p>
  </footer>
</body>
</html>
`;
}

function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
  };
}

mkdirSync('words', { recursive: true });

// ---------- 급수별 단어 목록 ----------
for (const level of [1, 2, 3, 4, 5, 6]) {
  const info = LEVELS[level];
  const words = wordsByLevel[level];
  const perDay = Math.round(words.length / info.days);
  const rows = words.map((w, i) => {
    const ex = examplesByLevel[level][w.hanzi];
    const exHtml = ex ? `<div class="word-ex"><span class="zh" lang="zh-CN">${esc(ex[0])}</span> <span class="py">${esc(ex[1])}</span><br>${esc(ex[2])}</div>` : '';
    return `        <tr><td class="num">${i + 1}</td><td class="hanzi" lang="zh-CN">${esc(w.hanzi)}</td><td class="pinyin">${esc(w.pinyin)}</td><td>${esc(w.meaning)}${exHtml}</td></tr>`;
  }).join('\n');
  const levelNav = [1, 2, 3, 4, 5, 6].map((l) => (l === level
    ? `<span class="level-chip current">${l}급</span>`
    : `<a class="level-chip" href="/words/hsk-${l}">${l}급</a>`)).join('');
  const sample = words.slice(0, 5).map((w) => w.hanzi).join(', ');

  const body = `    <nav class="breadcrumb"><a href="/">홈</a> › <a href="/words">HSK 단어 목록</a> › HSK ${level}급</nav>
    <h1>HSK ${level}급 단어 ${words.length}개 <small>병음·뜻·예문 총정리</small></h1>
    <div class="level-nav">${levelNav}</div>
    <section class="intro">
      <p>${info.about}</p>
      <p>HSK ${level}급(${info.name})을 준비하려면 HSK 3.0 기준 누적 ${info.total.toLocaleString()}개 단어를 알아야 해요. 이 페이지에는 <strong>${level}급에서 새로 배우는 단어 ${words.length}개</strong>를 병음 알파벳 순서로 정리하고, 단어마다 예문을 하나씩 붙였습니다. (예: ${esc(sample)} …)</p>
      <ul class="stats">
        <li><strong>${words.length}개</strong><span>${level}급 새 단어</span></li>
        <li><strong>${info.plan}</strong><span>학습 플랜</span></li>
        <li><strong>하루 약 ${perDay}개</strong><span>${info.days}일 기준</span></li>
      </ul>
      <a class="cta" href="/">🎮 中文学习에서 ${info.plan} 플랜으로 외우기</a>
      <p class="hint">게임에서는 하루 분량의 단어를 공부한 뒤 퀴즈로 확인하고, 틀린 단어는 오답 노트에, 외우고 싶은 단어는 나의 단어장에 모을 수 있어요. 단어마다 중국어 발음도 들을 수 있습니다.</p>
    </section>
    <section>
      <h2>HSK ${level}급 단어 목록</h2>
      <div class="table-wrap">
      <table class="word-table">
        <thead><tr><th class="num">번호</th><th>한자</th><th>병음</th><th>뜻과 예문</th></tr></thead>
        <tbody>
${rows}
        </tbody>
      </table>
      </div>
    </section>
    <section class="next">
      <h2>다른 급수 단어 보기</h2>
      <div class="level-nav">${levelNav}</div>
      <p>단어를 문장으로 엮는 법이 궁금하다면 <a href="/guide">학습 가이드</a>에서 어순과 문법을 확인해 보세요.</p>
    </section>`;

  writeFileSync(`words/hsk-${level}.html`, page({
    path: `/words/hsk-${level}`,
    title: `HSK ${level}급 단어 ${words.length}개 총정리 (병음·뜻·예문) | 中文学习`,
    description: `HSK ${level}급(${info.name}) 필수 단어 ${words.length}개를 한자·병음·한국어 뜻과 예문으로 정리했어요. ${info.plan} 학습 플랜과 퀴즈 게임으로 무료로 외워 보세요.`,
    body,
    jsonLd: breadcrumbLd([['홈', '/'], ['HSK 단어 목록', '/words'], [`HSK ${level}급`, `/words/hsk-${level}`]]),
  }));
  console.log(`words/hsk-${level}.html  (${words.length}개)`);
}

// ---------- 단어 목록 모음 ----------
const cards = [1, 2, 3, 4, 5, 6].map((level) => {
  const info = LEVELS[level];
  const words = wordsByLevel[level];
  return `      <a class="level-card" href="/words/hsk-${level}">
        <span class="level-badge">HSK ${level}급</span>
        <strong>${info.name}</strong>
        <span>새 단어 ${words.length}개 · ${info.plan} 플랜</span>
        <span class="sample" lang="zh-CN">${words.slice(0, 4).map((w) => esc(w.hanzi)).join(' · ')}</span>
      </a>`;
}).join('\n');
const totalWords = [1, 2, 3, 4, 5, 6].reduce((n, l) => n + wordsByLevel[l].length, 0);

writeFileSync('words/index.html', page({
  path: '/words',
  title: 'HSK 1~6급 단어 목록 총정리 (병음·뜻) | 中文学习',
  description: `HSK 1급부터 6급까지 필수 단어 ${totalWords.toLocaleString()}개를 급수별로 한자·병음·한국어 뜻과 함께 정리했어요. 급수를 골라 단어를 확인하고 게임으로 외워 보세요.`,
  body: `    <nav class="breadcrumb"><a href="/">홈</a> › HSK 단어 목록</nav>
    <h1>HSK 1~6급 단어 목록 <small>${totalWords.toLocaleString()}개</small></h1>
    <section class="intro">
      <p>HSK(汉语水平考试)는 중국어 능력을 평가하는 대표적인 시험이에요. 급수가 올라갈수록 알아야 할 단어가 늘어나서, 2026년 12월부터 시행되는 HSK 3.0 기준으로 6급까지 누적 5,400개 단어를 익히게 됩니다.</p>
      <p>단어 목록은 中外语言交流合作中心이 발표한 《HSK考试大纲》(2025년 11월 발표) 词汇大纲을 따르며, 같은 급수 안에서 글자가 같은 단어는 한 항목으로 묶었어요.</p>
      <p>아래에서 급수를 고르면 그 급수에서 새로 배우는 단어를 한자·병음·뜻과 함께 볼 수 있어요. 목록을 훑어본 뒤 <a href="/">中文学习 게임</a>에서 하루 분량씩 퀴즈로 외워 보세요.</p>
    </section>
    <div class="level-grid">
${cards}
    </div>`,
  jsonLd: breadcrumbLd([['홈', '/'], ['HSK 단어 목록', '/words']]),
}));
console.log('words/index.html');

// ---------- 학습 가이드 ----------
mkdirSync('guide', { recursive: true });
const ZH_RUN = /[\u4e00-\u9fff][\u4e00-\u9fff，。！？、：；“”…\s]*[\u4e00-\u9fff。！？]|[\u4e00-\u9fff]/g;
const zh = (s) => `<span lang="zh-CN">${esc(s)}</span>`;
// 한국어 글 속의 중국어 부분에 lang 표시 (이미 태그가 있는 HTML 은 태그 밖의 글자만)
const mark = (html) => html.split(/(<span lang="zh-CN">.*?<\/span>|<[^>]+>)/)
  .map((part) => (part.startsWith('<') ? part : part.replace(ZH_RUN, (m) => `<span lang="zh-CN">${m}</span>`))).join('');
const zhWithPinyin = (s) => `<span class="zh" lang="zh-CN">${esc(s)}</span><span class="py">${esc(sentencePinyin(s))}</span>`;
const exList = (items) => `<ul class="ex-list">${items.map(([c, k, badge]) => `<li>${zhWithPinyin(c)}<span class="ko">${esc(k)}${badge ? ` <em>${badge}</em>` : ''}</span></li>`).join('')}</ul>`;

function block([kind, a, b]) {
  if (kind === 'h2') return `<h2>${mark(esc(a))}</h2>`;
  if (kind === 'p') return `<p>${mark(a)}</p>`;
  if (kind === 'ex') return exList(a);
  if (kind === 'table') {
    return `<div class="table-wrap"><table class="guide-table"><thead><tr>${a.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.map((r) => `<tr>${r.map((c) => `<td>${mark(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (kind === 'wrong') {
    return `<ul class="wrong-list">${a.map(([x, o, why]) => `<li><p class="bad"><b>틀림</b> ${zh(x)}</p><p class="good"><b>맞음</b> ${zh(o)}</p><p class="why">${mark(esc(why))}</p></li>`).join('')}</ul>`;
  }
  if (kind === 'quiz') {
    return `<h2>확인 문제</h2><ol class="quiz-list">${a.map(([q, ans, why]) => `<li><p>${mark(esc(q))}</p><details><summary>정답 보기</summary><p>${zhWithPinyin(ans)}</p><p class="why">${mark(esc(why))}</p></details></li>`).join('')}</ol>`;
  }
  throw new Error(`알 수 없는 블록: ${kind}`);
}

// 예문 데이터에서 이 문법이 실제로 쓰인 문장: 1~4급에서 급수마다 두 개씩, 짧은 문장부터
function moreExamples(test) {
  return [1, 2, 3, 4].flatMap((l) => {
    const seen = new Set();
    return Object.values(examplesByLevel[l])
      .map(([c, , k, tiles]) => ({ zh: c, ko: k, tiles }))
      .filter((e) => e.tiles.length >= 3 && test(e) && !seen.has(e.zh) && seen.add(e.zh))
      .sort((x, y) => x.zh.length - y.zh.length).slice(0, 2)
      .map((e) => [e.zh, e.ko, `HSK ${l}급`]);
  });
}

const allWords = [1, 2, 3, 4, 5, 6].flatMap((l) => wordsByLevel[l].map((w) => ({ ...w, level: l, chars: Array.from(w.hanzi) })));
const pct = (n, d) => `${Math.round((n / d) * 100)}%`;

// 글 1: 한자어와 뜻이 다른 단어
const friendRows = FALSE_FRIENDS.map(([w, sound, koMean, zhMean, say]) => {
  const hit = allWords.find((x) => x.hanzi === w);
  return `<tr><td class="hanzi" lang="zh-CN">${w}</td><td>${sound}<br><small>${koMean}</small></td><td><strong>${zhMean}</strong>${hit ? `<br><small>HSK ${hit.level}급</small>` : ''}</td><td>${mark(esc(say))}</td></tr>`;
}).join('');
const friendExamples = FALSE_FRIENDS.flatMap(([w]) => {
  const hit = allWords.find((x) => x.hanzi === w);
  const ex = hit && examplesByLevel[hit.level][w];
  return ex ? [[ex[0], ex[2], w]] : [];
}).slice(0, 10);

// 글 2: 단어 데이터 분석
const byLen = (l) => { const ws = wordsByLevel[l]; const n = (k) => ws.filter((w) => Array.from(w.hanzi).length === k).length; return [n(1), n(2), ws.length - n(1) - n(2), ws.length]; };
const charCount = new Map();
allWords.forEach((w) => new Set(w.chars.filter((c) => /[\u4e00-\u9fff]/.test(c))).forEach((c) => charCount.set(c, [...(charCount.get(c) || []), w])));
const topChars = [...charCount].sort((a, b) => b[1].length - a[1].length).slice(0, 20);
const known = new Set();
const reuse = [1, 2, 3, 4, 5, 6].map((l) => {
  const ws = wordsByLevel[l].map((w) => Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c)));
  const covered = ws.filter((c) => c.every((x) => known.has(x))).length;
  const before = known.size;
  ws.flat().forEach((c) => known.add(c));
  return { l, total: ws.length, covered, fresh: known.size - before, sum: known.size };
});
const twoSyl = allWords.filter((w) => w.chars.length === 2).length;
const top100 = new Set([...charCount].sort((a, b) => b[1].length - a[1].length).slice(0, 100).map(([c]) => c));
const withTop100 = allWords.filter((w) => w.chars.some((c) => top100.has(c))).length;

const DATA_GUIDES = [
  {
    slug: 'false-friends', cat: '어휘', updated: '2026-12-22',
    title: `한국 한자어와 뜻이 다른 중국어 단어 ${FALSE_FRIENDS.length}개`,
    desc: '汽车는 기차가 아니라 자동차, 新闻은 신문이 아니라 뉴스. 한국인이 특히 속기 쉬운 단어를 HSK 급수와 예문으로 정리했어요.',
    html: `<p>한국어 단어의 상당수가 한자어라서 한국인은 중국어 단어를 외울 때 유리합니다. 문제는 <strong>글자는 같은데 뜻이 달라진 단어</strong>예요. 처음 보는 단어보다 “아는 것 같은” 단어에서 실수가 나옵니다.</p>
<p>아래 표는 한국 한자음으로 읽었을 때 다른 뜻이 떠오르는 단어를 모은 것입니다. 맨 오른쪽 칸에는 한국어에서 떠올린 바로 그 뜻을 중국어로 말하려면 무엇을 써야 하는지 적었어요.</p>
<div class="table-wrap"><table class="guide-table"><thead><tr><th>단어</th><th>한국어로 읽으면</th><th>중국어 뜻</th><th>한국어 뜻을 말하려면</th></tr></thead><tbody>${friendRows}</tbody></table></div>
<h2>문장으로 확인하기</h2>
${exList(friendExamples)}
<h2>외우는 요령</h2>
<p>한 쌍으로 묶어 외우는 방법이 가장 확실합니다. ${mark('汽车(자동차)와 火车(기차), 新闻(뉴스)과 报纸(신문), 作业(숙제)와 工作(일)')}처럼 “헷갈리는 상대”까지 함께 카드로 만들어 두세요. ${mark('放心(안심하다)과 小心(조심하다)')}은 心 앞의 글자를 풀어 보면 기억하기 쉽습니다. 마음을 내려놓으면(放) 안심, 마음을 작게 졸이면(小) 조심이에요.</p>
<p>반대로 ${mark('学生(학생), 图书馆(도서관), 准备(준비)')}처럼 뜻이 거의 같은 단어도 아주 많습니다. 한자어 지식은 버리지 말고, 이 표의 단어만 예외로 기억하면 됩니다.</p>`,
  },
  {
    slug: 'hsk-word-data', cat: '학습법', updated: '2026-12-22',
    title: `HSK 3.0 단어 ${allWords.length.toLocaleString()}개를 글자 단위로 세어 봤어요`,
    desc: `급수별 음절 수, 가장 많이 나오는 한자 20개, 이미 배운 글자로만 된 단어의 비율까지. 직접 센 숫자로 보는 단어 외우기 순서.`,
    html: `<p>中文学习에 들어 있는 HSK 3.0 1~6급 단어 ${allWords.length.toLocaleString()}개를 글자 단위로 나누어 세어 봤습니다. “6급까지 5천 개가 넘는 단어를 외워야 한다”는 말은 막막하지만, <strong>글자로 세면 서로 다른 한자는 ${charCount.size.toLocaleString()}개</strong>예요.</p>
<h2>1. 넷 중 셋은 두 글자 단어</h2>
<p>전체의 ${pct(twoSyl, allWords.length)}인 ${twoSyl.toLocaleString()}개가 두 글자입니다. 급수가 올라갈수록 비율이 높아져요. 1급에서는 한 글자 단어를 통째로 외워야 하지만, 뒤로 갈수록 “아는 글자 + 아는 글자” 조합이 됩니다.</p>
<div class="table-wrap"><table class="guide-table"><thead><tr><th>급수</th><th>한 글자</th><th>두 글자</th><th>세 글자 이상</th><th>두 글자 비율</th></tr></thead><tbody>${[1, 2, 3, 4, 5, 6].map((l) => { const [a, b, c, t] = byLen(l); return `<tr><td><a href="/words/hsk-${l}">${l}급</a></td><td>${a}</td><td>${b.toLocaleString()}</td><td>${c}</td><td>${pct(b, t)}</td></tr>`; }).join('')}</tbody></table></div>
<h2>2. 이미 아는 글자로만 된 단어가 점점 늘어난다</h2>
<p>앞 급수까지 나온 한자를 모두 안다고 할 때, 다음 급수의 새 단어 가운데 <strong>새 글자가 하나도 없는 단어</strong>가 얼마나 되는지 세었습니다.</p>
<div class="table-wrap"><table class="guide-table"><thead><tr><th>급수</th><th>새 단어</th><th>아는 글자로만 된 단어</th><th>비율</th><th>새로 나오는 글자</th></tr></thead><tbody>${reuse.slice(1).map((r) => `<tr><td>${r.l}급</td><td>${r.total.toLocaleString()}</td><td>${r.covered.toLocaleString()}</td><td>${pct(r.covered, r.total)}</td><td>${r.fresh}</td></tr>`).join('')}</tbody></table></div>
<p>6급 새 단어 ${reuse[5].total.toLocaleString()}개 가운데 ${reuse[5].covered.toLocaleString()}개(${pct(reuse[5].covered, reuse[5].total)})는 5급까지 나온 글자의 조합입니다. 낮은 급수의 단어를 뜻만 외우지 않고 글자 하나하나의 뜻까지 챙겨 두면 높은 급수에서 이득을 봅니다.</p>
<h2>3. 가장 많은 단어에 들어 있는 한자 20개</h2>
<div class="table-wrap"><table class="guide-table"><thead><tr><th>한자</th><th>단어 수</th><th>이런 단어에 나와요</th></tr></thead><tbody>${topChars.map(([c, ws]) => `<tr><td class="hanzi" lang="zh-CN">${c}</td><td>${ws.length}개</td><td>${ws.filter((w) => w.chars.length === 2).slice(0, 4).map((w) => `${zh(w.hanzi)} ${esc(w.meaning.split(/[,(/]/)[0].trim())}`).join(' · ')}</td></tr>`).join('')}</tbody></table></div>
<p>가장 많이 나오는 한자 100개 중 하나라도 들어 있는 단어가 전체의 ${pct(withTop100, allWords.length)}입니다.</p>
<h2>이 숫자로 공부 순서를 정한다면</h2>
<ul><li><strong>1·2급</strong>은 한 글자 단어가 많으니 발음과 글자 모양에 시간을 쓰세요. 여기서 익힌 글자가 뒤에서 계속 다시 나옵니다.</li><li><strong>3·4급</strong>부터는 새 단어를 볼 때 글자를 나눠 보세요. 아는 글자가 있으면 뜻을 먼저 짐작한 다음 확인합니다.</li><li><strong>5·6급</strong>은 같은 글자가 든 단어끼리 묶어서 복습하면 부담이 줄어듭니다.</li></ul>
<h2>어떻게 세었나요</h2>
<p>이 사이트의 <a href="/words">급수별 단어 목록</a>을 그대로 사용했습니다. 여러 급수에 나오는 같은 글자의 단어는 급수마다 한 번씩 세었고, 한 단어에 같은 한자가 두 번 나오면 한 번으로 쳤어요. “아는 글자”는 앞 급수 단어에 한 번이라도 나온 글자라는 뜻이고, 글자를 안다고 해서 단어의 뜻을 항상 짐작할 수 있는 것은 아닙니다.</p>`,
  },
];

const allGuides = [...GUIDES, ...DATA_GUIDES];
allGuides.forEach((g, i) => {
  const path = `/guide/${g.slug}`;
  let inner = g.html;
  if (!inner) {
    const more = g.more ? moreExamples(g.more) : [];
    inner = g.body.map(block).join('\n')
      + (more.length ? `\n<h2>HSK 단어 예문에서 더 보기</h2>\n<p>中文学习의 급수별 단어 예문 가운데 이 표현이 쓰인 문장이에요.</p>\n${exList(more)}` : '');
  }
  const next = [allGuides[(i + 1) % allGuides.length], allGuides[(i + 2) % allGuides.length], allGuides[(i + 3) % allGuides.length]];
  const [y, m, d] = g.updated.split('-').map(Number);
  writeFileSync(`guide/${g.slug}.html`, page({
    path, type: 'article',
    title: `${g.title} | 中文学习`,
    description: g.desc,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Article', headline: g.title, description: g.desc, inLanguage: 'ko', datePublished: g.updated, dateModified: g.updated, mainEntityOfPage: `${SITE}${path}`, author: { '@type': 'Organization', name: '中文学习', url: `${SITE}/about` }, publisher: { '@type': 'Organization', name: '中文学习' } },
        breadcrumbLd([['홈', '/'], ['학습 가이드', '/guide'], [g.title, path]]),
      ],
    },
    body: `    <nav class="breadcrumb"><a href="/">홈</a> › <a href="/guide">학습 가이드</a> › ${g.cat}</nav>
    <article class="guide">
    <h1>${mark(esc(g.title))}</h1>
    <p class="byline">中文学习 · ${y}년 ${m}월 ${d}일 수정</p>
${inner}
    <p class="report">틀린 내용이나 더 궁금한 점이 있으면 <a href="mailto:sagasum07@gmail.com">메일</a>로 알려 주세요. 확인해서 고치겠습니다.</p>
    </article>
    <section class="next">
      <h2>이어서 읽기</h2>
      <div class="guide-grid">${next.map(guideCard).join('')}</div>
    </section>`,
  }));
});
function guideCard(g) {
  return `<a class="guide-card" href="/guide/${g.slug}"><strong>${mark(esc(g.title))}</strong><span>${mark(esc(g.desc))}</span></a>`;
}
writeFileSync('guide/index.html', page({
  path: '/guide',
  title: '중국어 학습 가이드: 한국인이 헷갈리는 문법과 어휘 | 中文学习',
  description: `了, 把, 是…的부터 한자어와 뜻이 다른 단어까지. 한국인 학습자가 자주 틀리는 중국어 문법과 어휘를 예문·확인 문제와 함께 정리한 글 ${allGuides.length}편.`,
  jsonLd: breadcrumbLd([['홈', '/'], ['학습 가이드', '/guide']]),
  body: `    <nav class="breadcrumb"><a href="/">홈</a> › 학습 가이드</nav>
    <h1>중국어 학습 가이드 <small>한국인이 헷갈리는 문법과 어휘 ${allGuides.length}편</small></h1>
    <section class="intro"><p>한국어로 생각하고 중국어로 옮길 때 자주 막히는 지점을 하나씩 다룹니다. 글마다 병음이 달린 예문, 틀리기 쉬운 문장과 이유, 확인 문제가 있어요.</p></section>
${['문법', '어휘', '학습법'].map((c) => `    <h2>${c}</h2>\n    <div class="guide-grid">${allGuides.filter((g) => g.cat === c).map(guideCard).join('')}</div>`).join('\n')}`,
}));
console.log(`guide/  (${allGuides.length}편)`);

// ---------- 사이트맵 ----------
const paths = ['/', '/words', ...[1, 2, 3, 4, 5, 6].map((l) => `/words/hsk-${l}`), '/guide', '/about', '/privacy'];
const urls = [...paths.map((p) => [p, TODAY]), ...allGuides.map((g) => [`/guide/${g.slug}`, g.updated])];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, d]) => `  <url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log('sitemap.xml');
