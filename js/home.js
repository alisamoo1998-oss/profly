// الرئيسية: إدارة الفصول، أرشفة السنة، التذكيرات
const TERM_NAMES = { 1: 'الأول', 2: 'الثاني', 3: 'الثالث' };

function viewDashboard() {
  const y = yearData(), t = S.term, st = termState();
  const label = { active: '<span class="text-emerald-400">نشط وقابل للتنقيط ●</span>', archived: '<span class="text-amber-300">مؤرشف ومغلق 🔒</span>', not_started: '<span class="text-slate-300">لم يبدأ بعد ○</span>' }[st];
  let act = '';
  if (!y.isArchived) {
    if (st === 'active') act = `<button class="btn-a" onclick="termAction(${t},'archive')">إنهاء وأرشفة الفصل</button>`;
    else if (st === 'archived') {
      if (t < 3 && y.termsStatus[t + 1] === 'not_started') act += `<button class="btn-g" onclick="termAction(${t + 1},'start')">بدء الفصل ${TERM_NAMES[t + 1]}</button>`;
      act += `<button class="btn-s" onclick="termAction(${t},'reopen')">إعادة فتح</button>`;
    } else act = `<button class="btn-g" onclick="termAction(${t},'start')">بدء الفصل</button>`;
  }
  const total = y.classes.reduce((a, c) => a + c.students.length, 0);
  return `<div class="space-y-4 fade-in">
    <div><h2 class="text-lg font-extrabold text-slate-800">مرحباً بك، أستاذ 👋</h2><p class="text-xs text-slate-500">${DAYS[new Date().getDay()]} • الفصل ${TERM_NAMES[t]}</p></div>
    <div class="bg-slate-800 text-white rounded-2xl p-3.5 flex items-center justify-between gap-2">
      <div><div class="text-[11px] text-slate-400">حالة الفصل ${TERM_NAMES[t]}</div><div class="text-xs font-extrabold mt-0.5">${label}</div></div>
      <div class="flex gap-1.5 flex-wrap">${act}</div>
    </div>
    <div class="grid grid-cols-2 gap-2.5">
      <div class="card text-center"><div class="text-xl font-extrabold">${y.classes.length}</div><div class="text-[11px] text-slate-500">أقسام مسندة</div></div>
      <div class="card text-center"><div class="text-xl font-extrabold">${total}</div><div class="text-[11px] text-slate-500">إجمالي التلاميذ</div></div>
    </div>
    <div class="card space-y-2">
      <h3 class="text-sm font-bold">دخول سريع للأقسام</h3>
      ${y.classes.length ? y.classes.map(c => `<div class="flex items-center justify-between bg-slate-50 rounded-xl p-2.5">
        <span class="text-xs font-bold">${esc(c.name)}</span>
        <div class="flex gap-1.5"><button class="btn-g" onclick="openClass('${c.id}','daily')">التقويم اليومي</button><button class="btn-s" onclick="openClass('${c.id}','grades')">كشف النقاط</button></div>
      </div>`).join('') : `<p class="empty">لا توجد أقسام بعد</p><button class="btn-g w-full" onclick="nav('classes')">إضافة قسمك الأول</button>`}
    </div>
    <div class="card">
      <div class="flex justify-between mb-3"><h3 class="text-sm font-bold">تذكيرات ومهام سريعة</h3><span class="text-[10px] text-slate-400">تُحذف المنجزة بعد 24 سا</span></div>
      <div class="flex gap-2 mb-3"><input id="rem-in" class="in" placeholder="أضف تذكيراً سريعاً..."><button class="btn-s" onclick="addReminder()">إضافة</button></div>
      <div class="space-y-2">${S.reminders.map(r => `<div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
        <div onclick="toggleReminder(${r.id})" class="flex items-center gap-2.5 cursor-pointer flex-1">
          <span class="w-4 h-4 rounded-md border flex items-center justify-center text-[10px] ${r.done ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'}">${r.done ? '✓' : ''}</span>
          <span class="text-xs ${r.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}">${esc(r.text)}</span></div>
        <button onclick="delReminder(${r.id})" class="text-slate-400 px-1">✕</button></div>`).join('')}</div>
    </div>
    <div class="card space-y-2"><h3 class="text-sm font-bold">النسخ الاحتياطي</h3><p class="text-[11px] text-slate-500">احفظ كل بياناتك في ملف واحد واستعدها عند تغيير الهاتف أو الحاسوب.</p>
      <div class="grid grid-cols-2 gap-2"><button class="btn-s" onclick="exportBackup()">⬇ تصدير JSON</button><button class="btn-w" onclick="$('bk-in').click()">⬆ استعادة</button></div>
      <input type="file" id="bk-in" accept=".json,application/json" class="hidden" onchange="importBackup(event)"></div>
    ${y.isArchived ? '' : `<button class="btn-w w-full" onclick="archiveYearSheet()">📦 أرشفة السنة وبدء سنة جديدة</button>`}
  </div>`;
}

function openClass(id, mode) { S.mode = mode; nav('classes', id); }

function termAction(term, type) {
  const n = 'الفصل ' + TERM_NAMES[term];
  const cfg = {
    archive: [`إنهاء وأرشفة ${n}`, 'سيتم إغلاق التنقيط لهذا الفصل مع حفظ كل السجلات.', 'نعم، أرشفة'],
    start: [`بدء ${n}`, 'سيتم تفعيل الفصل بنفس الأقسام والتلاميذ وسجل تقييم جديد يبدأ من الصفر.', 'بدء الآن'],
    reopen: [`إعادة فتح ${n}`, 'سيُفتح الفصل مؤقتاً لتعديل الأخطاء. تذكّر إعادة قفله بعد ذلك.', 'إعادة فتح']
  }[type];
  confirmSheet(cfg[0], cfg[1], cfg[2], () => {
    const y = yearData();
    if (type === 'archive') y.termsStatus[term] = 'archived';
    else {
      if (type === 'start') {
        if (term > 1 && y.termsStatus[term - 1] === 'active') y.termsStatus[term - 1] = 'archived';
        y.classes.forEach(c => c.students.forEach(s => getT(s, term)));
      }
      y.termsStatus[term] = 'active'; S.term = term;
    }
    save(); render(); toast('تم تحديث حالة ' + n);
  });
}

function archiveYearSheet() {
  confirmSheet('أرشفة السنة الدراسية', 'ستُجمَّد بيانات السنة الحالية (قراءة فقط) وتُفتح سنة جديدة بأقسام فارغة مع الاحتفاظ بسلوكياتك.', 'تأكيد الأرشفة', () => {
    const cur = S.year, start = parseInt(cur.split('-')[1]) || 2027, next = `${start}-${start + 1}`;
    yearData().isArchived = true;
    if (!S.years[next]) S.years[next] = newYear();
    S.term = 1; switchYear(next); toast(`تمت أرشفة ${cur} وفتح ${next}`);
  });
}

function addReminder() {
  const v = $('rem-in').value.trim(); if (!v) return;
  S.reminders.unshift({ id: Date.now(), text: v, done: false, completedAt: null }); save(); render();
}
function toggleReminder(id) {
  const r = S.reminders.find(x => x.id === id); if (!r) return;
  r.done = !r.done; r.completedAt = r.done ? Date.now() : null; save(); render();
}
function delReminder(id) { S.reminders = S.reminders.filter(r => r.id !== id); save(); render(); }
