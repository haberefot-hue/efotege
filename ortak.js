// ─────────────────────────────────────────────────────────────
// EFOT · ortak yardımcılar (modüller arasında paylaşılır)
// index.html'deki satır içi betik modül olmadığı için aynı esc() tanımını kendisi taşır;
// ikisini birlikte değiştirin.
// ─────────────────────────────────────────────────────────────
const KACIS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// HTML'e yazılan her metin buradan geçer: tırnaklı öznitelikler dahil güvenli
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => KACIS[c]);
// Türkçe sayı biçimi (ondalık virgül)
export const tr = (v, d = 0) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: d });
