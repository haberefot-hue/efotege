// ─────────────────────────────────────────────────────────────
// EFOT · Atölye: pozlama ve optik hesapları, sabit değerler (arayüzden bağımsız)
// ─────────────────────────────────────────────────────────────
export const SENSOR_W = 36;   // mm, tam kare (35 mm film)
export const SENSOR_H = 24;
export const COC = 0.03;      // mm, tam kare için kabul edilen bulanıklık dairesi
export const BISIKLET_HIZ = 6.5;   // m/sn, yaklaşık 23 km/sa
export const ISO = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
export const DIYAFRAM = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
// enstantane: [etiket, saniye]
export const ND_AD = { 3: 8, 6: 64, 10: '1000' };
export const ENSTANTANE = [
  ['1/4000', 1/4000], ['1/2000', 1/2000], ['1/1000', 1/1000], ['1/500', 1/500], ['1/250', 1/250], ['1/125', 1/125],
  ['1/60', 1/60], ['1/30', 1/30], ['1/15', 1/15], ['1/8', 1/8], ['1/4', 1/4], ['1/2', 1/2], ['1"', 1], ['2"', 2], ['4"', 4], ['8"', 8], ['15"', 15], ['30"', 30]
];
export const ISIK = {
  gunes:  { ad: 'Güneşli öğle',     ev: 15, gok: 0x8fb6dc, sis: 0xb8cde0, gunes: 3.4, gunesRenk: 0xfff4e2, gunesYon: [-0.45, 1, 0.35], hemi: 0.9, hemiGok: 0xbfd8f0, hemiYer: 0x6b6258, kazanc: 0.62, lamba: 0 },
  bulut:  { ad: 'Kapalı hava',      ev: 12, gok: 0xbcc3ca, sis: 0xc4cad0, gunes: 0.55, gunesRenk: 0xe8eef4, gunesYon: [-0.2, 1, 0.3], hemi: 2.3, hemiGok: 0xdfe6ee, hemiYer: 0x6f6a64, kazanc: 0.62, lamba: 0 },
  aksam:  { ad: 'Gün batımı',       ev: 10, gok: 0xe8a56c, sis: 0xd59a72, gunes: 2.4, gunesRenk: 0xffb36b, gunesYon: [-1, 0.18, -0.35], hemi: 0.75, hemiGok: 0xf0b48a, hemiYer: 0x4a3c36, kazanc: 0.8, lamba: 0.4 },
  alaca:  { ad: 'Alacakaranlık',    ev: 7,  gok: 0x3b4a6e, sis: 0x46557a, gunes: 0.12, gunesRenk: 0x9fb0d8, gunesYon: [-1, 0.05, -0.4], hemi: 0.9, hemiGok: 0x6d7fb0, hemiYer: 0x24232a, kazanc: 1.5, lamba: 1 },
  gece:   { ad: 'Gece, sokak lambaları', ev: 4, gok: 0x0b1020, sis: 0x101626, gunes: 0, gunesRenk: 0x8090c0, gunesYon: [0.3, 1, 0.2], hemi: 0.12, hemiGok: 0x34405e, hemiYer: 0x111014, kazanc: 3.2, lamba: 1 }
};
export const tr = (n, d = 1) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const fStr = n => 'f/' + String(n).replace('.', ',');
// ── Sahne ────────────────────────────────────────────────────
export function rnd(seed){ let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
// alan derinliği hesapları (metre)
export function alanDerinligi(Fmm, N, S){
  const f = Fmm / 1000, c = COC / 1000;
  const H = f * f / (N * c) + f;
  const yakin = S * (H - f) / (H + S - 2 * f);
  const uzak = S < H ? S * (H - f) / (H - S) : Infinity;
  return { H, yakin, uzak, toplam: uzak - yakin };
}
export const metre = m => !isFinite(m) ? 'sonsuz' : m < 1 ? tr(m * 100, 0) + ' cm' : m < 10 ? tr(m, 2) + ' m' : tr(m, 1) + ' m';
