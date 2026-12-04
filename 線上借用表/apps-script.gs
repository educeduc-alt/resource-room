/**
 * 弘光科技大學資源教室・線上借用表 —— Google 試算表資料庫
 *
 * 用法：在 Google 試算表選「擴充功能 → Apps Script」，把這整份貼上取代原本內容，
 * 修改下面的 ADMIN_PASSWORD，然後「部署 → 新增部署作業 → 網頁應用程式」：
 *   執行身分：我　／　誰可以存取：所有人
 * 部署後把「網頁應用程式網址」貼到網頁 index.html 的 API_URL。
 *
 * 學生看不到這份程式碼，所以密碼放在這裡是安全的（不要把試算表分享給學生）。
 */
const ADMIN_PASSWORD = 'HKU14741475';
const SITE_URL = 'https://educeduc-alt.github.io/resource-room/%E7%B7%9A%E4%B8%8A%E5%80%9F%E7%94%A8%E8%A1%A8/';

const DOCS_SHEET = '_資料（請勿修改）';
const PUBLIC_READ = ['catalog', 'config', 'calendar'];
const OWN = ['requests', 'surveys', 'usage', 'supplies'];   // 每人只能讀寫自己的
const SEED_CATALOG = [{"code": "g01", "name": "筆記型電腦", "cat": "general", "qty": 8, "out": 0, "note": "部分規格與機型老舊，116 年預計增購 2 台", "longOk": false, "sort": 1}, {"code": "g02", "name": "投影機", "cat": "general", "qty": 2, "out": 0, "note": "單槍投影機", "longOk": false, "sort": 2}, {"code": "g03", "name": "平板", "cat": "general", "qty": 7, "out": 0, "note": "", "longOk": false, "sort": 3}, {"code": "g05", "name": "數位相機／單眼相機", "cat": "general", "qty": 2, "out": 0, "note": "", "longOk": false, "sort": 5}, {"code": "g06", "name": "攝影機／數位攝影機", "cat": "general", "qty": 3, "out": 0, "note": "", "longOk": false, "sort": 6}, {"code": "g07", "name": "擴視機（桌上型／可攜式）", "cat": "general", "qty": 3, "out": 0, "note": "", "longOk": false, "sort": 7}, {"code": "g08", "name": "簡報筆", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 8}, {"code": "g09", "name": "放大滑鼠", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 9}, {"code": "g10", "name": "錄音筆", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": true, "sort": 10}, {"code": "g11", "name": "護貝機", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 11}, {"code": "g12", "name": "計算機", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 12}, {"code": "g13", "name": "吹風機", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 13}, {"code": "g14", "name": "裁紙刀（大）", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 14}, {"code": "g15", "name": "裁紙刀（小）", "cat": "general", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 15}, {"code": "t01", "name": "電子翻譯機（學習翻譯機）", "cat": "general3", "qty": 2, "out": 0, "note": "", "longOk": true, "sort": 16}, {"code": "t02", "name": "延長線", "cat": "general3", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 17}, {"code": "t04", "name": "鍵盤", "cat": "general3", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 19}, {"code": "t05", "name": "耳機", "cat": "general3", "qty": 1, "out": 0, "note": "", "longOk": true, "sort": 20}, {"code": "t06", "name": "彩色筆", "cat": "general3", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 21}, {"code": "t07", "name": "麥克筆", "cat": "general3", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 22}, {"code": "t08", "name": "熱熔膠槍", "cat": "general3", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 23}, {"code": "l01", "name": "牌卡", "cat": "leisure", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 24}, {"code": "l02", "name": "桌遊", "cat": "leisure", "qty": 1, "out": 0, "note": "", "longOk": false, "sort": 25}, {"code": "l03", "name": "手眼協調訓練機", "cat": "leisure", "qty": 1, "out": 0, "note": "須配合家銘學長時間，以利協助架設器材", "longOk": false, "sort": 26}, {"code": "l04", "name": "投影設備（休閒用）", "cat": "leisure", "qty": 1, "out": 0, "note": "限觀賞、遊戲借用", "longOk": false, "sort": 27}, {"code": "s01", "name": "悅讀書房", "cat": "space", "qty": 1, "out": 0, "note": "該空間無人使用才可借用；使用後至資源教室告知完畢、領回證件並填寫滿意度問卷", "longOk": false, "sort": 28}, {"code": "s02", "name": "課輔室", "cat": "space", "qty": 1, "out": 0, "note": "該空間無人使用才可借用；借用當日由工讀生或老師協助開門", "longOk": false, "sort": 29}];

function doGet(e) {
  // 也可用 GET 呼叫：?q=<JSON>（POST 被擋時的備援）
  if (e && e.parameter && e.parameter.q) return safe(() => handle(e.parameter.q));
  return out({ ok: true, service: '資源教室線上借用表', time: new Date() });
}

function doPost(e) { return safe(() => handle(e && e.postData ? e.postData.contents : '')); }

/* 不論哪裡出錯都回傳 JSON，避免瀏覽器只看到 CORS 錯誤 */
function safe(fn) {
  try { return fn(); }
  catch (x) { return out({ ok: false, code: 'unavailable', message: '伺服器錯誤：' + (x && x.message ? x.message : String(x)) }); }
}

function handle(body) {
  let req;
  try { req = JSON.parse(body); } catch (x) { return out({ ok: false, code: 'invalid_argument', message: 'bad json' }); }
  const admin = !!req.pw && req.pw === ADMIN_PASSWORD;
  const uid = /^u[0-9a-f]{64}$/.test(req.uid || '') ? req.uid : null;
  if (req.op === 'login') return out({ ok: admin, code: admin ? '' : 'denied' });
  if (req.pw && !admin) return out({ ok: false, code: 'denied', message: '管理密碼不正確' });
  // 資料版本：沒有人改過資料時，輪詢直接回「沒有變動」，不用讀試算表
  const props = PropertiesService.getScriptProperties();
  if (req.op === 'read' && req.rev && req.rev === props.getProperty('rev')) return out({ ok: true, unchanged: true, rev: req.rev });
  const bump = () => props.setProperty('rev', Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  const write = ['set', 'update', 'delete', 'batch', 'arr'].includes(req.op);
  const lock = write ? LockService.getScriptLock() : null;
  if (write) lock.waitLock(25000);
  try {
    const st = load();
    if (req.op === 'read') {
      return out({ ok: true, rev: props.getProperty('rev') || '', results: (req.reads || []).map(r => r.kind === 'doc'
        ? { data: canRead(r.path, admin, uid) && st.m[r.path] !== undefined ? hide(r.path, st.m[r.path], admin) : null }
        : { docs: listCol(st, r.path, admin, uid) }) });
    }
    if (req.op === 'get') return out({ ok: true, data: canRead(req.path, admin, uid) && st.m[req.path] !== undefined ? hide(req.path, st.m[req.path], admin) : null });
    if (req.op === 'arr') {   // 只改陣列裡的一筆，傳送的資料量很小
      const FIELD = { requests: 'list', surveys: 'responses', usage: 'entries', supplies: 'entries' };
      const root = String(req.path).split('/')[0], field = FIELD[root];
      if (!field || !validPath(req.path)) return out({ ok: false, code: 'invalid_argument', message: 'bad path' });
      if (!canWrite(req.path, admin, uid)) return out({ ok: false, code: 'invalid_argument', message: '沒有寫入權限' });
      const old = st.m[req.path];
      let doc = old ? JSON.parse(JSON.stringify(old)) : {};
      const arr = doc[field] || [];
      if (req.add) arr.push(req.add);
      else {
        const i = arr.findIndex(x => x && x.id === req.id);
        if (i < 0) return out({ ok: false, code: 'invalid_argument', message: '找不到這筆資料' });
        if (req.remove) { if (!admin) return out({ ok: false, code: 'invalid_argument', message: '沒有刪除權限' }); arr.splice(i, 1); }
        else arr[i] = Object.assign({}, arr[i], req.patch || {});
      }
      doc[field] = arr; doc.updatedAt = req.at || '';
      if (!admin) doc = sanitize(req.path, old, doc);
      putDoc(st, req.path, doc);
      SpreadsheetApp.flush(); rebuild(st, root); if (root === 'requests') roomSheet(st); bump();
      return out({ ok: true });
    }
    if (write) {
      const ops = req.op === 'batch' ? (req.writes || []) : [{ op: req.op, path: req.path, data: req.data }];
      const roots = {};
      for (const w of ops) {
        if (!validPath(w.path)) return out({ ok: false, code: 'invalid_argument', message: 'bad path ' + w.path });
        if (!canWrite(w.path, admin, uid)) return out({ ok: false, code: 'invalid_argument', message: '沒有寫入權限' });
        const old = st.m[w.path];
        if (w.op === 'delete') { if (!admin) return out({ ok: false, code: 'invalid_argument', message: '沒有刪除權限' }); delDoc(st, w.path); }
        else {
          let data = w.data || {};
          if (w.op === 'update') { if (old === undefined) return out({ ok: false, code: 'invalid_argument', message: 'missing' }); data = merge(JSON.parse(JSON.stringify(old)), data); }
          if (!admin) data = sanitize(w.path, old, data);
          putDoc(st, w.path, data);
        }
        roots[w.path.split('/')[0]] = true;
      }
      SpreadsheetApp.flush();
      Object.keys(roots).forEach(r => rebuild(st, r));
      if (roots.calendar || roots.config || roots.requests) roomSheet(st);
      bump();
      return out({ ok: true });
    }
    return out({ ok: false, code: 'invalid_argument', message: 'unknown op' });
  } catch (x) {
    return out({ ok: false, code: 'unavailable', message: String(x) });
  } finally { if (write) try { lock.releaseLock(); } catch (x) {} }
}

/* ---------- 權限 ---------- */
function canRead(p, admin, uid) {
  if (admin) return true;
  const s = String(p).split('/');
  if (PUBLIC_READ.includes(s[0])) return true;
  if (OWN.includes(s[0])) return !!uid && s[1] === uid;
  return false;
}
function canWrite(p, admin, uid) {
  if (admin) return true;
  const s = String(p).split('/');
  return OWN.includes(s[0]) && s.length === 2 && !!uid && s[1] === uid;
}
function validPath(p) { return typeof p === 'string' && /^[A-Za-z0-9_\-.~:@+]+(\/[A-Za-z0-9_\-.~:@+]+)*$/.test(p) && p.split('/').length % 2 === 0; }

/* 學生只能新增「待審核」申請、取消、確認歸還、標記已填問卷；審核結果由老師決定 */
function sanitize(path, oldDoc, doc) {
  const root = path.split('/')[0];
  if (root === 'supplies') {   // 教材耗材：只能新增「待發放」，發放由老師決定
    const old = (oldDoc && oldDoc.entries) || [], ids = {};
    old.forEach(r => ids[r.id] = true);
    const add = (doc.entries || []).filter(r => r && r.id && !ids[r.id]).map(r => {
      const n = Object.assign({}, r, { status: 'pending' }); delete n.givenBy; delete n.givenAt; return n; });
    return { entries: old.concat(add), updatedAt: doc.updatedAt || '' };
  }
  if (root === 'surveys' || root === 'usage') {   // 只能新增，不能改或刪舊的
    const f = root === 'surveys' ? 'responses' : 'entries';
    const old = (oldDoc && oldDoc[f]) || [], ids = {};
    old.forEach(r => ids[r.id] = true);
    const o = { updatedAt: doc.updatedAt || '' };
    o[f] = old.concat((doc[f] || []).filter(r => r && r.id && !ids[r.id]));
    return o;
  }
  const old = (oldDoc && oldDoc.list) || [], byId = {};
  old.forEach(r => byId[r.id] = r);
  const allow = { pending: ['cancelled'], approved: ['cancelled'], out: ['returning'] };
  const list = [];
  (doc.list || []).forEach(r => {
    if (!r || !r.id) return;
    const o = byId[r.id];
    if (!o) {
      const n = Object.assign({}, r, { status: 'pending' });
      ['reviewNote', 'reviewedAt', 'loanId', 'outAt', 'due', 'assetNo', 'returnedAt', 'receiver', 'returnNote', 'abnormal', 'surveyed', 'surveyedAt'].forEach(k => delete n[k]);
      list.push(n); return;
    }
    const n = Object.assign({}, o);
    if (r.status !== o.status && (allow[o.status] || []).includes(r.status)) {
      n.status = r.status;
      if (r.cancelledAt) n.cancelledAt = r.cancelledAt;
      if (r.returnRequestedAt) n.returnRequestedAt = r.returnRequestedAt;
    }
    if (o.status === 'returned' && r.surveyed) { n.surveyed = true; n.surveyedAt = r.surveyedAt || ''; }
    list.push(n); delete byId[r.id];
  });
  Object.keys(byId).forEach(k => list.push(byId[k]));
  return { list: list, updatedAt: doc.updatedAt || '' };
}

/* ---------- 儲存 ---------- */
function load() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(DOCS_SHEET), fresh = false;
  if (!sh) { sh = ss.insertSheet(DOCS_SHEET); sh.getRange(1, 1, 1, 3).setValues([['path', 'json', 'updated']]); fresh = true; }
  const st = { sh: sh, m: {}, row: {} };
  const n = sh.getLastRow();
  if (n > 1) sh.getRange(2, 1, n - 1, 2).getValues().forEach((r, i) => { if (r[0]) { try { st.m[r[0]] = JSON.parse(r[1]); st.row[r[0]] = i + 2; } catch (x) {} } });
  if (!Object.keys(st.m).some(k => k.indexOf('catalog/') === 0)) {
    SEED_CATALOG.forEach(c => putDoc(st, 'catalog/' + c.code, c));
    if (!st.m['config/site']) putDoc(st, 'config/site', { url: SITE_URL, semesterStart: '', office: '', eventDays: [] });
    SpreadsheetApp.flush(); rebuild(st, 'catalog');
  }
  if (fresh) try { sh.hideSheet(); } catch (x) {}
  return st;
}
function putDoc(st, p, data) {
  const json = JSON.stringify(data);
  if (json.length > 49000) throw new Error('資料太大（單筆超過 49,000 字元）');
  if (st.row[p]) st.sh.getRange(st.row[p], 2, 1, 2).setValues([[json, new Date()]]);
  else { st.sh.appendRow([p, json, new Date()]); st.row[p] = st.sh.getLastRow(); }
  st.m[p] = data;
}
function delDoc(st, p) {
  const r = st.row[p];
  if (r) { st.sh.deleteRow(r); Object.keys(st.row).forEach(k => { if (st.row[k] > r) st.row[k]--; }); delete st.row[p]; }
  delete st.m[p];
}
function listCol(st, col, admin, uid) {
  const n = col.split('/').length + 1;
  return Object.keys(st.m).filter(k => k.indexOf(col + '/') === 0 && k.split('/').length === n && canRead(k, admin, uid)).sort()
    .map(k => ({ id: k.split('/').pop(), data: hide(k, st.m[k], admin) }));
}
/* 空間預約的借用人姓名只給老師看，學生端只會看到「已預約」 */
function hide(p, d, admin) {
  if (admin || !d || String(p).indexOf('calendar/') !== 0 || d.who === undefined) return d;
  const o = Object.assign({}, d); delete o.who; return o;
}
function merge(t, s) {
  Object.keys(s).forEach(k => { const v = s[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) merge(t[k], v); else t[k] = v; });
  return t;
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- 給老師看的分頁（每次寫入自動更新） ---------- */
const TYPES = { item: '一般性器材', leisure: '休閒性器材', space: '空間借用', long: '長期借用' };
const STATUS = { pending: '待審核', approved: '已核准・待領取', rejected: '不同意', out: '借出中', returning: '已確認歸還・待點收', returned: '已歸還', cancelled: '已取消' };
function rebuild(st, root) {
  const docs = k => Object.keys(st.m).filter(p => p.indexOf(k + '/') === 0 && p.split('/').length === 2).map(p => st.m[p]);
  let name, head, rows;
  if (root === 'requests') {
    name = '申請紀錄';
    head = ['申請時間', '狀態', '類別', '品項', '使用日期', '時段', '預計歸還', '身分', '學號／員工編號', '姓名', '系級／單位', '電話', '用途', '老師備註', '確認歸還時間', '歸還日期', '滿意度問卷'];
    rows = [];
    docs('requests').forEach(d => (d.list || []).forEach(r => rows.push([r.createdAt, STATUS[r.status] || r.status, TYPES[r.type] || r.type, r.itemName, r.date, (r.periods && r.periods.length ? r.periods.map(p => p === '午' ? '午休' : '第' + p + '節').join('、') + ' ' : '') + (r.start ? r.start + '–' + r.end : ''), r.due || r.endDate || '', r.role, r.no, r.name, r.dept, r.phone, r.purpose, r.reviewNote || '', r.returnRequestedAt || '', r.returnedAt || '', r.role === '教職員' ? '不需' : r.surveyed ? '已填' : r.status === 'returned' ? '未填' : ''])));
    rows.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  } else if (root === 'loans') {
    name = '設備借用紀錄';
    head = ['申請日', '使用日期', '借用人', '學號', '系級', '借用品項', '財產/物品編號', '經手人', '抵押證件', '出借時間', '應還日期', '歸還日期', '簽收人', '狀態', '歸還狀況', '來源'];
    rows = docs('loans').map(l => [l.applyDate, l.date, l.name, l.no, l.dept, l.item, l.assetNo, l.handler, l.idHeld, l.outAt, l.due, l.returnedAt, l.receiver, l.status === 'returned' ? (l.abnormal ? '已歸還・異常' : '已歸還') : '借出中', l.returnNote || '', ({ online: '線上', walkin: '現場', import: '匯入' })[l.source] || '']);
    rows.sort((a, b) => String(b[1]).localeCompare(String(a[1])));
  } else if (root === 'surveys') {
    name = '滿意度問卷';
    head = ['填寫時間', '使用項目', '借用品項', '空間環境', '器材設備', '借用流程', '協助態度', '整體滿意度', '建議'];
    rows = [];
    const room = [], AG = ['', '非常不同意', '不同意', '普通', '同意', '非常同意'];
    docs('surveys').forEach(d => (d.responses || []).forEach(x => {
      if (x.kind === 'space') room.push([x.at, x.useDate, x.target, x.gender, x.program, x.college === '其他' ? '其他：' + (x.collegeOther || '') : x.college, x.grade, x.rc,
        (x.purposes || []).map(p => p === '其他' ? '其他：' + (x.purposeOther || '') : p).join('、'), AG[x.s1] || '', AG[x.s2] || '', AG[x.s3] || '', AG[x.s4] || '', AG[x.s5] || '', AG[x.s6] || '', x.comment || '']);
      else rows.push([x.at, x.target, x.itemName || '', x.q1, x.q2, x.q3, x.q4, x.q5, x.comment || '']);
    }));
    room.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
    writeSheet('悅讀書房問卷', ['填寫時間', '使用日期', '使用空間', '性別', '學制', '學院', '年級', '資源教室學生', '主要目的',
      '1.使用規則簡單容易', '2.空間大小適切', '3.滿意設備規劃', '4.較不受外界干擾', '5.比較能提高效率', '6.整體滿意規劃', '其他建議'], room);
    rows.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  } else if (root === 'usage') {
    name = '設備使用登記簿';
    head = ['序號', '日期時間', '學制', '科系', '姓名', '使用設備', '紙張張數', '使用原因'];
    const list = [];
    docs('usage').forEach(d => (d.entries || []).forEach(e => list.push(e)));
    list.sort((a, b) => String(a.at).localeCompare(String(b.at)));
    rows = list.map((e, i) => [i + 1, e.at, e.shift, e.dept, e.name,
      [e.pc ? (e.pc === '使用' ? '電腦' : '電腦 ' + e.pc) : '', e.print ? '印表機（彩色）' : '', e.copy ? '影印作業' : '', e.scan ? '掃描資料' : ''].filter(String).join('、'),
      e.paper || '', e.reason === '其他' ? '其他：' + (e.reasonNote || '') : (e.reason || '')]);
  } else if (root === 'supplies') {
    name = '教材耗材領用';
    head = ['申請時間', '日期', '學號', '姓名', '系級', '電話', '領用項目', '數量', '狀態', '經手老師', '發放時間'];
    rows = [];
    const ST = { pending: '待發放', given: '已發放', rejected: '不發放' };
    docs('supplies').forEach(d => (d.entries || []).forEach(e => (e.items || []).forEach(x =>
      rows.push([e.at, e.date, e.no, e.name, e.dept, e.phone || '', x.name, x.qty, ST[e.status] || e.status, e.givenBy || '', e.givenAt || '']))));
    rows.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  } else if (root === 'catalog') {
    name = '器材清單';
    head = ['代碼', '名稱', '類別', '數量', '借出中', '可長期借用', '說明'];
    const C = { general: '一般性・當天', general3: '一般性・3 天內', leisure: '休閒性', space: '空間' };
    rows = docs('catalog').sort((a, b) => (a.sort || 0) - (b.sort || 0)).map(c => [c.code, c.name, C[c.cat] || c.cat, c.qty, c.out, c.longOk ? '可' : '', c.note]);
  } else return;
  writeSheet(name, head, rows);
}
function writeSheet(name, head, rows) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  const data = [head].concat(rows.map(r => r.map(v => v === undefined || v === null ? '' : v)));
  sh.getRange(1, 1, data.length, head.length).setValues(data);
  sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#dcebe4');
  sh.setFrozenRows(1);
}

/* 手動執行一次可建立所有分頁、確認權限 */
function 初始化() { const st = load(); ['catalog', 'requests', 'loans', 'surveys', 'usage', 'supplies'].forEach(r => rebuild(st, r)); roomSheet(st); }

/* ---------- 場地借用表（同紙本「課輔二／悅讀書房借用登記表」，每週一張） ---------- */
const PERIODS = [['1', '08:10-09:00'], ['2', '09:10-10:00'], ['3', '10:10-11:00'], ['4', '11:05-11:55'], ['午', '11:55-12:50'], ['5', '12:50-13:40'], ['6', '13:45-14:35'], ['7', '14:40-15:30'], ['8', '15:35-16:25'], ['9', '16:35-17:25'], ['10', '17:30-18:15'], ['A', '18:20-19:05'], ['B', '19:10-19:55'], ['C', '20:00-20:45']];
function ymd(d) { return d.toISOString().slice(0, 10); }
function addD(s, n) { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return ymd(d); }
function wdOf(s) { return new Date(s + 'T00:00:00Z').getUTCDay(); }
function monOf(s) { return addD(s, -((wdOf(s) + 6) % 7)); }
function roomSheet(st) {
  const docs = k => Object.keys(st.m).filter(p => p.indexOf(k + '/') === 0 && p.split('/').length === 2).map(p => st.m[p]).filter(Boolean);
  const cfg = st.m['config/site'] || {}, ev = cfg.eventDays || [], ex = cfg.examWeeks || [];
  const rooms = docs('catalog').filter(c => c.cat === 'space').sort((a, b) => (a.sort || 0) - (b.sort || 0));
  if (!rooms.length) return;
  const cal = docs('calendar'), fixed = cal.filter(c => c.kind === 'fixed'), once = cal.filter(c => c.kind !== 'fixed');
  const reqs = {}; docs('requests').forEach(d => (d.list || []).forEach(r => { reqs[r.id] = r; }));
  const pend = Object.keys(reqs).map(k => reqs[k]).filter(r => r.status === 'pending' && r.type === 'space' && r.periods);
  const evOn = d => ev.filter(e => e.date === d)[0], exOn = d => ex.filter(e => d >= e.from && d <= e.to)[0];
  const today = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  const dates = once.map(c => c.date).concat(fixed.map(f => f.from)).filter(Boolean).sort();
  let from = monOf(cfg.semesterStart || dates[0] || today), to = monOf(addD(today, 28));
  fixed.forEach(f => { if (f.to && f.to > to) to = monOf(f.to); });
  once.forEach(c => { if (c.date > to) to = monOf(c.date); });
  const weeks = []; for (let m = from; m <= to && weeks.length < 40; m = addD(m, 7)) weeks.push(m);
  const W = 1 + 5 * rooms.length, H = 3 + PERIODS.length + 1, vals = [], bg = [], fc = [], bold = [];
  const row = (v, b, f, w) => { vals.push(v); bg.push(b); fc.push(f); bold.push(w); };
  const fill = (x, n) => Array(n).fill(x);
  const cell = (code, d, p) => {
    const e = evOn(d); if (e) return [p === '1' ? e.label : '', '#e5e5e5', '#b0302a'];
    const c = once.filter(c => c.code === code && c.date === d && (c.periods || []).indexOf(p) >= 0)[0];
    if (c) { const r = reqs[c.id]; return [c.who || (r ? r.name : '已預約'), '#dff1e6', '#17312f']; }
    const f = fixed.filter(f => f.code === code && +f.wd === wdOf(d) && d >= f.from && (!f.to || d <= f.to) && (f.skip || []).indexOf(d) < 0 && (f.periods || []).indexOf(p) >= 0)[0];
    if (f) return [f.who || '固定', '#dde8f5', '#24578f'];
    const q = pend.filter(r => r.code === code && r.date === d && r.periods.indexOf(p) >= 0)[0];
    if (q) return ['（待審）' + q.name, '#fbecd3', '#9a5b00'];
    return ['', exOn(d) ? '#f3f0e0' : null, '#17312f'];
  };
  const tint = ['#ffffff', '#f6f0d8'];
  weeks.forEach(m => {
    const days = [0, 1, 2, 3, 4].map(i => addD(m, i)), x = days.map(exOn).filter(Boolean)[0];
    row(['課輔二／悅讀書房借用登記表' + (x ? '（' + (x.label || '考試週') + '・資教優先保留）' : '') + (m === monOf(today) ? '　← 本週' : '')].concat(fill('', W - 1)), fill(null, W), fill(x ? '#b0302a' : '#17312f', W), fill('bold', W));
    const hd = ['時段／日期'], rm = [''];
    days.forEach(d => rooms.forEach((r, i) => { hd.push(i === 0 ? d.slice(5).replace('-', '/') + '（' + '日一二三四五六'[wdOf(d)] + '）' : ''); rm.push(r.name.replace('書房', '').replace('課輔室', '課輔二')); }));
    row(hd, fill('#dcebe4', W), days.reduce((a, d) => a.concat(fill(evOn(d) ? '#b0302a' : '#17312f', rooms.length)), ['#17312f']), fill('bold', W));
    row(rm, ['#dcebe4'].concat(days.reduce(a => a.concat(rooms.map((r, i) => i === 0 ? '#dde8f5' : '#f6f0d8')), [])), fill('#17312f', W), fill('normal', W));
    PERIODS.forEach(pp => {
      const v = [(pp[0] === '午' ? '午休' : pp[0]) + '  ' + pp[1]], b = [pp[0] === '午' ? '#d9d9d9' : '#f2f2f2'], f = ['#17312f'];
      days.forEach(d => rooms.forEach((r, i) => { const c = cell(r.code, d, pp[0]); v.push(c[0]); b.push(c[1] || (pp[0] === 'C' ? '#e5e5e5' : tint[i % 2])); f.push(c[2]); }));
      row(v, b, f, fill('normal', W));
    });
    row(fill('', W), fill(null, W), fill('#17312f', W), fill('normal', W));
  });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('場地借用表') || ss.insertSheet('場地借用表');
  const old = sh.getMaxRows();
  sh.getRange(1, 1, old, Math.max(W, sh.getMaxColumns())).breakApart().clear();
  if (old < vals.length) sh.insertRowsAfter(old, vals.length - old);
  const rg = sh.getRange(1, 1, vals.length, W);
  rg.setValues(vals).setBackgrounds(bg).setFontColors(fc).setFontWeights(bold).setHorizontalAlignment('center').setVerticalAlignment('middle').setFontSize(10);
  weeks.forEach((m, k) => {
    const r0 = 1 + k * H;
    sh.getRange(r0, 1, 1, W).merge().setHorizontalAlignment('left').setFontSize(12);
    for (let i = 0; i < 5; i++) sh.getRange(r0 + 1, 2 + i * rooms.length, 1, rooms.length).merge();
    sh.getRange(r0 + 1, 1, 2 + PERIODS.length, W).setBorder(true, true, true, true, true, true, '#888888', SpreadsheetApp.BorderStyle.SOLID);
    sh.getRange(r0 + 3, 1, PERIODS.length, 1).setHorizontalAlignment('left');
  });
  sh.setColumnWidth(1, 130); sh.setColumnWidths(2, W - 1, 78);
  sh.setFrozenColumns(1);
}
