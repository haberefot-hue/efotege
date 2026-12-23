// ─────────────────────────────────────────────────────────────
// EFOT · Atölye: WebGL gölgelendiricileri (alan derinliği, hareket bulanıklığı, çekim sonrası, lens sahnesi)
// ─────────────────────────────────────────────────────────────
// ── Görüntü işleme: alan derinliği + çekim sonrası ───────────
export const QUAD_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const DOF_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform vec2 res; uniform float near, far, S, F, N, maxR, sensorW;
float uzaklik(vec2 uv){ float d = texture2D(tDepth, uv).x; return (near * far) / (far - d * (far - near)); }
// ince mercek: sensör üzerindeki bulanıklık dairesinin yarıçapı (piksel)
float coc(float D){
  float f = F / 1000.0;
  float c = (f * f * abs(D - S)) / (N * D * max(S - f, 1e-4)) * 1000.0;   // mm
  return min(c / sensorW * res.x * 0.5, maxR);
}
void main(){
  float Dc = uzaklik(vUv), cc = coc(Dc);
  vec3 c0 = texture2D(tColor, vUv).rgb;
  if(cc < 0.6){ gl_FragColor = vec4(c0, 1.0); return; }
  vec3 sum = c0; float ws = 1.0;
  const int NS = 72; const float GA = 2.39996323;
  for(int i = 0; i < NS; i++){
    float r = sqrt((float(i) + 0.5) / float(NS)) * cc;
    float a = float(i) * GA;
    vec2 o = vec2(cos(a), sin(a)) * r;
    vec2 uv = vUv + o / res;
    float Ds = uzaklik(uv); float cs = coc(Ds);
    float reach = Ds > Dc ? min(cs, cc) : cs;    // arka plan, netteki ön planın üstüne taşmaz
    float w = clamp(reach - r + 1.0, 0.0, 1.0);
    sum += texture2D(tColor, uv).rgb * w; ws += w;
  }
  gl_FragColor = vec4(sum / ws, 1.0);
}`;
export const SON_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor; uniform vec2 res, titreme; uniform float poz, gren, tohum, doygunluk;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec3 col = vec3(0.0);
  if(length(titreme) > 0.5){
    for(int i = 0; i < 16; i++){ float t = float(i) / 15.0 - 0.5; vec2 o = titreme * t + vec2(0.0, titreme.x * 0.18 * (t * t * 4.0 - 0.33)); col += texture2D(tColor, vUv + o / res).rgb; }
    col /= 16.0;
  } else col = texture2D(tColor, vUv).rgb;
  col *= poz;
  col = aces(col * 1.35);
  float v = length((vUv - 0.5) * vec2(1.0, res.y / res.x)) * 1.35;
  col *= mix(1.0, 0.8, smoothstep(0.35, 1.0, v));
  col = pow(col, vec3(1.0 / 2.2));
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  vec2 p = floor(vUv * res) + tohum;
  float n = hash(p) - 0.5;
  vec3 nc = vec3(hash(p + 17.0), hash(p + 41.0), hash(p + 73.0)) - 0.5;
  float a = gren * (1.25 - l * 0.7);
  col += a * (n * 1.1 + nc * 0.5);
  col = mix(vec3(l), col, doygunluk);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
export const HAREKET_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tFoto, tBos, tMaske; uniform float yol;   // yol: bisikletlinin kaydığı mesafe (uv)
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  if(yol < 0.0008){ gl_FragColor = vec4(lin(texture2D(tFoto, vUv).rgb), 1.0); return; }
  vec3 C = vec3(0.0); float A = 0.0;
  const int NS = 48;
  for(int i = 0; i < NS; i++){
    float t = (float(i) + 0.5) / float(NS) - 0.5;
    vec2 uv = vUv - vec2(yol * t, 0.0);
    float m = texture2D(tMaske, uv).r;
    C += lin(texture2D(tFoto, uv).rgb) * m; A += m;
  }
  C /= float(NS); A /= float(NS);
  gl_FragColor = vec4(lin(texture2D(tBos, vUv).rgb) * (1.0 - A) + C, 1.0);
}`;
export const FOTO_DOF_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor, tDerinlik;
uniform vec2 res; uniform float S, F, N, maxR, sensorW, gri;
float uzaklik(vec2 uv){ float g = texture2D(tDerinlik, uv).r; return clamp(S * gri / max(g, 0.004), 1.0, 2000.0); }
float coc(float D){
  float f = F / 1000.0;
  float c = (f * f * abs(D - S)) / (N * D * max(S - f, 1e-4)) * 1000.0;
  return min(c / sensorW * res.x * 0.5, maxR);
}
void main(){
  float Dc = uzaklik(vUv), cc = coc(Dc);
  vec3 c0 = texture2D(tColor, vUv).rgb;
  if(cc < 0.6){ gl_FragColor = vec4(c0, 1.0); return; }
  vec3 sum = c0; float ws = 1.0;
  const int NS = 96; const float GA = 2.39996323;
  for(int i = 0; i < NS; i++){
    float r = sqrt((float(i) + 0.5) / float(NS)) * cc;
    float a = float(i) * GA;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / res;
    float Ds = uzaklik(uv); float cs = coc(Ds);
    float reach = Ds > Dc ? min(cs, cc) : cs;
    float w = clamp(reach - r + 1.0, 0.0, 1.0);
    vec3 s = texture2D(tColor, uv).rgb;
    w *= 1.0 + 2.0 * smoothstep(0.6, 1.0, max(s.r, max(s.g, s.b)));   // parlak noktalar bokeh'te öne çıkar
    sum += s * w; ws += w;
  }
  gl_FragColor = vec4(sum / ws, 1.0);
}`;
export const FOTO_SON_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor; uniform vec2 res, titreme; uniform float poz, gren, tohum, doygunluk;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 omuz(vec3 x){ return mix(x, 0.8 + 0.2 * (1.0 - exp(-(x - 0.8) / 0.2)), step(0.8, x)); }
void main(){
  vec3 col = vec3(0.0);
  if(length(titreme) > 0.5){
    for(int i = 0; i < 20; i++){ float t = float(i) / 19.0 - 0.5; vec2 o = titreme * t + vec2(0.0, titreme.x * 0.18 * (t * t * 4.0 - 0.33)); col += texture2D(tColor, vUv + o / res).rgb; }
    col /= 20.0;
  } else col = texture2D(tColor, vUv).rgb;
  col *= poz;
  float tepe = max(col.r, max(col.g, col.b));
  col = omuz(col);
  col = mix(col, vec3(1.0), smoothstep(1.0, 3.5, tepe) * 0.9);   // patlayan alanlar beyaza döner
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  vec2 p = floor(vUv * res) + tohum;
  float n = hash(p) - 0.5;
  vec3 nc = vec3(hash(p + 17.0), hash(p + 41.0), hash(p + 73.0)) - 0.5;
  float a = gren * (1.25 - l * 0.7);
  col += a * (n * 1.1 + nc * 0.5);
  col = mix(vec3(l), col, doygunluk);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
export const LENS_YUZEY_VS = `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const LENS_ZEMIN_VS = `
varying vec2 vUv; varying vec3 vDunya;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vDunya = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const LENS_YUZEY_FS = `
precision highp float;
varying vec2 vUv; varying vec3 vDunya;
uniform sampler2D tGenis, tYakin, tMaske, tAyrinti; uniform vec4 kutu;   // kutu: yakın karenin geniş karedeki yeri (u0, v0, u1, v1)
uniform float maskeli, ayrinti;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  if(maskeli > 0.5 && texture2D(tMaske, vUv).r < 0.5) discard;
  vec3 c = texture2D(tGenis, vUv).rgb;
  vec2 q = (vUv - kutu.xy) / (kutu.zw - kutu.xy);
  if(q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0){
    vec2 k = min(q, 1.0 - q);
    float w = smoothstep(0.0, 0.06, min(k.x * 1.5, k.y));
    c = mix(c, texture2D(tYakin, q).rgb, w);
  }
  // kameraya yakın kaldırım: geniş karenin düşük çözünürlüğünü, Gemini'nin ürettiği kaldırım dokusunun ince ayrıntısıyla destekle
  if(ayrinti > 0.5 && vDunya.y < 0.12){
    float yakinlik = smoothstep(-7.0, -0.5, vDunya.z) * (1.0 - smoothstep(0.02, 0.12, vDunya.y));
    float d = texture2D(tAyrinti, vDunya.xz * 0.55).r * 2.0;
    vec3 yumusak = texture2D(tGenis, vUv, 2.5).rgb;   // gerilmiş çizgileri at, yalnızca rengi ve tonu koru
    c = mix(c, yumusak * d, 0.85 * yakinlik);
  }
  gl_FragColor = vec4(lin(c), 1.0);
}`;
