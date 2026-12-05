// النسخ الاحتياطي JSON واستيراد التلاميذ من Excel
function exportBackup() {
  const blob = new Blob([JSON.stringify({ app: 'rafiq-al-ustadh', version: 1, exportedAt: new Date().toISOString(), state: S }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `rafiq_backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('تم تنزيل النسخة الاحتياطية');
}
function importBackup(ev) {
  const f = ev.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = e => {
    try {
      const d = JSON.parse(e.target.result), st = d.state || d;
      if (!st || !st.years || !st.years[st.year] || !Array.isArray(st.behaviors)) throw new Error('invalid');
      confirmSheet('استعادة نسخة احتياطية', 'سيتم استبدال كل البيانات الحالية بمحتوى الملف. هل تريد المتابعة؟', 'استعادة', () => {
        S = { ...defaults(), ...st }; save(); render(); toast('تمت استعادة النسخة الاحتياطية');
      }, true);
    } catch (err) { toast('ملف النسخة الاحتياطية غير صالح', true); }
    ev.target.value = '';
  };
  r.readAsText(f);
}
function importExcel(ev) {
  const f = ev.target.files[0]; if (!f) return;
  if (typeof XLSX === 'undefined') return toast('مكتبة Excel غير محمّلة (تحقق من الاتصال)', true);
  const r = new FileReader();
  r.onload = e => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 }), c = curClass(); let added = 0;
      rows.forEach((row, i) => {
        if (!row || !row.length) return;
        const a = String(row[0] || '').trim(), b = String(row[1] || '').trim();
        if (i === 0 && (a.includes('الاسم') || a.includes('اللقب') || b.includes('الاسم'))) return;
        const name = a && b && isNaN(a) && isNaN(b) ? `${a} ${b}` : a && isNaN(a) ? a : b && isNaN(b) ? b : '';
        if (name.length > 2) { c.students.push({ id: uid('st'), name, terms: { 1: emptyTerm(), 2: emptyTerm(), 3: emptyTerm() } }); added++; }
      });
      if (c.students.length && !S.studentId) S.studentId = c.students[0].id;
      save(); closeSheet(); render(); toast(`تم استيراد ${added} تلميذ`);
    } catch (err) { console.error(err); toast('خطأ أثناء قراءة ملف Excel', true); }
    ev.target.value = '';
  };
  r.readAsArrayBuffer(f);
}
