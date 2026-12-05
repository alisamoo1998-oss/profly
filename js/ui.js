// الواجهة العامة: التنقل، الإشعارات، النوافذ، الرسم
const $ = id => document.getElementById(id);

function toast(msg, warn) {
  const t = $('toast');
  t.textContent = msg; t.className = warn ? 'warn' : '';
  clearTimeout(window._tt); window._tt = setTimeout(() => t.classList.add('hidden'), 2600);
}
function sheet(html) {
  $('sheet').innerHTML = `<div class="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl fade-in" style="max-height:85vh;overflow-y:auto">${html}</div>`;
  $('sheet').classList.remove('hidden'); lucide.createIcons();
}
const closeSheet = () => $('sheet').classList.add('hidden');
function confirmSheet(title, desc, okLabel, fn, danger) {
  window._cb = fn;
  sheet(`<h3 class="font-bold text-base mb-1.5">${title}</h3><p class="text-xs text-slate-500 mb-4 leading-relaxed">${desc}</p>
    <div class="flex gap-2"><button class="btn-w flex-1" onclick="closeSheet()">إلغاء</button>
    <button class="${danger ? 'btn-r' : 'btn-g'} flex-1" onclick="closeSheet();_cb()">${okLabel}</button></div>`);
}
function nav(tab, classId = null) {
  S.tab = tab; S.classId = classId; S.q = ''; S.qf = 'all';
  const c = classId && yearData().classes.find(x => x.id === classId);
  if (c && c.students[0]) S.studentId = c.students[0].id;
  save(); render();
}
function keepFocus(id) { const e = $(id); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }
function viewSoon() { return '<p class="empty">هذا القسم قيد الإنجاز (المرحلة 2)</p>'; }

function switchYear(k) {
  if (!S.years[k]) return;
  S.year = k; S.classId = null; save(); render();
}
function selectTerm(t) { S.term = t; save(); render(); }

function applyTheme() {
  const dark = S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
  $('theme-btn').textContent = dark ? '☀️' : '🌙';
}
function toggleTheme() {
  S.theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark'; save(); applyTheme();
}

function render() {
  applyTheme();
  const y = yearData();
  $('year-select').innerHTML = Object.keys(S.years).map(k => `<option ${k === S.year ? 'selected' : ''}>${k}</option>`).join('');
  $('archive-banner').classList.toggle('hidden', !y.isArchived);
  $('terms-bar').innerHTML = [1, 2, 3].map(t => {
    const st = y.isArchived ? 'archived' : y.termsStatus[t];
    const b = { archived: 'مؤرشف 🔒', active: 'نشط ●', not_started: 'لم يبدأ ○' }[st];
    return `<button onclick="selectTerm(${t})" class="term-btn ${st} ${S.term === t ? 'sel' : ''}"><span>الفصل ${t}</span><span>${b}</span></button>`;
  }).join('');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  const views = { dashboard: viewDashboard, classes: () => S.classId ? viewClass() : viewClasses(), stats: viewStats, teacher: viewTeacher };
  $('main').innerHTML = views[S.tab]();
  lucide.createIcons();
}
window.addEventListener('load', render);
