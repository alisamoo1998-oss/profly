// فضاء الأستاذ: التوقيت الأسبوعي، الغياب والتعويض، سير الدروس
const TIMES = { 2: ['08:00 - 10:00', '10:00 - 12:00', '13:30 - 15:30', '15:30 - 17:30'],
  1: ['08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '13:30 - 14:30', '14:30 - 15:30', '15:30 - 16:30', '16:30 - 17:30'] };
const dayOf = v => DAYS[new Date(v + 'T12:00:00').getDay()];
const WORKDAYS = DAYS.slice(0, 5);
function setTSub(k) { S.tsub = k; save(); render(); }

function viewTeacher() {
  const sub = S.tsub || 'schedule';
  const tabs = [['schedule', 'التوقيت الأسبوعي'], ['absences', 'الغياب والتعويض'], ['lessons', 'سير الدروس']];
  return `<div class="space-y-4 fade-in"><div><h2 class="text-base font-extrabold">فضاء الأستاذ الشخصي</h2><p class="text-xs text-slate-500">التوقيت، الغيابات والتعويضات، وسير الدروس</p></div>
    <div class="grid grid-cols-3 gap-1.5 bg-slate-200/80 p-1 rounded-2xl">${tabs.map(([k, l]) => `<button onclick="setTSub('${k}')" class="py-2 rounded-xl text-xs font-bold ${sub === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}">${l}</button>`).join('')}</div>
    ${sub === 'schedule' ? tSchedule() : sub === 'absences' ? tAbsences() : tLessons()}</div>`;
}

function tSchedule() {
  return `<button class="btn-g w-full" onclick="slotSheet()">+ إضافة حصة للتوقيت الأسبوعي</button>` + WORKDAYS.map(d => {
    const sl = S.schedule.filter(s => s.day === d).sort((a, b) => a.time.localeCompare(b.time));
    return `<div class="card !p-3.5"><div class="text-xs font-extrabold text-emerald-700 mb-2 flex justify-between"><span>${d}</span><span class="text-[10px] text-slate-400 font-normal">${sl.length} حصص</span></div>
      ${sl.length ? sl.map(s => `<div class="flex items-center justify-between p-2.5 rounded-xl text-xs border mb-1.5 ${s.duration === 2 ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-100'}">
        <div><b>${esc(s.className)}</b> <span class="chip">${esc(s.subject)} (${s.duration} سا)</span></div>
        <div class="flex items-center gap-2"><span class="text-[10px] font-bold">${s.time} • ق ${esc(s.room)}</span><button onclick="delSlot('${s.id}')" class="text-slate-400">🗑</button></div></div>`).join('') : '<p class="text-[11px] text-slate-400">لا توجد حصص مبرمجة</p>'}</div>`;
  }).join('');
}
function slotSheet() {
  const cl = yearData().classes;
  if (!cl.length) return toast('أضف قسماً دراسياً أولاً', true);
  sheet(`<h3 class="font-bold text-base mb-3">تعيين حصة في الجدول</h3><div class="space-y-2.5">
    <div class="grid grid-cols-2 gap-2"><select id="sl-day" class="in">${WORKDAYS.map(d => `<option>${d}</option>`).join('')}</select>
    <select id="sl-sub" class="in" onchange="slotTimes()"><option value="تاريخ وجغرافيا|2">تاريخ وجغرافيا (2 سا)</option><option value="تاريخ|1">تاريخ (1 سا)</option><option value="جغرافيا|1">جغرافيا (1 سا)</option></select></div>
    <div class="grid grid-cols-2 gap-2"><select id="sl-time" class="in"></select><input id="sl-room" class="in" placeholder="القاعة"></div>
    <select id="sl-class" class="in">${cl.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
    <button class="btn-g w-full py-3" onclick="addSlot()">حفظ الحصة</button></div>`);
  slotTimes();
}
function slotTimes() { $('sl-time').innerHTML = TIMES[+$('sl-sub').value.split('|')[1]].map(t => `<option>${t}</option>`).join(''); }
function addSlot() {
  const [subject, d] = $('sl-sub').value.split('|'), c = yearData().classes.find(x => x.id === $('sl-class').value);
  if (!c) return;
  S.schedule.push({ id: uid('sl'), day: $('sl-day').value, time: $('sl-time').value, duration: +d, classId: c.id, className: c.name, subject, room: $('sl-room').value.trim() || 'عامة' });
  save(); closeSheet(); render(); toast('تمت إضافة الحصة');
}
function delSlot(id) { S.schedule = S.schedule.filter(s => s.id !== id); save(); render(); }

function tAbsences() {
  return `<button class="btn-s w-full" onclick="absSheet()">+ تسجيل غياب / ظرف خارجي واستخراج التعويض</button>` + (S.absences.length ? '' : '<p class="empty">لا توجد غيابات مسجلة</p>') +
    S.absences.map(ab => `<div class="card space-y-2.5"><div class="flex justify-between border-b border-slate-100 pb-2"><div>
      <span class="chip">${ab.dayName} • ${ab.date}</span> <span class="chip">${ab.type === 'external' ? 'ظرف خارجي' : 'غياب الأستاذ'}</span><div class="text-xs font-bold mt-1">${esc(ab.reason)}</div></div>
      <button onclick="delAbs(${ab.id})" class="text-slate-400">🗑</button></div>
      ${ab.missedClasses.length ? ab.missedClasses.map(m => `<div class="p-2.5 rounded-xl border flex items-center justify-between ${m.compensated ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}">
        <div><div class="text-xs font-bold">${esc(m.className)} <span class="text-[10px] font-normal text-slate-500">(${esc(m.subject)})</span></div><div class="text-[10px] text-slate-500">التوقيت الأصلي: ${m.time}</div>
        ${m.compensated ? `<div class="text-[10px] text-emerald-700 font-bold">تم التعويض: ${m.compDate}</div>` : ''}</div>
        <button onclick="toggleComp(${ab.id},'${m.id}')" class="${m.compensated ? 'btn-g' : 'btn-a'} !text-[10px] !px-2.5 !py-1.5">${m.compensated ? 'تم التعويض ✅' : 'تأكيد التعويض'}</button></div>`).join('') : '<p class="text-[11px] text-slate-400">لم تكن هناك حصص مبرمجة.</p>'}</div>`).join('');
}
function absSheet() {
  sheet(`<h3 class="font-bold text-base mb-3">تسجيل توقف أو غياب</h3><div class="space-y-2.5">
    <div class="grid grid-cols-2 gap-2"><select id="ab-scope" class="in" onchange="absPrev()"><option value="full">يوم كامل</option><option value="single">حصة / قسم محدد</option></select>
    <select id="ab-type" class="in"><option value="teacher">غياب من طرف الأستاذ</option><option value="external">ظرف خارجي (إضراب / فرض مادة أخرى)</option></select></div>
    <input type="date" id="ab-date" class="in" onchange="absPrev()"><div id="ab-prev" class="warn">اختر التاريخ لعرض حصصك المبرمجة...</div>
    <input id="ab-reason" class="in" placeholder="تفاصيل السبب"><button class="btn-s w-full py-3" onclick="addAbs()">تسجيل وجدولة التعويض</button></div>`);
}
function absPrev() {
  const v = $('ab-date').value; if (!v) return;
  const d = dayOf(v), sl = S.schedule.filter(s => s.day === d);
  $('ab-prev').innerHTML = !sl.length ? `يوم ${d}: لا توجد حصص مبرمجة في جدولك.` : $('ab-scope').value === 'single'
    ? `<select id="ab-slot" class="in">${sl.map(s => `<option value="${s.id}">${esc(s.className)} (${esc(s.subject)} • ${s.time})</option>`).join('')}</select>`
    : `يوم ${d} (يوم كامل) — ${sl.length} حصص للتعويض:<br>` + sl.map(s => `• ${esc(s.className)} (${s.time})`).join('<br>');
}
function addAbs() {
  const date = $('ab-date').value, reason = $('ab-reason').value.trim();
  if (!date || !reason) return toast('حدد التاريخ والسبب', true);
  let sl = S.schedule.filter(s => s.day === dayOf(date));
  if ($('ab-scope').value === 'single' && sl.length) { const id = $('ab-slot') && $('ab-slot').value; sl = sl.filter(s => s.id === id); }
  S.absences.unshift({ id: Date.now(), date, dayName: dayOf(date), scope: $('ab-scope').value, type: $('ab-type').value, reason,
    missedClasses: sl.map(s => ({ id: uid('mc'), className: s.className, time: s.time, subject: `${s.subject} (${s.duration} سا)`, compensated: false, compDate: '' })) });
  save(); closeSheet(); render(); toast('تم التسجيل وجدولة التعويض');
}
function toggleComp(aid, mid) {
  const a = S.absences.find(x => x.id === aid), m = a && a.missedClasses.find(x => x.id === mid); if (!m) return;
  m.compensated = !m.compensated; m.compDate = m.compensated ? new Date().toISOString().slice(0, 10) : ''; save(); render();
}
function delAbs(id) { S.absences = S.absences.filter(a => a.id !== id); save(); render(); }

function tLessons() {
  const cls = yearData().classes;
  if (!cls.length) return '<p class="empty">أضف أقساماً أولاً</p>';
  return cls.map(c => {
    const ls = S.lessonsByClass[c.id] || [], last = [...ls].reverse().find(l => l.done);
    return `<div class="card space-y-2.5"><div class="flex justify-between border-b border-slate-100 pb-2"><div><h3 class="font-extrabold text-xs">${esc(c.name)}</h3>
      <p class="text-[10px] text-emerald-700 font-bold mt-0.5">آخر درس منجز: ${last ? esc(last.title) + ' (' + last.subject + ')' : 'لا يوجد بعد'}</p></div>
      <button class="btn-g" onclick="lessonSheet('${c.id}')">+ درس</button></div>
      ${ls.length ? ls.map(l => `<div class="flex items-center justify-between p-2 rounded-xl border ${l.done ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}">
        <div onclick="toggleLesson('${c.id}','${l.id}')" class="flex items-center gap-2 cursor-pointer flex-1"><span class="w-4 h-4 rounded border flex items-center justify-center text-[10px] ${l.done ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'}">${l.done ? '✓' : ''}</span>
        <span><span class="chip">${l.subject}</span> <span class="text-xs font-semibold">${esc(l.title)}</span></span></div>
        <div class="flex gap-1"><button onclick="lessonSheet('${c.id}','${l.id}')">✏️</button><button onclick="delLesson('${c.id}','${l.id}')">🗑</button></div></div>`).join('') : '<p class="text-[11px] text-slate-400">لا توجد دروس مسجلة.</p>'}</div>`;
  }).join('');
}
function lessonSheet(cid, lid) {
  const l = lid ? (S.lessonsByClass[cid] || []).find(x => x.id === lid) : null;
  sheet(`<h3 class="font-bold text-base mb-3">${l ? 'تعديل الدرس' : 'إضافة درس'}</h3><div class="space-y-2.5">
    <select id="ls-sub" class="in"><option ${l && l.subject === 'جغرافيا' ? '' : 'selected'}>تاريخ</option><option ${l && l.subject === 'جغرافيا' ? 'selected' : ''}>جغرافيا</option></select>
    <input id="ls-title" class="in" placeholder="عنوان الوضعية التعلمية / الدرس" value="${l ? esc(l.title) : ''}">
    <label class="flex items-center gap-2 text-xs font-bold"><input type="checkbox" id="ls-done" ${l && l.done ? 'checked' : ''}> تم الانتهاء من هذا الدرس</label>
    <button class="btn-g w-full py-3" onclick="saveLesson('${cid}','${lid || ''}')">حفظ الدرس</button></div>`);
}
function saveLesson(cid, lid) {
  const title = $('ls-title').value.trim(); if (!title) return toast('أدخل عنوان الدرس', true);
  const arr = S.lessonsByClass[cid] || (S.lessonsByClass[cid] = []), v = { subject: $('ls-sub').value, title, done: $('ls-done').checked };
  const l = lid && arr.find(x => x.id === lid);
  if (l) Object.assign(l, v); else arr.push({ id: uid('ls'), ...v });
  save(); closeSheet(); render(); toast('تم حفظ الدرس');
}
function toggleLesson(cid, lid) { const l = (S.lessonsByClass[cid] || []).find(x => x.id === lid); if (l) { l.done = !l.done; save(); render(); } }
function delLesson(cid, lid) { S.lessonsByClass[cid] = (S.lessonsByClass[cid] || []).filter(x => x.id !== lid); save(); render(); }
