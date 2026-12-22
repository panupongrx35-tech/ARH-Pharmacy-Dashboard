/**
 * ข้อมูลกลางของ ARH Pharmacy Dashboard
 * - รวมบันทึกการผลิตยาและอุณหภูมิจากทุกเครื่องไว้ใน Google Sheet เดียว
 * - นับจำนวนเคมีบำบัดต่อเดือนจากชีต Chemo Prep Record โดยอ่านเฉพาะคอลัมน์ A (วันที่และลำดับ)
 *
 * วิธีใช้: เลือกฟังก์ชัน setup แล้วกด Run หนึ่งครั้ง จากนั้น Deploy เป็น Web app
 */
var CHEMO_ID = '1uWigehdZoyKLjcs2QCHzeeglZP144Kb988THaj9SLVc';
var CHEMO_TAB = 'Chemo Prep Record';
var LOG = ['id', 'd', 'n', 's', 'lot', 'exp', 'q', 'by', 'to', 'note', 'savedAt', 'deleted'];
var TEMP = ['cell', 'value', 'savedAt'];

function setup() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SHEET')) {
    var ss = SpreadsheetApp.create('ข้อมูลกลาง ARH Pharmacy Dashboard');
    makeTab_(ss, 'ProdLog', LOG);
    makeTab_(ss, 'Temp', TEMP);
    p.setProperty('SHEET', ss.getId());
  }
  if (!p.getProperty('KEY')) p.setProperty('KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 12));
  var chemo = chemoMonths_();
  console.log('รหัสเชื่อมต่อ: ' + p.getProperty('KEY'));
  console.log('ชีตข้อมูลกลาง: https://docs.google.com/spreadsheets/d/' + p.getProperty('SHEET'));
  console.log('เคมีบำบัดต่อเดือน: ' + JSON.stringify(chemo));
}

function makeTab_(ss, name, cols) {
  var sh = ss.insertSheet(name);
  sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');
  sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
  sh.setFrozenRows(1);
}

function doGet() { return out_({ ok: true, app: 'arh-dashboard' }); }

function doPost(e) {
  var p = PropertiesService.getScriptProperties(), req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out_({ error: 'bad_request' }); }
  if (!p.getProperty('KEY') || String(req.key) !== p.getProperty('KEY')) return out_({ error: 'bad_key' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ error: 'busy' });
  try {
    var ss = SpreadsheetApp.openById(p.getProperty('SHEET')), now = new Date().toISOString();
    var log = syncLog_(ss.getSheetByName('ProdLog'), req.add || [], req.del || [], now);
    var temp = syncTemp_(ss.getSheetByName('Temp'), req.temp || {}, now, String(req.since || ''));
    SpreadsheetApp.flush();
    return out_({ ok: true, log: log, temp: temp, chemo: chemoCached_(), at: now });
  } catch (x) {
    console.error(x);
    return out_({ error: 'server' });
  } finally { lock.releaseLock(); }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// ข้อความล้วน จำกัดความยาว และไม่ให้กลายเป็นสูตร
function txt_(v) { var s = String(v == null ? '' : v).slice(0, 300); return /^[=+@]/.test(s) || /^-\D/.test(s) ? ' ' + s : s; }
function rows_(sh, n) { var k = sh.getLastRow() - 1; return k > 0 ? sh.getRange(2, 1, k, n).getDisplayValues() : []; }
function append_(sh, rows, n) {
  if (!rows.length) return;
  var at = sh.getLastRow() + 1, need = at + rows.length - 1 - sh.getMaxRows();
  if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), need + 200);
  sh.getRange(at, 1, rows.length, n).setNumberFormat('@').setValues(rows);
}

function syncLog_(sh, add, del, now) {
  var R = rows_(sh, LOG.length), at = {}, fresh = [];
  R.forEach(function (r, i) { at[r[0]] = i; });
  add.slice(0, 2000).forEach(function (e) {
    var id = String(e.id || '');
    if (!/^[\w-]{8,40}$/.test(id) || at[id] != null) return;
    var row = LOG.map(function (k) { return k === 'savedAt' ? now : k === 'deleted' ? '' : txt_(e[k]); });
    at[id] = R.length; R.push(row); fresh.push(row);
  });
  append_(sh, fresh, LOG.length);
  del.slice(0, 2000).forEach(function (id) {
    var i = at[String(id)];
    if (i == null || R[i][11]) return;
    R[i][11] = now; sh.getRange(i + 2, 12).setValue(now); // เก็บแถวไว้ แค่ทำเครื่องหมายว่าลบ
  });
  return R.filter(function (r) { return r[0] && !r[11]; }).map(function (r) {
    var o = {}; LOG.slice(0, 10).forEach(function (k, j) { o[k] = r[j].trim(); }); return o;
  });
}

// cell = "v|fridge|2026-12|1a" (ค่าอุณหภูมิ) หรือ "who|room|2026-12|1r" (ชื่อผู้บันทึก)
function syncTemp_(sh, set, now, since) {
  var R = rows_(sh, TEMP.length), at = {}, fresh = [], o = {};
  R.forEach(function (r, i) { at[r[0]] = i; });
  Object.keys(set).slice(0, 2000).forEach(function (k) {
    if (!/^(v|who)\|(fridge|room)\|\d{4}-\d\d\|\d{1,2}[aprc]$/.test(k)) return;
    var row = [k, txt_(set[k]), now];
    if (at[k] == null) { at[k] = R.length; R.push(row); fresh.push(row); return; }
    R[at[k]] = row;
    if (at[k] < R.length - fresh.length) sh.getRange(at[k] + 2, 1, 1, 3).setValues([row]);
  });
  append_(sh, fresh, TEMP.length);
  R.forEach(function (r) { if (r[0].split('|')[2] >= since) o[r[0]] = r[1].trim(); });
  return o;
}

function chemoCached_() {
  var c = CacheService.getScriptCache(), v = c.get('chemo');
  if (v) return JSON.parse(v);
  try { var m = chemoMonths_(); c.put('chemo', JSON.stringify(m), 600); return m; }
  catch (x) { console.error(x); return null; }
}

// คอลัมน์ A: แถววันที่เปิดวันใหม่ แถวตัวเลขคือ 1 รายที่เตรียม รองรับปี พ.ศ. และ ค.ศ.
function chemoMonths_() {
  var sh = SpreadsheetApp.openById(CHEMO_ID).getSheetByName(CHEMO_TAB), ym = '', n = {}, last = '';
  sh.getRange(1, 1, sh.getLastRow(), 1).getDisplayValues().forEach(function (r) {
    var s = r[0].trim(), m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) { var y = +m[3] > 2400 ? m[3] - 543 : +m[3]; ym = y + '-' + ('0' + m[2]).slice(-2); last = ym + '-' + ('0' + m[1]).slice(-2); }
    else if (ym && /^\d+$/.test(s)) n[ym] = (n[ym] || 0) + 1;
  });
  return { n: n, last: last };
}
