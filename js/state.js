// الحالة والحفظ المحلي والحسابات
const KEY = 'rafiq_v1';
const DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const BEHAVIORS = [['أتقن',2],['صحيح',1],['ممتاز',2],['حفظ',1],['مؤدب',1],['حل الواجب',.5],['تطبيق عملي',5],['إنجاز مشروع',2],
  ['خطأ',-1],['لم يتقن',-2],['لم يحل الواجب',-.5],['لم يحفظ',-1],['لا مبالاة',-1],['التحدث أثناء الدرس',-1],['النوم في الحصة',-.5],
  ['استعمال الهاتف',-.5],['نسيان الكتاب',-.5],['مشاغب',-2]].map(([label, points], i) => ({ id: 'b' + (i + 1), label, points }));

const emptyTerm = () => ({ eval: 0, test1: 0, test2: 0, exam: 0, behaviorLogs: [] });
const newYear = () => ({ isArchived: false, termsStatus: { 1: 'active', 2: 'not_started', 3: 'not_started' }, classes: [] });
const defaults = () => ({ tab: 'dashboard', classId: null, mode: 'daily', studentId: null, q: '', qf: 'all', term: 1,
  year: '2026-2027', behaviors: BEHAVIORS, years: { '2026-2027': newYear() }, reminders: [], schedule: [], absences: [],
  lessonsByClass: {}, evalBase: 12, theme: '', sc: 'all', tsub: 'schedule' });

let S = load();
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw), now = Date.now();
      p.reminders = (p.reminders || []).filter(r => !(r.done && r.completedAt && now - r.completedAt >= 864e5));
      return { ...defaults(), ...p };
    }
  } catch (e) { console.error(e); }
  return defaults();
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.error(e); } };

const yearData = () => S.years[S.year];
const termState = () => yearData().isArchived ? 'archived' : (yearData().termsStatus[S.term] || 'not_started');
const editable = () => termState() === 'active';
const getT = (st, t) => st.terms[t] || (st.terms[t] = emptyTerm());
const behPts = (st, t) => +getT(st, t).behaviorLogs.reduce((a, l) => a + Number(l.points || 0), 0).toFixed(2);
const evalBase = t => { const b = yearData().evalBases; return b && b[t] != null ? b[t] : S.evalBase; };
const evalOf = (st, t) => +Math.min(20, Math.max(0, evalBase(t) + behPts(st, t) + (getT(st, t).evalAdj || 0))).toFixed(2);
const testsAvg = (st, t, n) => { const x = getT(st, t); return n === 2 ? (x.test1 + x.test2) / 2 : x.test1; };
const stAvg = (st, t, n = 1) => { const x = getT(st, t); return +(((evalOf(st, t) + testsAvg(st, t, n)) / 2 + x.exam * 2) / 3).toFixed(2); };
const clsAvg = (c, t) => c.students.length ? +(c.students.reduce((a, s) => a + stAvg(s, t, c.testsCount || 1), 0) / c.students.length).toFixed(2) : 0;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const sign = n => n > 0 ? '+' + n : '' + n;
