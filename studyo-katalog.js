// ─────────────────────────────────────────────────────────────
// EFOT · Stüdyo kataloğu: ışıklar, yansıtıcılar, fonlar, ürünler, lensler, hazır kurulumlar
// Yeni ürün ya da ışık eklemek için yalnızca bu dosyayı düzenlemek yeterli.
// ─────────────────────────────────────────────────────────────
// ── Katalog ──────────────────────────────────────────────────
// Işıklar: alan ışıkları (en × boy, metre); güç 1/64 … 1/1 arasında, her adım bir durak
import * as THREE from './vendor/three.module.min.js';

export const ISIKLAR = {
  softbox: { ad: 'Softbox 60×90', kisa: 'Softbox', en: 0.6, boy: 0.9, parlak: 18 },
  strip:   { ad: 'Strip 30×120', kisa: 'Strip', en: 0.3, boy: 1.2, parlak: 26 },
  okta:    { ad: 'Oktabox Ø100', kisa: 'Okta', en: 1.0, boy: 1.0, yuvarlak: true, parlak: 15 },
  flas:    { ad: 'Standart reflektör', kisa: 'Flaş', en: 0.18, boy: 0.18, yuvarlak: true, parlak: 420 },
  spot:    { ad: 'Fresnel spot', kisa: 'Spot', spot: true, aci: 0.2, parlak: 8 }
};
export const YANSITICILAR = {
  beyaz: { ad: 'Beyaz köpük', kisa: 'Beyaz', en: 0.6, boy: 0.9, renk: 0xf2f1ee, purus: 0.95 },
  gumus: { ad: 'Gümüş reflektör', kisa: 'Gümüş', en: 0.6, boy: 0.9, renk: 0xd9dde2, purus: 0.28, metal: 1 },
  bayrak: { ad: 'Siyah bayrak', kisa: 'Bayrak', en: 0.6, boy: 0.9, renk: 0x060606, purus: 1 }
};
export const TUR = { ...ISIKLAR, ...YANSITICILAR };
export const isikMi = t => t in ISIKLAR;
export const GUC = ['1/64', '1/32', '1/16', '1/8', '1/4', '1/2', '1/1'];
export const FONLAR = [
  { k: 'beyaz', ad: 'Beyaz', renk: 0xf1f0ed },
  { k: 'gri', ad: 'Açık gri', renk: 0xa9a7a3 },
  { k: 'koyu', ad: 'Koyu gri', renk: 0x3c3c3b },
  { k: 'siyah', ad: 'Siyah', renk: 0x0c0c0c },
  { k: 'kum', ad: 'Kum', renk: 0xc8b495 },
  { k: 'sari', ad: 'EFOT sarısı', renk: 0xffc61e }
];
// Modeller: Khronos glTF örnek kütüphanesi (lisanslar index.html'deki künyede)
export const URUNLER = [
  { k: 'ayakkabi', ad: 'Ayakkabı', dosya: 'ayakkabi.glb', boy: null, don: -0.5 },
  { k: 'sise', ad: 'Şişe', dosya: 'sise.glb', boy: null, don: 0.4 },
  { k: 'vazo', ad: 'Cam vazo', dosya: 'vazo.glb', boy: null, don: 0.3, sol: 0.055 },   // modelde iki vazo var: yalnızca sağdaki ayaklı vazo
  { k: 'kamera', ad: 'Antika kamera', dosya: 'kamera.glb', boy: 0.55, don: -0.55 }
];
export const LENSLER = [35, 50, 85, 100];
export const ACILAR = [{ k: 'goz', ad: 'Göz hizası', d: 3 }, { k: 'hafif', ad: '15°', d: 15 }, { k: 'k45', ad: '45°', d: 45 }, { k: 'ust', ad: 'Tepeden', d: 88 }];
export const DIYAFRAM = [2.8, 4, 5.6, 8, 11, 16];
// Hazır kurulumlar: [tür, x, z, yükseklik, güç (0–6), renk K]
export const HAZIRLAR = [
  { k: 'klasik', ad: 'Klasik', fon: 'gri', esya: [['softbox', -0.75, 0.45, 0.9, 4], ['beyaz', 0.6, 0.2, 0.25, 0]] },
  { k: 'aydinlik', ad: 'Aydınlık', fon: 'beyaz', esya: [['okta', -0.7, 0.55, 1.0, 4], ['softbox', 0.8, 0.35, 0.9, 3], ['beyaz', 0, 0.9, 0.1, 0]] },
  { k: 'karanlik', ad: 'Karanlık', fon: 'siyah', esya: [['strip', -0.7, 0.0, 0.55, 4], ['bayrak', 0.45, 0.3, 0.3, 0]] },
  { k: 'kenar', ad: 'Kenar ışığı', fon: 'siyah', esya: [['strip', -0.7, -0.35, 0.5, 5], ['strip', 0.7, -0.35, 0.5, 5]] },
  { k: 'pencere', ad: 'Pencere', fon: 'kum', esya: [['okta', -1.0, 0.1, 0.6, 5, 4600], ['beyaz', 0.55, 0.3, 0.25, 0]] },
  { k: 'sert', ad: 'Sert ışık', fon: 'gri', esya: [['flas', -0.8, 0.5, 1.1, 3], ['spot', 1.0, -0.2, 1.3, 4]] }
];
export function kelvinRenk(k){
  const ham = k => {
    const t = k / 100;
    const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
    const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
    const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
    return [r, g, b].map(v => Math.max(0, Math.min(255, v)) / 255);
  };
  const a = ham(k), w = ham(5600), c = a.map((v, i) => v / w[i]), m = Math.max(...c);
  return new THREE.Color().setRGB(c[0] / m, c[1] / m, c[2] / m, THREE.SRGBColorSpace);
}
