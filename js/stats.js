// الإحصائيات: مقارنة الأقسام، الترتيب، تصدير Excel، طباعة PDF
function statRows() {
  const t = S.term, out = [];
  yearData().classes.forEach(c => {
    if (S.sc !== 'all' && S.sc !== c.id) return;
    const n = c.testsCount || 1;
    c.students.forEach(s => out.push({ name: s.name, cls: c.name, n, x: getT(s, t), beh: behPts(s, t), ev: evalOf(s, t), ta: testsAvg(s, t, n), avg: stAvg(s, t, n) }));
  });
  return out.sort((a, b) => b.avg - a.avg);
}
const bar = (pct, cls) => `<div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden"><div class="${cls} h-full rounded-full" style="width:${pct}%"></div></div>`;
function setSC(v) { S.sc = v; save(); render(); }

function viewStats() {
  const y = yearData(), t = S.term, rows = statRows(), N = rows.length;
  const pass = rows.filter(r => r.avg >= 10).length;
  const avg = N ? (rows.reduce((a, r) => a + r.avg, 0) / N).toFixed(2) : '0.00';
  const bands = [['ممتاز (15 فما فوق)', r => r.avg >= 15, 'bg-emerald-500', 'text-emerald-700'], ['متوسط (10 إلى 14.99)', r => r.avg >= 10 && r.avg < 15, 'bg-blue-500', 'text-blue-700'], ['متعثر (أقل من 10)', r => r.avg < 10, 'bg-rose-500', 'text-rose-700']];
  const cmp = y.classes.filter(c => c.students.length).map(c => {
    const a = c.students.map(s => stAvg(s, t, c.testsCount || 1));
    return { name: c.name, n: a.length, avg: +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2), rate: Math.round(a.filter(v => v >= 10).length / a.length * 100) };
  });
  const best = Math.max(0, ...cmp.map(r => r.avg));
  return `<div class="space-y-4 fade-in">
    <div class="flex items-center justify-between"><h2 class="text-base font-extrabold">الإحصائيات والتقارير</h2>
      <div class="flex gap-1.5"><button class="btn-r" onclick="printReport()">🖨 PDF</button><button class="btn-g" onclick="exportExcel()">📊 Excel</button></div></div>
    <div class="grid grid-cols-2 gap-2">
      <select class="in !text-xs font-bold" onchange="setSC(this.value)"><option value="all">جميع الأقسام</option>${y.classes.map(c => `<option value="${c.id}" ${S.sc === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      <select class="in !text-xs font-bold" onchange="selectTerm(+this.value)">${[1, 2, 3].map(i => `<option value="${i}" ${t === i ? 'selected' : ''}>الفصل ${TERM_NAMES[i]}</option>`).join('')}</select></div>
    <div class="grid grid-cols-2 gap-3">
      <div class="card"><span class="text-[11px] text-slate-500 font-semibold">نسبة النجاح (≥ 10)</span><div class="flex items-end justify-between mt-1"><b class="text-xl text-emerald-600">${N ? Math.round(pass / N * 100) : 0}%</b><span class="text-[10px] text-slate-400">${pass} من ${N}</span></div></div>
      <div class="card"><span class="text-[11px] text-slate-500 font-semibold">المعدل العام للمادة</span><div class="flex items-end justify-between mt-1"><b class="text-xl">${avg}</b><span class="text-[10px] text-slate-400">من 20</span></div></div></div>
    <div class="card"><h3 class="text-xs font-bold mb-3">توزيع فئات التلاميذ</h3><div class="space-y-3">${bands.map(([l, f, c, tc]) => { const k = rows.filter(f).length;
      return `<div><div class="flex justify-between text-[11px] font-bold mb-1"><span class="${tc}">${l}</span><span>${k} تلميذ</span></div>${bar(N ? k / N * 100 : 0, c)}</div>`; }).join('')}</div></div>
    ${cmp.length > 1 ? `<div class="card"><h3 class="text-xs font-bold mb-3">مقارنة الأقسام (الفصل ${t})</h3><div class="space-y-3.5">${cmp.map(r => `<div>
      <div class="flex justify-between text-[11px] font-bold mb-1"><span>${esc(r.name)} <span class="font-normal text-slate-400">(${r.n})</span></span><span class="${r.avg === best ? 'text-emerald-600' : ''}">${r.avg} / 20 ${r.avg === best ? '★' : ''}</span></div>
      ${bar(r.avg / 20 * 100, 'bg-slate-500')}<div class="flex items-center gap-2 text-[10px] text-slate-500 mt-1"><span class="w-16 shrink-0">النجاح ${r.rate}%</span><div class="flex-1">${bar(r.rate, r.rate >= 50 ? 'bg-emerald-500' : 'bg-rose-500')}</div></div></div>`).join('')}</div></div>` : ''}
    <div class="card"><h3 class="text-xs font-bold mb-3">ترتيب التلاميذ والرصيد التراكمي</h3><div class="space-y-2">${rows.length ? rows.map((r, i) => `<div class="flex items-center justify-between p-2 rounded-xl ${i < 3 ? 'bg-amber-50 border border-amber-200' : 'bg-slate-50'}">
      <div class="flex items-center gap-2.5"><span class="w-6 h-6 rounded-lg font-extrabold text-xs flex items-center justify-center ${['bg-amber-400 text-white', 'bg-slate-400 text-white', 'bg-amber-700 text-white'][i] || 'bg-slate-200 text-slate-600'}">${i + 1}</span>
      <div><div class="text-xs font-bold">${esc(r.name)}</div><div class="text-[10px] text-slate-400">${esc(r.cls)} • تراكمي: ${sign(r.beh)}</div></div></div>
      <b class="text-xs ${r.avg >= 10 ? 'text-emerald-700' : 'text-rose-600'}">${r.avg.toFixed(2)}</b></div>`).join('') : '<p class="empty">لا توجد بيانات</p>'}</div></div></div>`;
}

function exportExcel() {
  const rows = statRows();
  if (!rows.length) return toast('لا توجد بيانات للتصدير', true);
  if (typeof XLSX === 'undefined') return toast('مكتبة Excel غير محمّلة (تحقق من الاتصال)', true);
  const data = rows.map((r, i) => ({ 'الرتبة': i + 1, 'اللقب والاسم': r.name, 'القسم': r.cls, 'التقويم اليومي التراكمي': r.beh, 'التقويم المستمر': r.ev,
    'الفرض 1': r.x.test1, 'الفرض 2': r.n === 2 ? r.x.test2 : '-', 'معدل الفروض': +r.ta.toFixed(2), 'الاختبار': r.x.exam, 'المعدل الفصلي': r.avg }));
  const ws = XLSX.utils.json_to_sheet(data), wb = XLSX.utils.book_new();
  ws['!views'] = [{ RTL: true }];
  XLSX.utils.book_append_sheet(wb, ws, 'ف' + S.term);
  XLSX.writeFile(wb, `kashf_term${S.term}_${S.year}.xlsx`);
  toast('تم تنزيل ملف Excel');
}

function printReport() {
  const rows = statRows(), N = rows.length, pass = rows.filter(r => r.avg >= 10).length;
  const avg = N ? (rows.reduce((a, r) => a + r.avg, 0) / N).toFixed(2) : '0.00';
  const td = 'border:1px solid #94a3b8;padding:5px;';
  $('print-area').innerHTML = `<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:12px;margin-bottom:16px">
    <h2 style="margin:0;font-size:16px">الجمهورية الجزائرية الديمقراطية الشعبية</h2><h3 style="margin:4px 0;font-size:14px">وزارة التربية الوطنية</h3>
    <p style="margin:4px 0;font-size:13px"><b>المادة:</b> التاريخ والجغرافيا | <b>السنة:</b> ${S.year} | <b>الفصل:</b> ${S.term}</p></div>
    <div style="display:flex;justify-content:space-between;margin-bottom:12px;font-size:13px;background:#f8fafc;padding:10px;border:1px solid #cbd5e1">
    <span><b>عدد التلاميذ:</b> ${N}</span><span><b>المعدل العام:</b> ${avg} / 20</span><span><b>نسبة النجاح:</b> ${N ? Math.round(pass / N * 100) : 0}%</span></div>
    <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:center"><thead><tr style="background:#e2e8f0">${['الرتبة', 'اللقب والاسم', 'القسم', 'تراكمي', 'التقويم', 'م.الفروض', 'الاختبار', 'المعدل'].map(h => `<th style="${td}">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r, i) => `<tr><td style="${td}">${i + 1}</td><td style="${td}text-align:right;font-weight:bold">${esc(r.name)}</td><td style="${td}">${esc(r.cls)}</td><td style="${td}">${sign(r.beh)}</td><td style="${td}">${r.ev}</td><td style="${td}">${r.ta.toFixed(2)}</td><td style="${td}">${r.x.exam}</td><td style="${td}font-weight:bold">${r.avg.toFixed(2)}</td></tr>`).join('')}</tbody></table>
    <div style="margin-top:30px;display:flex;justify-content:space-between;font-size:13px"><span>إمضاء أستاذ المادة:</span><span>إمضاء السيد المدير:</span></div>`;
  window.print();
}
