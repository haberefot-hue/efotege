import cv2, numpy as np
W,H=1264,848; f=50*0.315/36*1264; h=1.7; camz=5.0; ufuk=430; mx=632; INF=400.0; a=4.5
D='/home/claude/efot/efotege/images/atolye/'
gw=cv2.medianBlur(cv2.imread('genis-derinlik.png',0),5).astype(np.float32)/255
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
dx=(X-mx)/f; dy=-(Y-ufuk)/f
zg=np.where(dy<-1e-4, h/np.maximum(-dy,1e-6), INF)
zl=np.where(dx<-1e-4, a/np.maximum(-dx,1e-6), INF); zr=np.where(dx>1e-4, a/np.maximum(dx,1e-6), INF)
zb=np.minimum(np.minimum(zg,np.minimum(zl,zr)),INF)
A=cv2.imread('genis.webp'); B=cv2.imread('direksiz.webp')
d=np.abs(A.astype(np.float32)-B.astype(np.float32)).sum(2)
m=(d>90).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,3),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((81,1),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(m); keep=np.zeros(n,bool)
for i in range(1,n): keep[i]=st[i,4]>60
m=keep[lab].astype(np.uint8)
def extrude(objm):
  Z=zb.copy()
  for x in range(W):
    base=None; col=objm[:,x]
    for y in range(H-1,-1,-1):
      if col[y]:
        if base is not None: Z[y,x]=min(base, zb[y,x])
      else: base=zb[y,x]
  sky=gw<0.05; Z[sky]=np.maximum(Z[sky],60)
  return Z
ZA=extrude(np.zeros((H,W),bool)); ZB=extrude(m>0)
step=4; xs=np.arange(0,W+1,step); ys=np.arange(0,H+1,step); xs[-1]=W-1; ys[-1]=H-1
def png16(z, n, maske=None):
  z=np.clip(np.round(z*100),0,65535).astype(np.uint16)
  b=np.zeros_like(z,dtype=np.uint8) if maske is None else (maske>0).astype(np.uint8)*255
  cv2.imwrite(D+n, np.dstack([b,(z&255).astype(np.uint8),(z>>8).astype(np.uint8)]))   # BGR: R=yüksek, G=düşük, B=maske
png16(ZA[np.ix_(ys,xs)],'lens-z.png')
xs2=np.arange(0,W+1,2); ys2=np.arange(0,H+1,2); xs2[-1]=W-1; ys2[-1]=H-1
mb=cv2.dilate(m,np.ones((3,5),np.uint8)); z2=ZB[np.ix_(ys2,xs2)]; m2=mb[np.ix_(ys2,xs2)]
png16(z2,'lens-zn.png',m2); idx=np.flatnonzero(m2)
cv2.imwrite(D+'lens-nesne.png',cv2.dilate(m,np.ones((3,3),np.uint8))*255)
cv2.imwrite(D+'lens-genis-arka.webp',B,[cv2.IMWRITE_WEBP_QUALITY,88])
# yakın (50 mm) kare: direk yerlerine geniş direksiz karenin büyütülmüş hali
s_=0.315; x0,y0=433,291; cw,ch=1264*s_,848*s_
M=np.float32([[1/s_,0,-x0/s_],[0,1/s_,-y0/s_]])
Bup=cv2.warpAffine(B,M,(1264,848),flags=cv2.INTER_CUBIC)
mup=cv2.warpAffine(cv2.dilate(m,np.ones((3,3),np.uint8))*255,M,(1264,848),flags=cv2.INTER_LINEAR)
mup=cv2.GaussianBlur(cv2.dilate(mup,np.ones((9,9),np.uint8)),(9,9),0).astype(np.float32)[...,None]/255
y50=cv2.imread('bos50.webp').astype(np.float32)
cv2.imwrite(D+'lens-yakin-arka.webp',(y50*(1-mup)+Bup*mup).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
print('ok',len(idx))

# ── temas gölgeleri: model ve bisikletin zemine değdiği yer, dokuya işlenir ──
def golge_isle(img, f_px, ox, oy, elipsler):
  H_, W_ = img.shape[:2]
  Y_, X_ = np.mgrid[0:H_, 0:W_].astype(np.float32)
  py = (Y_ - oy); px = (X_ - ox)
  ok = py > 1
  z = np.where(ok, h * f_px / np.maximum(py, 1e-3), 1e9)   # kaynaktan uzaklık
  x = px / f_px * z
  wz = camz - z                                             # dünya z
  kar = np.zeros((H_, W_), np.float32)
  for (cx, cz, rx, rz, g) in elipsler:
    d = ((x - cx) / rx) ** 2 + ((wz - cz) / rz) ** 2
    kar = np.maximum(kar, g * np.exp(-d * 2.2))
  kar[~ok] = 0
  return (img.astype(np.float32) * (1 - kar[..., None])).clip(0, 255).astype(np.uint8)
f50 = 50 / 36 * 1264; zB = h * f50 / (725 - ufuk); bx = ((312 + 555) / 2 - mx) / f50 * zB; bz = camz - zB
ELIPS = [(0.05, 0.02, 0.32, 0.17, 0.55), (-0.06, 0.05, 0.11, 0.08, 0.5), (0.16, 0.01, 0.11, 0.08, 0.5),
         (bx, bz + 0.05, 243 / f50 * zB * 0.55, 0.16, 0.45)]
A_ = cv2.imread(D + 'lens-genis-arka.webp'); cv2.imwrite(D + 'lens-genis-arka.webp', golge_isle(A_, f, mx, ufuk, ELIPS), [cv2.IMWRITE_WEBP_QUALITY, 88])
Y_ = cv2.imread(D + 'lens-yakin-arka.webp'); cv2.imwrite(D + 'lens-yakin-arka.webp', golge_isle(Y_, f50, 632, 430, ELIPS), [cv2.IMWRITE_WEBP_QUALITY, 88])
print('gölgeler işlendi', round(bx,2), round(bz,2))
