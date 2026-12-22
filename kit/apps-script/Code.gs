// 카드 문자 자동 가계부 (스프레드시트에 붙는 Apps Script 하나로 끝)
// 시트 탭 4개: '수신함'(문자가 쌓임), '가계부'(정리된 지출), '현황판'(설정과 한마디), '원장'(통장, 카드 모든 돈 흐름)
// 처음 한 번: makeKey() 실행 → 웹 앱으로 배포 → showLinks() 실행해서 주소 확인 → installTrigger() 실행

const TZ = 'Asia/Seoul';
const SS = () => SpreadsheetApp.getActiveSpreadsheet();

// ───────── 웹 앱 입구 ─────────
// 화면(GitHub 페이지 등)이 숫자를 받아 갈 때: ?k=열쇠&mode=data
// 동기화 버튼: ?k=열쇠&mode=sync
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!keyOk_(p.k)) return ContentService.createTextOutput('열 수 없음');
  if (p.mode === 'sync') return json_(syncSms_());
  return json_(vm_());
}

// 아이폰 단축어가 문자를 보낼 때: POST { key, from, text }
function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput('bad'); }
  if (!keyOk_(d.key)) return ContentService.createTextOutput('no');
  sheet_('수신함').appendRow([new Date(), d.from || d.sender || '', d.text || '', '']);
  return ContentService.createTextOutput('ok');
}

function keyOk_(k) {
  const key = PropertiesService.getScriptProperties().getProperty('VIEW_KEY');
  return !!key && k === key;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_(name) {
  const sh = SS().getSheetByName(name);
  if (!sh) throw new Error("'" + name + "' 탭이 없어");
  return sh;
}

// ───────── 처음 설정용 ─────────
function makeKey() {
  const key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  PropertiesService.getScriptProperties().setProperty('VIEW_KEY', key);
  Logger.log('열쇠를 만들었어. 웹 앱으로 배포한 뒤 showLinks()를 실행해.');
}
function showLinks() {
  const key = PropertiesService.getScriptProperties().getProperty('VIEW_KEY');
  const url = ScriptApp.getService().getUrl();
  Logger.log('화면에 넣을 주소: ' + url + '?k=' + key);
  Logger.log('단축어 URL: ' + url + '   단축어 key 값: ' + key);
  Logger.log('이 주소와 열쇠는 남에게 보내지 말 것');
}
// 10분마다 문자 → 가계부 자동 정리 (버튼을 안 눌러도 돌게)
function installTrigger() {
  ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'syncSms_'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('syncSms_').timeBased().everyMinutes(10).create();
  Logger.log('10분마다 정리하도록 걸었어.');
}

// ───────── 날짜 도구 ─────────
function isoOf_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  const m = String(v || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}
function iso_(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10); }
function add_(s, n) { const t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function diff_(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
function ymd_(s) { return s.split('-').map(Number); }
function lastDay_(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function md_(s) { return Number(s.slice(5, 7)) + '/' + Number(s.slice(8)); }
function num_(v) { const n = Number(String(v == null ? '' : v).replace(/[^0-9.-]/g, '')); return isFinite(n) ? n : 0; }
// y년 m월 d일, 그 달에 d일이 없으면 말일
function clampDay_(y, m, d) { const t = new Date(Date.UTC(y, m - 1, 1)); const yy = t.getUTCFullYear(), mm = t.getUTCMonth() + 1; return iso_(yy, mm, Math.min(d, lastDay_(yy, mm))); }

// ───────── 시트 읽기 ─────────
function readLedger_() {
  const sh = sheet_('가계부'); const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 6).getValues().map(function (v) {
    return { date: isoOf_(v[0]), cat: String(v[1] || '').trim(), sub: String(v[2] || '').trim(), amount: num_(v[3]), card: String(v[4] || '').trim(), memo: String(v[5] || '').trim() };
  }).filter(function (r) { return r.date && r.amount; }).concat(splits_());
}

// 더치페이: 원장 H칸 '정산' + I칸 분류가 있는 입금은 그 분류 지출에서 뺀다 (가계부에 마이너스 줄처럼)
function splits_() {
  const sh = SS().getSheetByName('원장'); if (!sh) return [];
  const n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 11).getValues().filter(function (v) { return String(v[7]).trim() === '정산' && String(v[3]).trim() === '입' && String(v[8]).trim(); })
    .map(function (v) { const c = String(v[8]).split('›'); return { date: isoOf_(v[0]), cat: c[0].trim(), sub: (c[1] || '').trim(), amount: -num_(v[4]), card: '', memo: (String(v[10] || '').trim() || String(v[6] || '').trim()) + ' (친구 몫)', split: true }; })
    .filter(function (r) { return r.date && r.amount; });
}

// 현황판: A칸 이름, B칸 값, C·D·E 칸 추가 정보
function readBoard_() {
  const sh = sheet_('현황판'); const n = sh.getLastRow();
  const vals = n ? sh.getRange(1, 1, n, 5).getValues() : [];
  const get = function (k) { const r = vals.filter(function (v) { return String(v[0]).trim() === k; })[0]; return r ? r[1] : ''; };
  const pre = function (p) { return vals.filter(function (v) { return String(v[0]).trim().indexOf(p) === 0; }); };
  return {
    talk: String(get('한마디') || ''),
    checks: String(get('확인할 것') || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean),
    salary: num_(get('월급')), payday: num_(get('월급날')) || 25, fixed: num_(get('고정비')),
    cards: pre('카드 ').map(function (v) { const st = num_(v[2]) || 1; return { name: String(v[0]).trim().slice(3).trim(), due: num_(v[1]), start: st, back: num_(v[3]) || (st === 1 ? 1 : 2) }; }).filter(function (c) { return c.name && c.due; }),
    limits: pre('한도 ').map(function (v) { return { group: String(v[0]).trim().slice(3).trim(), limit: num_(v[1]) }; }).filter(function (x) { return x.group && x.limit > 0; }),
    fixeds: pre('고정 ').map(function (v) { return { name: String(v[0]).trim().slice(3).trim(), amount: num_(v[1]), card: String(v[2] || '').trim(), day: num_(v[3]) }; })
      .filter(function (f) { return f.name && f.amount > 0 && f.day >= 1 && f.day <= 31; }),
    subs: pre('구독 ').map(function (v) { return { name: String(v[0]).trim().slice(3).trim(), amount: num_(v[1]), card: String(v[2] || '').trim(), freq: String(v[3] || '').trim(), last: isoOf_(v[4]) }; })
      .filter(function (s) { return s.amount > 0 && s.last && ['매월', '매주', '매년'].indexOf(s.freq) >= 0; }),
    me: String(get('내 이름') || '').trim(), main: String(get('주거래') || '').trim(),
    rename: pre('통장이름 ').map(function (v) { return [String(v[0]).trim().slice(5).trim(), String(v[1] || '').trim()]; }).filter(function (x) { return x[0] && x[1]; }),
    checks2: pre('체크 ').map(function (v) { return [String(v[0]).trim().slice(3).trim(), String(v[1] || '').trim()]; }).filter(function (x) { return x[0]; }),
    bs: vals.filter(function (v) { return /^(자산|부채|전세) /.test(String(v[0]).trim()) && num_(v[1]) > 0; }).map(function (v) { const a = String(v[0]).trim(); return [a.slice(0, 2), a.slice(3).trim(), num_(v[1])]; }),
    rules: pre('규칙 ').map(function (v) { return { word: String(v[0]).trim().slice(3).trim(), cat: String(v[1] || '').trim(), sub: String(v[2] || '').trim() }; }).filter(function (r) { return r.word && r.cat; })
  };
}

// ───────── 화면에 줄 숫자 ─────────
function vm_() {
  const L = readLedger_(); const B = readBoard_();
  if (!B.fixed) B.fixed = B.fixeds.reduce(function (s, f) { return s + f.amount; }, 0);   // 고정비 칸이 비면 '고정 ○○' 줄 합계
  const t = isoOf_(new Date()); const ym = ymd_(t); const y = ym[0], m = ym[1], d = ym[2];
  const nDays = lastDay_(y, m); const mo = t.slice(0, 7);
  const limitOf = {}; B.limits.forEach(function (x) { limitOf[x.group] = x.limit; });
  const groupOf = function (r) { return r.cat || '미분류'; };

  // 월급 기간: 지난 월급날 ~ 다음 월급날 하루 전
  const pd = B.payday;
  let next = clampDay_(y, m, pd); if (next <= t) next = clampDay_(y, m + 1, pd);
  const nm = ymd_(next); const prev = clampDay_(nm[0], nm[1] - 1, pd);
  const end = add_(next, -1); const daysLeft = Math.max(1, diff_(t, end) + 1);

  // 구독 예정 (오늘부터 두 달)
  const horizon = add_(t, 62); const plan = [];
  B.subs.forEach(function (s) {
    if (s.freq === '매주') { let dd = s.last; for (let k = 0; k < 80 && dd <= horizon; k++) { if (dd >= t) plan.push({ date: dd, name: s.name, amount: s.amount, card: s.card }); dd = add_(dd, 7); } }
    else { const l = ymd_(s.last); const step = s.freq === '매년' ? 12 : 1;
      for (let k = step; k <= 36; k += step) { const dd = clampDay_(l[0], l[1] + k, l[2]); if (dd > horizon) break; if (dd >= t) plan.push({ date: dd, name: s.name, amount: s.amount, card: s.card }); } }
  });
  plan.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : b.amount - a.amount; });
  // 고정비 예정 (화면 표시용. 쓸 수 있는 돈 계산은 위 '고정비' 합계로 이미 뺌)
  const fixPlan = [];
  B.fixeds.forEach(function (f) { for (let k = 0; k <= 2; k++) { const dd = clampDay_(y, m + k, f.day); if (dd >= t && dd <= horizon) fixPlan.push({ date: dd, name: f.name, amount: f.amount, card: f.card, kind: '고정비' }); } });
  const allPlan = plan.map(function (p) { return { date: p.date, name: p.name, amount: p.amount, card: p.card, kind: '구독' }; }).concat(fixPlan)
    .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : b.amount - a.amount; });
  const subsLeft = plan.filter(function (p) { return p.date <= end; }).reduce(function (s, p) { return s + p.amount; }, 0);

  // 이번 월급 기간에 쓴 돈 → 쓸 수 있는 돈
  const spentPeriod = L.filter(function (r) { return r.date >= prev && r.date <= t; }).reduce(function (s, r) { return s + r.amount; }, 0);
  const budget = B.salary - B.fixed - spentPeriod - subsLeft;
  const perDay = budget > 0 ? Math.floor(budget / daysLeft / 100) * 100 : 0;

  // 카드값: 카드마다 사용 기간(시작일 ~ 다음 달 시작일 하루 전)을 결제일에 맞춰 묶음
  const cards = [];
  B.cards.forEach(function (c) {
    for (let k = 0; k <= 2; k++) {
      const due = clampDay_(y, m + k, c.due); if (due < t) continue;
      const dm = ymd_(due);
      // 이용기간: 결제달에서 back달 전 start일 ~ 그다음 달 start일 하루 전 (카드사 앱 '이용기간'과 꼭 맞출 것)
      // 예) 결제 10일, 시작 27, back 2 = 전전월 27일~전월 26일 / 결제 12일, 시작 1, back 1 = 전월 1일~말일
      const from = clampDay_(dm[0], dm[1] - c.back, c.start);
      const to = add_(clampDay_(dm[0], dm[1] - c.back + 1, c.start), -1);
      if (from > t) continue;
      const amt = L.filter(function (r) { return r.card === c.name && r.date >= from && r.date <= to && r.date <= t; }).reduce(function (s, r) { return s + r.amount; }, 0);
      if (amt > 0) cards.push({ name: c.name, due: md_(due), dday: diff_(t, due), amount: amt });
    }
  });

  // 항목별 한도 (이번 달)
  const daysLeftMonth = nDays - d + 1;
  const cats = B.limits.map(function (x) {
    const spent = L.filter(function (r) { return r.date.slice(0, 7) === mo && groupOf(r) === x.group; }).reduce(function (s, r) { return s + r.amount; }, 0);
    const left = x.limit - spent;
    return { group: x.group, spent: spent, limit: x.limit, over: Math.max(0, -left), per_day: Math.floor(Math.max(0, left) / daysLeftMonth / 100) * 100, pct: spent / x.limit };
  }).sort(function (a, b) { return (b.over > 0) - (a.over > 0) || b.pct - a.pct; });

  const monthRows = L.filter(function (r) { return r.date.slice(0, 7) === mo; });
  const daily = []; for (let i = 1; i <= nDays; i++) daily.push(0);
  const items = {};
  const smsT = smsTimes_();
  monthRows.forEach(function (r) {
    const dd = Number(r.date.slice(8)); daily[dd - 1] += r.amount;
    const tk = r.date + '|' + r.amount; const hm = (smsT[tk] && smsT[tk].length) ? smsT[tk].shift() : '';
    (items[dd] = items[dd] || []).push([r.memo, groupOf(r), r.sub || r.cat, r.card, r.amount, hm]);
  });
  // 결제시간 이른 순, 시간 모르는 줄은 맨 아래
  Object.keys(items).forEach(function (k) { items[k].sort(function (a, b) { return a[5] && b[5] ? (a[5] < b[5] ? -1 : a[5] > b[5] ? 1 : 0) : a[5] ? -1 : b[5] ? 1 : b[4] - a[4]; }); });
  const plans = {};
  allPlan.filter(function (p) { return p.date.slice(0, 7) === mo; }).forEach(function (p) { const dd = Number(p.date.slice(8)); (plans[dd] = plans[dd] || []).push([p.name, p.amount, p.card, p.kind]); });
  const dow = new Date(t + 'T00:00:00Z').getUTCDay();
  const week = []; for (let i = 0; i < 7; i++) { const di = add_(t, i - dow); week.push({ d: Number(di.slice(8)), amount: L.filter(function (r) { return r.date === di; }).reduce(function (s, r) { return s + r.amount; }, 0), future: di > t, today: di === t }); }
  const cardSum = cards.reduce(function (s, c) { return s + c.amount; }, 0);

  return {
    today: t, y: y, m: m, d: d, dow: dow, nDays: nDays, lead: new Date(Date.UTC(y, m - 1, 1)).getUTCDay(),
    at: Utilities.formatDate(new Date(), TZ, 'HH:mm'),
    end: end, endMd: md_(end), days_left: daysLeft, budget: budget, per_day: perDay,
    cash: cardSum + subsLeft, subs: subsLeft, cards: cards,
    today_spent: L.filter(function (r) { return r.date === t; }).reduce(function (s, r) { return s + r.amount; }, 0),
    payday: pd, talk: B.talk, checks: B.checks,
    cats: cats.map(function (c) { return { group: c.group, spent: c.spent, limit: c.limit, over: c.over, per_day: c.per_day }; }),
    month_spent: monthRows.reduce(function (s, r) { return s + r.amount; }, 0),
    month_limit: B.limits.reduce(function (s, x) { return s + x.limit; }, 0),
    daily: daily, items: items, plans: plans,
    next: allPlan.slice(0, 3).map(function (p) { return { date: p.date, md: md_(p.date), dday: diff_(t, p.date), name: p.name, amount: p.amount, kind: p.kind }; }),
    week: week,
    cardRules: B.cards, me: B.me, book: book_(B, t)
  };
}

// 수신함 문자에서 결제시각 찾기: '날짜|금액' → ['HH:mm', ...] (날짜 상세를 시간순으로 보여 주는 데 씀)
function smsTimes_() {
  const map = {};
  try {
    const sh = sheet_('수신함'); const n = sh.getLastRow(); if (n < 2) return map;
    sh.getRange(2, 1, n - 1, 3).getValues().forEach(function (r) {
      const s = String(r[2] || '').replace(/\s+/g, ' ');
      if (/취소/.test(s)) return;
      const t = s.match(/(\d{2})\/(\d{2}) (\d{2}):(\d{2})/); if (!t) return;
      const a = s.match(/([\d,]+)원/) || s.match(/출금 ([\d,]+)/); if (!a) return;
      let y = (r[0] instanceof Date) ? r[0].getFullYear() : new Date().getFullYear();
      if (r[0] instanceof Date && t[1] === '12' && r[0].getMonth() === 0) y--;
      const k = y + '-' + t[1] + '-' + t[2] + '|' + Number(a[1].replace(/,/g, ''));
      const hm = t[3] + ':' + t[4];
      map[k] = map[k] || []; if (map[k].indexOf(hm) < 0) map[k].push(hm);
    });
    Object.keys(map).forEach(function (k) { map[k].sort(); });
  } catch (e) {}
  return map;
}

// ───────── 문자 → 가계부 ─────────
// 수신함 D칸이 빈 줄만 본다. 처리하면 D칸에 '기록' / '기록:미확인' / '중복' / '안내'를 적는다.
// 읽을 수 없는 문자(입금, 달러 결제, 취소, 처음 보는 카드사 모양)는 D칸을 비워 둔다.
function syncSms_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, msg: '다른 정리가 도는 중이야' };
  try {
    try { ledgerSync_(); } catch (err) { Logger.log('원장: ' + err); }
    const inbox = sheet_('수신함'); const n = inbox.getLastRow();
    if (n < 2) return { ok: true, added: 0, left: 0 };
    const rows = inbox.getRange(2, 1, n - 1, 4).getValues();
    const parsed = rows.map(function (r) { return parseSms_(r[2], r[0]); });
    const pending = []; rows.forEach(function (r, i) { if (String(r[3] || '') === '' && String(r[2] || '').trim() !== '') pending.push(i); });
    const B = readBoard_(); const learned = readLedger_().filter(function (r) { return !r.split && r.cat && r.cat !== '미분류' && r.memo; });

    const out = []; const mark = {};
    pending.forEach(function (i) {
      const p = parsed[i]; if (!p) return;
      if (p.kind === 'info') { mark[i] = '안내'; return; }
      if (p.kind === 'bank') { if (p.io === '출금' && findTwin_(parsed, i, p) >= 0) mark[i] = '중복'; return; }
      if (p.kind !== 'pay' || !p.amount) return;
      const c = classify_(p.merchant, B.rules, learned);
      out.push([p.date, c.cat, c.sub, p.amount, p.card, c.memo + (p.overseas ? '(해외)' : '')]);
      mark[i] = c.cat === '미분류' ? '기록:미확인' : '기록';
    });
    if (out.length) { const led = sheet_('가계부'); led.getRange(led.getLastRow() + 1, 1, out.length, 6).setValues(out); }
    Object.keys(mark).forEach(function (i) { inbox.getRange(Number(i) + 2, 4).setValue(mark[i]); });
    return { ok: true, added: out.length, unknown: out.filter(function (o) { return o[1] === '미분류'; }).length, left: pending.filter(function (i) { return !mark[i]; }).length };
  } finally { lock.releaseLock(); }
}

// 분류: 현황판 '규칙 ○○' 줄 → 전에 가계부에 적은 같은 가게 → 미분류
function classify_(merchant, rules, learned) {
  const mer = String(merchant || '').trim(); const key = mer.replace(/\s+/g, '');
  for (let r = 0; r < rules.length; r++) if (key.toLowerCase().indexOf(rules[r].word.replace(/\s+/g, '').toLowerCase()) >= 0) return { cat: rules[r].cat, sub: rules[r].sub, memo: mer };
  for (let k = learned.length - 1; k >= 0; k--) {
    const base = learned[k].memo.replace(/\(.*$/, '').replace(/\s+/g, '');
    if (base.length >= 2 && (base.indexOf(key) === 0 || key.indexOf(base) === 0)) return { cat: learned[k].cat, sub: learned[k].sub, memo: learned[k].memo };
  }
  return { cat: '미분류', sub: '', memo: mer };
}

// 문자 한 통 읽기. 지금은 신한·현대 문자 모양만 안다.
// 다른 카드사를 쓰면 실제 문자 예시를 보여 주고 이 함수에 모양을 더하면 된다.
function parseSms_(text, received) {
  const s = String(text || '').replace(/\r/g, ''); const flat = s.replace(/\s+/g, ' ').trim();
  const rd = received instanceof Date ? received : new Date();
  const ry = rd.getFullYear(), rm = rd.getMonth() + 1;
  const day = function (mm, dd) { let yy = ry; if (Number(mm) === 12 && rm === 1) yy--; return new Date(yy, Number(mm) - 1, Number(dd)); };
  const num = function (x) { return Number(String(x).replace(/[^0-9]/g, '')); };
  const krw = function (x) { return Math.round(Number(String(x).replace(/[^0-9.]/g, ''))); };
  let m;
  if (/취소/.test(flat)) return null;
  // 신한 신용: 신한카드(1234)승인 홍*동 10,000원(일시불)12/01 12:00 가게 누적…
  m = flat.match(/^신한카드\(\d+\)승인 \S+ ([\d,]+)원\([^)]*\)\s*(\d{2})\/(\d{2}) (\d{2}):(\d{2}) (.+?)(?: 누적([\d,]+)원)?$/);
  if (m) return { kind: 'pay', card: '신한카드', amount: num(m[1]), date: day(m[2], m[3]), mm: m[2], dd: m[3], hh: m[4], mi: m[5], merchant: m[6], cum: m[7] ? num(m[7]) : null };
  // 신한 해외: 신한(1234)해외승인 홍*동 KRW 5,000 (US)12/01 12:00 가게 …
  m = flat.match(/^신한\(\d+\)해외승인 \S+ (KRW [\d,.]+|[\d,.]+ 달러) \(\w+\)\s*(\d{2})\/(\d{2}) (\d{2}):(\d{2}) (.+?)(?: 누적([\d,]+)원)?$/);
  if (m) return { kind: 'pay', card: '신한카드', overseas: true, amount: /^KRW/.test(m[1]) ? krw(m[1]) : 0, usd: /달러/.test(m[1]) ? m[1] : '', date: day(m[2], m[3]), mm: m[2], dd: m[3], hh: m[4], mi: m[5], merchant: m[6], cum: m[7] ? num(m[7]) : null };
  // 신한 체크: [신한체크승인] 홍*동(1234) 12/01 12:00 (금액)3,000원 가게
  m = flat.match(/^\[신한체크승인\] \S+ (\d{2})\/(\d{2}) (\d{2}):(\d{2}) \(금액\)([\d,]+)원 (.+)$/);
  if (m) return { kind: 'pay', card: '신한체크', amount: num(m[5]), date: day(m[1], m[2]), mm: m[1], dd: m[2], hh: m[3], mi: m[4], merchant: m[6] };
  // 현대: 줄바꿈 모양 (현대 네이버 승인 / 현대 체크 승인 / … 해외승인)
  m = s.match(/^(현대[^\n]*승인)\n[^\n]*\n(KRW [\d,.]+|[\d,]+원)[^\n]*\n(\d{2})\/(\d{2}) (\d{2}):(\d{2})\n([^\n]+)(?:\n누적([\d,]+)원)?/);
  if (m) return { kind: 'pay', card: /체크/.test(m[1]) ? '현대체크' : '현대카드', overseas: /해외/.test(m[1]), amount: /^KRW/.test(m[2]) ? krw(m[2]) : num(m[2]), date: day(m[3], m[4]), mm: m[3], dd: m[4], hh: m[5], mi: m[6], merchant: m[7].trim(), cum: m[8] ? num(m[8]) : null };
  // 신한은행 입출금: 신한12/01 12:00 / 계좌 / 출금 3,000 / …
  m = s.match(/^신한(\d{2})\/(\d{2}) (\d{2}):(\d{2})\n([\d-]+)\n(출금|입금)\s+([\d,]+)(?:\n잔액\s+([\d,]+))?(?:\n\s*([^\n]+))?/);
  if (m) return { kind: 'bank', bank: '신한', acct: m[5], date: day(m[1], m[2]), mm: m[1], dd: m[2], hh: m[3], mi: m[4], io: m[6], amount: num(m[7]), bal: m[8] != null ? num(m[8]) : null, party: (m[9] || '').trim() };
  // 카드사 안내 문자
  if (/^\[(\S*카드)\]/.test(flat) && !/승인/.test(flat)) return { kind: 'info' };
  return null;
}

// 은행 출금과 같은 금액의 체크카드 승인이 2분 안에 있으면 중복
function findTwin_(parsed, i, b) {
  const tb = Number(b.mm) * 1e6 + Number(b.dd) * 1e4 + Number(b.hh) * 60 + Number(b.mi);
  for (let j = Math.max(0, i - 6); j < Math.min(parsed.length, i + 7); j++) {
    const p = parsed[j];
    if (j === i || !p || p.kind !== 'pay' || !/체크$/.test(p.card) || p.amount !== b.amount || p.hh == null) continue;
    if (Math.abs(Number(p.mm) * 1e6 + Number(p.dd) * 1e4 + Number(p.hh) * 60 + Number(p.mi) - tb) <= 2) return j;
  }
  return -1;
}

// 편집기에서 시험: 화면 숫자가 계산되는지 로그로 확인
function testData() { Logger.log(JSON.stringify(vm_()).slice(0, 2000)); }

// ───────── 원장: 통장, 카드의 모든 돈 흐름 ─────────
// 칸: A 일시 | B 통로 | C 계좌(통장 별명 또는 카드 이름) | D 입출 | E 금액 | F 잔액(통장) 또는 누적(카드)
//     G 상대 | H 종류 | I 분류 | J 묶음 | K 메모 | L 수신함 행
// 종류: 지출, 수입, 이동(내 통장끼리), 카드대금, 고정비, 이자, 환불, 정산(친구가 보낸 내 몫 아닌 돈), 확인필요, 통장반영(체크카드와 같은 출금), 인증(1원)
// 계좌번호는 적지 않는다. 처음 보는 통장은 '신한 통장1'처럼 별명을 붙이고, 현황판 '통장이름 ○○' 줄로 바꿔 부른다.
const LEDGER_HEAD = ['일시', '통로', '계좌', '입출', '금액', '잔액,누적', '상대', '종류', '분류', '묶음', '메모', '수신함행'];
function ledgerSheet_() {
  let sh = SS().getSheetByName('원장');
  if (!sh) { sh = SS().insertSheet('원장'); sh.getRange(1, 1, 1, 12).setValues([LEDGER_HEAD]); sh.setFrozenRows(1); }
  return sh;
}
// 계좌번호 → 별명. 번호 자체는 시트에 안 남기고 스크립트 속성에 해시로만 기억
function acctAlias_(bank, acct) {
  const P = PropertiesService.getScriptProperties();
  const h = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, acct)).slice(0, 16);
  let a = P.getProperty('ACCT_' + h);
  if (!a) { const n = Number(P.getProperty('ACCT_N') || 0) + 1; P.setProperty('ACCT_N', String(n)); a = bank + ' 통장' + n; P.setProperty('ACCT_' + h, a); }
  return a;
}
function stamp_(p) { const y = p.date instanceof Date ? p.date.getFullYear() : new Date().getFullYear(); return y + '-' + p.mm + '-' + p.dd + ' ' + p.hh + ':' + p.mi; }

function ledgerSync_() {
  const sh = ledgerSheet_(); const inbox = sheet_('수신함'); const n = inbox.getLastRow(); if (n < 2) return 0;
  const ln = sh.getLastRow();
  const old = ln > 1 ? sh.getRange(2, 1, ln - 1, 12).getValues() : [];
  const done = old.reduce(function (m, v) { return Math.max(m, num_(v[11])); }, 1);
  if (done >= n) return 0;
  const B = readBoard_(); const learned = readLedger_().filter(function (r) { return !r.split && r.cat && r.cat !== '미분류' && r.memo; });
  const rows = inbox.getRange(2, 1, n - 1, 3).getValues(); const parsed = rows.map(function (r) { return parseSms_(r[2], r[0]); });
  const out = [];
  for (let i = done - 1; i < rows.length; i++) {
    const p = parsed[i]; const rowNo = i + 2; if (!p || p.kind === 'info' || p.hh == null) continue;
    if (p.kind === 'pay') {
      const c = classify_(p.merchant, B.rules, learned);
      const memo = p.usd ? p.usd + (p.amount ? '' : ' (원화 확정 전)') : '';
      out.push([stamp_(p), '문자', p.card, '출', p.amount || '', p.cum == null ? '' : p.cum, p.merchant, '지출', c.cat === '미분류' ? '' : c.cat + (c.sub ? '›' + c.sub : ''), '', memo, rowNo]);
    } else if (p.kind === 'bank') {
      const acct = acctAlias_(p.bank, p.acct); const io = p.io === '입금' ? '입' : '출';
      let kind = '', bundle = '';
      const twin = io === '출' ? findTwin_(parsed, i, p) : -1;
      const party = p.party || '';
      if (twin >= 0) { kind = '통장반영'; bundle = parsed[twin].card + ' ' + (twin + 2) + '행'; }
      else if (p.amount <= 10 && io === '입') kind = '인증';
      else if (B.me && party.replace(/\s/g, '') === B.me.replace(/\s/g, '')) kind = '이동';
      else if (io === '출' && /카드/.test(party)) kind = '카드대금';
      else if (io === '출' && /이자/.test(party)) kind = '이자';
      else if (io === '출' && B.fixeds.some(function (f) { return f.amount === p.amount || party.indexOf(f.name) >= 0; })) kind = '고정비';
      else if (io === '입' && B.salary && p.amount >= B.salary * 0.6) kind = '수입';
      else if (io === '입' && /환불|취소/.test(party)) kind = '환불';
      else kind = io === '입' ? '확인필요' : '지출';
      out.push([stamp_(p), '문자', acct, io, p.amount, p.bal == null ? '' : p.bal, party, kind, kind === '수입' ? '월급' : '', bundle, '', rowNo]);
    }
  }
  // 내 통장끼리: 같은 금액, 반대 방향, 다른 통장, 3분 안이면 둘 다 '이동'
  const all = old.map(function (v, k) { return { v: v, row: k + 2 }; }).slice(-30).concat(out.map(function (v) { return { v: v, row: 0 }; }));
  const ts = function (v) { return v[0] instanceof Date ? v[0].getTime() : new Date(String(v[0]).replace(' ', 'T') + ':00').getTime(); };
  all.forEach(function (a, x) {
    if (a.v[3] !== '출' || ['이동', '통장반영', '카드대금'].indexOf(a.v[7]) >= 0 || /카드$|체크$/.test(a.v[2])) return;
    const b = all.find(function (q, y) { return y !== x && q.v[3] === '입' && q.v[2] !== a.v[2] && num_(q.v[4]) === num_(a.v[4]) && q.v[7] !== '이동' && Math.abs(ts(q.v) - ts(a.v)) <= 180000; });
    if (!b) return; a.v[7] = '이동'; b.v[7] = '이동'; a.v[8] = ''; b.v[8] = '';
    [a, b].forEach(function (z) { if (z.row) sh.getRange(z.row, 8, 1, 2).setValues([['이동', '']]); });
  });
  if (out.length) sh.getRange(sh.getLastRow() + 1, 1, out.length, 12).setValues(out);
  return out.length;
}

// 화면 '원장' 페이지에 줄 숫자
function book_(B, t) {
  const sh = SS().getSheetByName('원장'); if (!sh || sh.getLastRow() < 2) return { err: '원장 없음' };
  const v = sh.getRange(2, 1, sh.getLastRow() - 1, 11).getValues();
  const ren = {}; B.rename.forEach(function (x) { ren[x[0]] = x[1]; });
  const nm = function (a) { a = String(a || '').trim(); return ren[a] || a; };
  const at = function (x) { return x instanceof Date ? Utilities.formatDate(x, TZ, 'yyyy-MM-dd HH:mm') : String(x || ''); };
  const accts = {}, cards = {};
  v.forEach(function (r) {
    const a = nm(r[2]); if (!a) return;
    if (/카드$/.test(a)) { if (r[5] !== '' && r[5] != null) cards[a] = num_(r[5]); }
    else if (!/체크$/.test(a) && r[5] !== '' && r[5] != null) accts[a] = num_(r[5]);
  });
  const from = add_(t, -40), mo = t.slice(0, 7);
  const flow = v.filter(function (r) { const k = String(r[7]); return k !== '통장반영' && k !== '인증' && k !== '중복' && at(r[0]).slice(0, 10) >= from; })
    .map(function (r) { return [at(r[0]), nm(r[2]), String(r[3]), num_(r[4]), String(r[6] || ''), String(r[7] || ''), String(r[8] || ''), String(r[10] || '')]; })
    .sort(function (a, b) { return a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0; }).slice(0, 400);
  const pays = flow.filter(function (r) { return r[5] === '수입' && /월급/.test(r[6]); });
  const names = Object.keys(accts);
  const main = names.indexOf(B.main) >= 0 ? B.main : (pays[0] ? pays[0][1] : names[0]) || '';
  const chk = {}; B.checks2.forEach(function (x) { chk[x[0]] = x[1] || main; });
  flow.forEach(function (r) { if (/체크$/.test(r[1]) && !chk[r[1]]) chk[r[1]] = main; });
  const inc = {}, fix = {}; let it = 0;
  flow.filter(function (r) { return r[0].slice(0, 7) === mo; }).forEach(function (r) {
    if (r[5] === '수입' || r[5] === '환불' || (r[5] === '정산' && !r[6])) { const k = r[6] || r[4] || '기타'; inc[k] = (inc[k] || 0) + r[3]; }
    if (r[5] === '고정비') fix[r[4] || '고정비'] = (fix[r[4] || '고정비'] || 0) + r[3];
    if (r[5] === '이자') it += r[3];
  });
  return {
    accts: names.map(function (a) { return { name: a, bal: accts[a] }; }).sort(function (a, b) { return (b.name === main) - (a.name === main); }),
    cards: Object.keys(cards).map(function (c) { return { name: c, bal: cards[c] }; }),
    main: main, chk: chk, pay: pays[0] ? pays[0][3] : B.salary, fixIn: B.fixed, flow: flow,
    ex: { bs: B.bs, pl: { inc: inc, fix: fix, int: it, vari: {}, usd: 0 } }
  };
}

// 편집기에서 시험: 원장에 무엇이 붙을지 (쓰지는 않음)
function testLedger() { Logger.log(JSON.stringify(book_(readBoard_(), isoOf_(new Date()))).slice(0, 3000)); }
