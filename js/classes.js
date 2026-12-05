// الأقسام: القائمة، التقويم اليومي، كشف النقاط، السلوكيات
const LEVELS = ['1 ثانوي - جذع مشترك علوم','1 ثانوي - جذع مشترك آداب','2 ثانوي - آداب وفلسفة','2 ثانوي - علوم تجريبية','3 ثانوي - آداب وفلسفة','3 ثانوي - تسيير واقتصاد','3 ثانوي - علوم تجريبية'];
const curClass = () => yearData().classes.find(c => c.id === S.classId);

function viewClasses() {
  const y = yearData(), t = S.term;
  return `<div class="space-y-3 fade-in">
    <div class="flex items-center justify-between"><h2 class="text-base font-extrabold">الأقسام الدراسية</h2>
      ${y.isArchived ? '' : `<button class="btn-g" onclick="addClassSheet()">+ قسم جديد</button>`}</div>
    ${y.classes.length ? '' : '<p class="empty">لا توجد أقسام في هذه السنة</p>'}
    ${y.classes.map(c => `<div onclick="nav('classes','${c.id}')" class="card cursor-pointer"><div class="flex justify-between">
      <div><span class="chip">${esc(c.room)}</span><h3 class="font-extrabold mt-1.5">${esc(c.name)}</h3>
      <p class="text-xs text-slate-500">${esc(c.level)} • ${c.students.length} تلميذ</p></div>
      <div class="bg-emerald-50 px-3 py-1.5 rounded-2xl text-center"><span class="block text-[10px] text-emerald-700">معدل ف${t}</span><b class="text-emerald-700">${clsAvg(c, t)}</b></div>
    </div></div>`).join('')}</div>`;
}

function addClassSheet() {
  sheet(`<h3 class="font-bold text-base mb-3">إضافة قسم جديد</h3><div class="space-y-2.5">
    <input id="c-name" class="in" placeholder="اسم القسم (مثال: 2 آداب وفلسفة 1)">
    <select id="c-level" class="in">${LEVELS.map(l => `<option>${l}</option>`).join('')}</select>
    <input id="c-room" class="in" placeholder="القاعة (مثال: 12)">
    <select id="c-tests" class="in"><option value="1">فرض واحد (01)</option><option value="2">فرضان (02)</option></select>
    <button class="btn-g w-full py-3" onclick="addClass()">حفظ وإضافة القسم</button></div>`);
}
function addClass() {
  const name = $('c-name').value.trim();
  if (!name) return toast('أدخل اسم القسم', true);
  yearData().classes.push({ id: uid('c'), name, level: $('c-level').value, room: $('c-room').value.trim() || 'قاعة عامة', testsCount: +$('c-tests').value, students: [] });
  save(); closeSheet(); render(); toast('تمت إضافة القسم');
}
function classSettingsSheet() {
  const c = curClass();
  sheet(`<h3 class="font-bold text-base mb-3">إعدادات القسم</h3><p class="text-xs font-bold mb-2">عدد الفروض في الفصل:</p>
    <div class="grid grid-cols-2 gap-2 mb-4">${[1, 2].map(n => `<button onclick="setTests(${n})" class="p-3 rounded-xl border text-xs font-bold ${(c.testsCount || 1) === n ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}">${n === 1 ? 'فرض واحد (01)' : 'فرضان (02)'}</button>`).join('')}</div>
    <button class="btn-r w-full" onclick="delClassSheet()">🗑 حذف هذا القسم نهائياً</button>`);
}
function setTests(n) { curClass().testsCount = n; save(); closeSheet(); render(); toast('تم تحديث الإعدادات'); }
function delClassSheet() {
  confirmSheet('حذف القسم', 'سيُحذف القسم وكل تلاميذه ونقاطه نهائياً.', 'حذف', () => {
    const y = yearData(); y.classes = y.classes.filter(c => c.id !== S.classId); nav('classes'); toast('تم حذف القسم');
  }, true);
}
function addStudentSheet() {
  sheet(`<h3 class="font-bold text-base mb-3">إضافة تلاميذ</h3><div class="flex gap-2 mb-4"><input id="s-name" class="in" placeholder="اللقب والاسم"><button class="btn-g" onclick="addStudent()">إضافة</button></div>
    <div class="border border-dashed border-emerald-300 rounded-2xl p-4 text-center"><p class="text-xs font-bold mb-1">استيراد من Excel (.xlsx / .csv)</p>
    <p class="text-[11px] text-slate-500 mb-3">عمود اللقب وعمود الاسم، أو عمود واحد للاسم الكامل</p>
    <input type="file" id="xl-in" accept=".xlsx,.xls,.csv" class="hidden" onchange="importExcel(event)"><button class="btn-s" onclick="$('xl-in').click()">اختيار ملف</button></div>`);
}
function addStudent() {
  const v = $('s-name').value.trim(); if (!v) return toast('أدخل اسم التلميذ', true);
  const c = curClass(), s = { id: uid('st'), name: v, terms: { 1: emptyTerm(), 2: emptyTerm(), 3: emptyTerm() } };
  c.students.push(s); if (!S.studentId) S.studentId = s.id;
  save(); closeSheet(); render(); toast('تمت إضافة التلميذ');
}

function viewClass() {
  const c = curClass(); if (!c) return viewClasses();
  const y = yearData(), t = S.term, ed = editable(), st = termState();
  const body = !c.students.length ? `<div class="card text-center"><p class="text-xs font-bold mb-2">قائمة التلاميذ فارغة</p><button class="btn-g" onclick="addStudentSheet()">إضافة تلميذ</button></div>`
    : S.mode === 'daily' ? viewDaily(c, t, ed) : viewGrades(c, t, ed);
  return `<div class="space-y-3 fade-in">
    <div class="flex items-center justify-between"><button class="btn-w" onclick="nav('classes')">→ الأقسام</button>
      <div class="text-center"><h2 class="text-sm font-extrabold">${esc(c.name)}</h2><span class="text-[10px] text-slate-500">${c.students.length} تلميذ • الفصل ${t}</span></div>
      ${y.isArchived ? '<div class="w-8"></div>' : `<div class="flex gap-1.5"><button class="btn-w" onclick="classSettingsSheet()">⚙</button><button class="btn-g" onclick="addStudentSheet()">+ تلميذ</button></div>`}</div>
    ${ed ? '' : `<div class="warn">${st === 'archived' ? `الفصل ${t} مؤرشف ومغلق` : `الفصل ${t} لم يبدأ بعد`}</div>`}
    <div class="grid grid-cols-2 gap-1.5 bg-slate-200/80 p-1 rounded-2xl">${[['daily', 'التقويم اليومي للحصة'], ['grades', 'الكشف والفروض']].map(([m, l]) =>
      `<button onclick="setMode('${m}')" class="py-2 rounded-xl text-xs font-bold ${S.mode === m ? 'bg-slate-900 text-white' : 'text-slate-600'}">${l}</button>`).join('')}</div>
    ${body}</div>`;
}
function setMode(m) { S.mode = m; S.q = ''; S.qf = 'all'; render(); }
function setQ(v) { S.q = v; render(); keepFocus('q-in'); }
function setQF(v) { S.qf = v; render(); }

function searchBox(count, shown, filters) {
  return `<div class="card space-y-2 !p-3">
    <div class="flex gap-2"><input id="q-in" class="in !py-1.5 !text-xs" value="${esc(S.q)}" oninput="setQ(this.value)" placeholder="بحث بالاسم أو الرقم التسلسلي...">
    ${S.mode === 'daily' ? `<button class="btn-w !text-[11px] shrink-0" onclick="behSheet()">السلوكيات</button>` : ''}</div>
    <div class="flex items-center justify-between text-[10px] font-bold"><div class="flex gap-1">${filters.map(([k, l]) =>
      `<button onclick="setQF('${k}')" class="px-2 py-1 rounded-lg ${S.qf === k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}">${l}</button>`).join('')}</div>
      <span class="text-slate-400">معروض: ${shown}/${count}</span></div></div>`;
}
const matchQ = (s, n) => { const q = S.q.trim().toLowerCase(); return !q || s.name.toLowerCase().includes(q) || String(n) === q; };

function viewDaily(c, t, ed) {
  const list = c.students.map((s, i) => ({ s, n: i + 1, p: behPts(s, t) })).filter(({ s, n, p }) => matchQ(s, n) &&
    (S.qf === 'all' || (S.qf === 'pos' && p > 0) || (S.qf === 'neg' && p < 0)));
  const cur = c.students.find(s => s.id === S.studentId) || c.students[0];
  const logs = getT(cur, t).behaviorLogs, tot = behPts(cur, t);
  const btns = pos => S.behaviors.filter(b => pos ? b.points > 0 : b.points < 0).map(b =>
    `<button ${ed ? '' : 'disabled'} onclick="record('${cur.id}','${b.id}')" class="beh ${pos ? 'pos' : 'neg'}"><span>${esc(b.label)}</span><b>${sign(b.points)}</b></button>`).join('');
  return `<div class="space-y-3">
    <div class="bg-slate-900 text-white p-3 rounded-2xl flex items-center justify-between">
      <div><span class="text-[10px] text-slate-400">التلميذ المحدد (#${c.students.indexOf(cur) + 1})</span><h3 class="text-sm font-extrabold">${esc(cur.name)}</h3><span class="text-[10px] text-slate-300">حركات الفصل ${t}: ${logs.length} • التقويم: ${evalOf(cur, t)}/20</span></div>
      <div class="flex items-center gap-2">${yearData().isArchived ? '' : `<button onclick="delStudentSheet('${cur.id}')" class="bg-rose-500/20 border border-rose-400/40 text-rose-200 px-2.5 py-1.5 rounded-xl text-[11px] font-bold">🗑 حذف</button>`}${ed && logs.length ? `<button onclick="undo('${cur.id}')" class="bg-amber-500/20 border border-amber-400/40 text-amber-200 px-2.5 py-1.5 rounded-xl text-[11px] font-bold">↩ تراجع</button>` : ''}
      <div class="bg-white/10 px-3 py-1.5 rounded-xl text-center"><span class="block text-[9px] text-slate-300">الرصيد</span><b class="${tot >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${sign(tot)}</b></div></div></div>
    ${searchBox(c.students.length, list.length, [['all', `الكل (${c.students.length})`], ['pos', 'رصيد موجب'], ['neg', 'رصيد سالب']])}
    ${list.length ? `<div class="grid grid-cols-3 gap-1.5 overflow-y-auto" style="max-height:12rem">${list.map(({ s, n, p }) =>
      `<button onclick="pick('${s.id}')" class="p-2 rounded-xl border text-right ${s.id === cur.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 border-slate-200'}">
        <div class="flex justify-between text-[10px] font-extrabold"><span>#${n}</span><span class="${s.id === cur.id ? 'text-emerald-300' : p > 0 ? 'text-emerald-600' : p < 0 ? 'text-rose-600' : 'text-slate-400'}">${sign(p)}</span></div>
        <div class="text-[11px] font-bold truncate mt-1">${esc(s.name)}</div></button>`).join('')}</div>` : '<p class="empty">لا توجد نتائج</p>'}
    <div class="card !p-3"><div class="text-xs font-extrabold text-emerald-700 mb-2">👍 السلوكيات الإيجابية</div><div class="grid grid-cols-2 gap-1.5">${btns(true)}</div></div>
    <div class="card !p-3"><div class="text-xs font-extrabold text-rose-700 mb-2">👎 السلوكيات السلبية</div><div class="grid grid-cols-2 gap-1.5">${btns(false)}</div></div>
    <div class="card !p-3"><div class="text-xs font-bold mb-2">سجل حركات التلميذ (الفصل ${t}):</div>
      ${logs.length ? `<div class="space-y-1.5 overflow-y-auto" style="max-height:9rem">${logs.map(l => `<div class="flex justify-between text-xs p-2 rounded-xl bg-slate-50">
        <span><b class="${l.points > 0 ? 'text-emerald-600' : 'text-rose-600'}">${sign(l.points)}</b> ${esc(l.label)}</span><span class="text-[10px] text-slate-400">${l.time}</span></div>`).join('')}</div>` : '<p class="text-[11px] text-slate-400">لا توجد حركات بعد.</p>'}</div>
  </div>`;
}
function pick(id) { S.studentId = id; render(); }
function findSt(id) { return curClass().students.find(s => s.id === id); }
function record(sid, bid) {
  if (!editable()) return toast('هذا الفصل مغلق أو مؤرشف', true);
  const b = S.behaviors.find(x => x.id === bid), s = findSt(sid); if (!b || !s) return;
  const d = new Date(), p = n => String(n).padStart(2, '0');
  getT(s, S.term).behaviorLogs.unshift({ id: uid('log'), label: b.label, points: b.points, time: `${p(d.getDate())}/${p(d.getMonth() + 1)} • ${p(d.getHours())}:${p(d.getMinutes())}` });
  save(); render(); toast(`${s.name}: ${b.label} (${sign(b.points)})`);
}
function undo(sid) {
  if (!editable()) return;
  const r = getT(findSt(sid), S.term).behaviorLogs.shift();
  if (r) { save(); render(); toast('تم التراجع عن: ' + r.label); }
}

function behSheet() {
  sheet(`<div class="flex justify-between mb-3"><h3 class="font-bold text-base">تخصيص السلوكيات</h3><button onclick="closeSheet()">✕</button></div>
    <div class="grid grid-cols-3 gap-2 mb-3"><input id="nb-l" class="in col-span-2" placeholder="اسم السلوك"><input id="nb-p" type="number" step="0.5" class="in text-center" placeholder="+1 / -0.5"></div>
    <button class="btn-g w-full mb-3" onclick="addBeh()">+ إضافة</button>
    <div class="space-y-2">${S.behaviors.map(b => `<div class="flex gap-2 items-center">
      <input class="in" value="${esc(b.label)}" onchange="editBeh('${b.id}','label',this.value)">
      <input type="number" step="0.5" class="in !w-20 text-center" value="${b.points}" onchange="editBeh('${b.id}','points',this.value)">
      <button onclick="delBeh('${b.id}')" class="text-slate-400">🗑</button></div>`).join('')}</div>`);
}
function addBeh() {
  const l = $('nb-l').value.trim(), p = parseFloat($('nb-p').value);
  if (!l || isNaN(p) || p === 0) return toast('أدخل الاسم وقيمة النقطة (موجبة أو سالبة)', true);
  S.behaviors.push({ id: uid('b'), label: l, points: p }); save(); behSheet(); render();
}
function editBeh(id, f, v) {
  const b = S.behaviors.find(x => x.id === id); if (!b) return;
  if (f === 'label' && v.trim()) b.label = v.trim();
  if (f === 'points' && !isNaN(parseFloat(v)) && parseFloat(v) !== 0) b.points = parseFloat(v);
  save(); render();
}
function delBeh(id) { S.behaviors = S.behaviors.filter(b => b.id !== id); save(); behSheet(); render(); }

function viewGrades(c, t, ed) {
  const n = c.testsCount || 1, rows = c.students.map((s, i) => ({ s, i: i + 1, a: stAvg(s, t, n) }));
  const avgs = rows.map(r => r.a), pass = avgs.filter(a => a >= 10).length;
  const list = rows.filter(r => matchQ(r.s, r.i) && (S.qf === 'all' || (S.qf === 'pass' && r.a >= 10) || (S.qf === 'fail' && r.a < 10)));
  const fields = [['eval', 'التقويم'], ['test1', n === 2 ? 'فرض 1' : 'الفرض'], ...(n === 2 ? [['test2', 'فرض 2']] : []), ['exam', 'الاختبار']];
  return `<div class="space-y-3">
    <div class="grid grid-cols-4 gap-1.5 bg-slate-900 text-white p-3 rounded-2xl text-center text-[9px] text-slate-400">
      <div>معدل القسم<b class="block text-xs text-emerald-400">${clsAvg(c, t)}</b></div><div>نسبة النجاح<b class="block text-xs text-cyan-300">${Math.round(pass / rows.length * 100)}%</b></div>
      <div>أعلى معدل<b class="block text-xs text-blue-300">${Math.max(...avgs).toFixed(2)}</b></div><div>أدنى معدل<b class="block text-xs text-amber-300">${Math.min(...avgs).toFixed(2)}</b></div></div>
    ${searchBox(rows.length, list.length, [['all', `الكل (${rows.length})`], ['pass', `ناجح ≥10 (${pass})`], ['fail', `أقل من 10 (${rows.length - pass})`]])}
    <div class="card !p-3 flex items-center justify-between gap-3"><div><b class="text-xs">التقويم المستمر = القاعدة + رصيد السلوكيات</b><p class="text-[10px] text-slate-500">يُحسب تلقائياً من حصصك (بين 0 و20)، ويمكنك تعديله يدوياً في نهاية الفصل.</p></div>
      <label class="text-center text-[10px] font-bold text-slate-500">القاعدة<input type="number" step="0.5" min="0" max="20" value="${evalBase(t)}" ${ed ? '' : 'disabled'} onchange="setBase(this.value)" class="in !w-16 text-center !p-1.5"></label></div>
    <div class="space-y-2">${list.map(({ s, i, a }) => { const x = getT(s, t), bp = behPts(s, t); return `<div class="card !p-2.5">
      <div class="flex justify-between items-center mb-1.5"><div class="flex items-center gap-2"><span class="w-6 h-6 rounded-lg bg-slate-100 text-[10px] font-extrabold flex items-center justify-center">${i}</span>
        <div><span class="text-xs font-bold block">${esc(s.name)} ${yearData().isArchived ? '' : `<button onclick="delStudentSheet('${s.id}')" class="text-slate-400 text-[11px]">🗑</button>`}</span><span class="text-[10px] font-semibold ${bp >= 0 ? 'text-emerald-600' : 'text-rose-600'}">تراكمي: ${sign(bp)}</span></div></div>
        <span class="px-2.5 py-0.5 rounded-lg border text-xs font-extrabold ${a >= 10 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-rose-700 bg-rose-50 border-rose-200'}">${a.toFixed(2)}</span></div>
      <div class="grid grid-cols-${fields.length} gap-1.5">${fields.map(([f, l]) => `<div class="bg-slate-50 p-1 rounded-xl border border-slate-200 text-center">
        <label class="block text-[9px] font-bold text-slate-400">${l}${f === 'eval' ? (x.evalAdj ? ` <button onclick="resetEval('${s.id}')" title="العودة للحساب التلقائي" class="text-emerald-600">↺</button>` : ' <span class="text-emerald-600">تلقائي</span>') : ''}</label>
        <input type="number" step="0.25" min="0" max="20" value="${f === 'eval' ? evalOf(s, t) : x[f]}" ${ed ? '' : 'disabled'} onchange="setScore('${s.id}','${f}',this.value)" class="w-full text-center bg-transparent font-bold text-xs focus:outline-none"></div>`).join('')}</div></div>`; }).join('')}</div></div>`;
}
function setScore(sid, f, v) {
  if (!editable()) return;
  let n = parseFloat(v); if (isNaN(n) || n < 0) n = 0; if (n > 20) n = 20;
  const s = findSt(sid), x = getT(s, S.term);
  if (f === 'eval') x.evalAdj = +(n - (evalBase(S.term) + behPts(s, S.term))).toFixed(2); else x[f] = n;
  save(); render();
}

function delStudentSheet(id) {
  const s = findSt(id); if (!s) return;
  confirmSheet('حذف التلميذ', `سيُحذف «${esc(s.name)}» بكل نقاطه وسجلاته في جميع الفصول نهائياً.`, 'حذف', () => {
    const c = curClass(); c.students = c.students.filter(x => x.id !== id);
    if (S.studentId === id) S.studentId = c.students[0] ? c.students[0].id : null;
    save(); render(); toast('تم حذف التلميذ');
  }, true);
}

function resetEval(sid) { if (!editable()) return; getT(findSt(sid), S.term).evalAdj = 0; save(); render(); toast('عاد التقويم للحساب التلقائي'); }
function setBase(v) {
  const b = parseFloat(v); if (!editable()) return;
  if (isNaN(b) || b < 0 || b > 20) { toast('قيمة غير صالحة', true); return render(); }
  const y = yearData(); (y.evalBases || (y.evalBases = {}))[S.term] = b; save(); render();
}
