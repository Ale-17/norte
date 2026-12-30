// Paisaje vivo: cielo de Madrid a la hora real, dibujado en un único lienzo WebGL que comparten las pantallas.
// Cambiar de pantalla desplaza la cámara por la misma sierra. Sin WebGL queda el degradado de CSS.
import { stamp, today } from './util.js';

const LAT = 40.42 * Math.PI / 180, LON = -3.7;
/** Amanecer y atardecer aproximados en Madrid, en minutos de su hora local (margen de unos minutos). */
export function sunTimes(date) {
  const [y, m, d] = date.split('-').map(Number), n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1, B = 2 * Math.PI * (n - 81) / 364;
  const dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (n + 10) / 365), eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const H = Math.acos((Math.sin(-.833 * Math.PI / 180) - Math.sin(LAT) * Math.sin(dec)) / (Math.cos(LAT) * Math.cos(dec))) * 180 / Math.PI * 4;
  const off = stamp(Date.UTC(y, m - 1, d, 12)).min - 720, noon = 720 - LON * 4 - eot + off;
  return { rise: Math.round(noon - H), set: Math.round(noon + H), noon: Math.round(noon) };
}
export const FULL = () => Math.max(360, Math.min(470, innerHeight * .46));
export const phaseOf = (m, s) => m < s.rise - 50 || m > s.set + 45 ? 'noche' : m < s.rise + 60 ? 'alba' : m > s.set - 75 ? 'ocaso' : 'dia';

/* ---------- Paletas: cielo alto, medio, horizonte, montaña, astro, noche ---------- */
const X = {
  noche: ['#050918', '#0c1d3d', '#1d4a5e', '#0b1a2b', '#f3ecd2', 1], alba: ['#262a63', '#9c4a78', '#ffab7a', '#33264d', '#fff0d0', .12], manana: ['#1a549c', '#5b9bd2', '#ffe3c4', '#27507c', '#fff6dc', 0],
  dia: ['#0a4b98', '#2f86cf', '#c9e8f8', '#174a7c', '#fff8e0', 0], dorada: ['#1c4a8e', '#a9787f', '#ffd193', '#3b3a63', '#fff0c4', 0], ocaso: ['#2c2560', '#b8456a', '#ff9347', '#2c1c42', '#ffe2ad', .08], azul: ['#0e1338', '#3d3273', '#c25b78', '#17163a', '#f8dcc0', .55]
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
export function palette(m, s) {
  const K = [[-90, 'noche'], [s.rise - 80, 'noche'], [s.rise - 5, 'alba'], [s.rise + 60, 'manana'], [s.noon, 'dia'], [s.set - 110, 'dia'], [s.set - 50, 'dorada'], [s.set + 2, 'ocaso'], [s.set + 38, 'azul'], [s.set + 95, 'noche'], [1600, 'noche']];
  let i = K.findIndex(k => k[0] > m); if (i < 1) i = 1;
  const [a, A] = K[i - 1], [b, B] = K[i], t = Math.max(0, Math.min(1, (m - a) / (b - a))), P = X[A], Q = X[B];
  return { c: [0, 1, 2, 3, 4].map(k => mix(rgb(P[k]), rgb(Q[k]), t)), night: P[5] + (Q[5] - P[5]) * t };
}

/* ---------- Sombreador ---------- */
const FS = `precision highp float;
uniform vec2 R;uniform float T,P,N,L;uniform vec3 A,B,C,K,Q,G;uniform vec3 S;uniform vec4 W;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*n2(p);p=p*2.03+7.1;a*=.5;}return r;}
float rg(float x){float a=.55,r=0.;for(int i=0;i<5;i++){r+=a*(1.-abs(2.*n1(x)-1.));x=x*2.07+3.7;a*=.46;}return r;}
float rf(vec2 p){float a=.55,r=0.;for(int i=0;i<3;i++){r+=a*(1.-abs(2.*n2(p)-1.));p=p*2.1+5.3;a*=.45;}return r;}
float ridge(int i,float x){float f=float(i)/4.;return mix(.33,.10,f)+mix(.25,.12,f)*(rg((x+P*(.1+f*.42))*mix(1.1,2.,f)+float(i)*13.7)-.62);}
void main(){
 vec2 p=gl_FragCoord.xy;float y=p.y/R.y,x=(p.x-.5*R.x)/R.y,px=1./R.y;
 vec3 c=mix(C,B,smoothstep(.22,.56,y));c=mix(c,A,smoothstep(.48,.98,y));
 if(N>.02){
  float g=R.y/64.;vec2 q=p+vec2(P*R.y*.03,0.),id=floor(q/g);float r=h2(id);
  if(r>.93){vec2 o=vec2(h2(id+3.),h2(id+9.))*.7+.15;float d=length(fract(q/g)-o),b=(r-.93)*14.;c+=N*smoothstep(.13*b+.05,0.,d)*b*(.6+.4*sin(T*(.6+r*2.)+r*90.))*smoothstep(.3,.6,y);}
  float xx=x+P*.06;
  for(int i=0;i<2;i++){float f=float(i),yy=.53+f*.13+.07*sin(xx*(2.1+f)+T*.06+f*2.)+.12*(n1(xx*2.3+T*.035+f*9.)-.5),d=y-yy;
   float ray=.35+.65*n1(xx*34.+n1(xx*5.+T*.08)*7.+T*.22+f*40.);
   c+=N*(1.-f*.35)*.55*smoothstep(-.012,.03,d)*exp(-max(d,0.)*6.5)*ray*smoothstep(.1,.55,n1(xx*1.4-T*.03+f*5.))*mix(vec3(.10,.92,.62),vec3(.22,.36,.85),clamp(d*4.5,0.,1.));}
 }
 float cl=fb(vec2(x*1.5+T*.006+P*.05,y*6.5+T*.003));cl=smoothstep(.5,.86,cl)*smoothstep(.3,.5,y)*(1.-smoothstep(.78,1.,y));
 c=mix(c,mix(C,Q,.5),cl*.62*(1.-N*.85));
 if(W.x>.05){float q=fb(vec2(x*2.1+T*.012+P*.05,y*4.2-T*.002)),o=smoothstep(.62-.5*W.x,.95-.38*W.x,q+.12);vec3 u=mix(mix(A,B,.45),C,q*.9);u=mix(vec3(dot(u,vec3(.33))),u,.45)*mix(.5,.84,q)*vec3(.93,1.,1.1);c=mix(c,u,o*min(1.,W.x*1.1)*smoothstep(.12,.42,y));}
 float d=length(p-S.xy)/S.z,vs=1.-.9*smoothstep(.35,.9,W.x);c+=Q*(.42*exp(-d*.42)+.1*exp(-d*.13))*(1.-N*.55)*vs;c=mix(c,Q,smoothstep(1.04,.94,d)*vs);
 if(N>.5&&d<1.&&W.x<.5){c-=.09*smoothstep(.45,.7,n2((p-S.xy)/S.z*2.6+4.));}
 float sx=(S.x-.5*R.x)/R.y;
 float side=clamp((sx-x)*2.2,-1.,1.);int top=-1;
 for(int i=0;i<5;i++){if(y<ridge(i,x)-px)top=i;}
 for(int i=0;i<5;i++){if(i<top)continue;float hh=ridge(i,x);
  if(y<hh+px){float f=float(i)/4.,X=(x+P*(.1+f*.42))*mix(1.1,2.,f)+float(i)*13.7,dp=hh-y;
   vec2 q=vec2(X*5.2,dp*9.+float(i)*4.);q.x+=(n2(q*.9)-.5)*1.3;
   float e=.16,d1=rf(q+vec2(e,-e*.7))-rf(q-vec2(e,-e*.7)),d0=rg(X+.02)-rg(X-.02);
   float li=clamp(.46+d1*1.5*side+d0*1.6*side+(1.-abs(side))*.1,0.,1.);li=mix(li,.42,(1.-f)*.45);
   vec3 far=mix(C,B,.42),near=mix(K,G,L*.12),m=mix(far,near,.24+.76*pow(f,.75));
   vec3 lit=mix(m,mix(C,Q,.35),.46*(1.-N*.55)),sh=mix(m*.66,A,.12);
   m=mix(sh,lit,smoothstep(.2,.8,li));
   m=mix(m,Q,.35*smoothstep(.02,.0,dp)*smoothstep(.45,.8,li)*(1.-N*.6));
   m=mix(m,mix(C,B,.28),smoothstep(.03,.24,dp)*(1.-f)*.6);
   m=mix(m,vec3(dot(m,vec3(.33)))*vec3(.92,.98,1.08),W.x*.5);m=mix(m,mix(vec3(.93,.96,1.),m,N*.55+.12),W.z*smoothstep(.34,.62,li+n2(q*2.)*.25)*.85);
   c=mix(c,m,smoothstep(hh+px,hh-px,y));}
 }
 float fog=smoothstep(.2,.0,y+.05*(fb(vec2(x*3.+T*.02+P*.3,y*9.))-.5));c=mix(c,mix(C,B,.35),fog*.42);
 if(W.w>.05){float g=fb(vec2(x*2.2+T*.02,y*5.-T*.004));vec3 u=mix(vec3(dot(mix(C,B,.4),vec3(.33))),mix(C,B,.4),.4)*.9;c=mix(c,u,W.w*smoothstep(.72,.1,y)*(.55+.5*g));}
 float gx=x+P*.55,gr=.05+.034*sin(gx*3.1+1.)+.012*sin(gx*8.3)+.006*n1(gx*30.);c=mix(c,G,smoothstep(gr+px,gr-px,y));
 if(W.y>.05){for(int i=0;i<3;i++){float f=float(i),k=26.+f*17.;vec2 q=vec2(x*k+y*k*.16,y*(3.2-f*.5)+T*(3.4-f*.6));float n=floor(q.x),r=h1(n+f*31.);q.y+=r*9.;float s=smoothstep(.42,.5,fract(q.x))*smoothstep(.58,.5,fract(q.x)),v=fract(q.y);c+=s*smoothstep(.0,.3,v)*smoothstep(.42,.3,v)*step(1.-W.y*.75,h2(vec2(n,floor(q.y)+f)))*(.34-f*.08)*(1.-.5*smoothstep(.55,.75,y))*mix(vec3(.8,.9,1.),C,.3);}}
 if(W.z>.05){for(int i=0;i<4;i++){float f=float(i),k=9.+f*7.;vec2 q=vec2(x*k+sin(T*.5+f*2.+y*4.)*.5,y*k+T*(1.5-f*.12)*k*.06);vec2 n=floor(q);float r=h2(n+f*17.);if(r>.6){vec2 o=vec2(h2(n+3.),h2(n+8.))*.6+.2;c=mix(c,vec3(1.),smoothstep(.13,.05,length(fract(q)-o))*(.9-f*.16)*(1.-.62*smoothstep(.55,.75,y)));}}}
 c+=(h2(p+fract(T))-.5)*.012;gl_FragColor=vec4(c,1.);}`;

let mini = false; const TALL = () => mini ? 168 : FULL();
let box, cv, gl, U, raf = 0, last = 0, pan = 0, goal = 0, astro = null, H = 0, seen = false, pal = null, wx = [0, 0, 0, 0], still = matchMedia('(prefers-reduced-motion:reduce)');
function init() {
  box = document.getElementById('scene'); if (!box) return false; cv = box.querySelector('canvas');
  gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) { cv.remove(); return false; }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  try {
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries([...'RTPNLABCKQGSW'].map(k => [k, gl.getUniformLocation(pr, k)]));
  } catch (e) { console.error('Paisaje', e); gl = null; cv.remove(); return false; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; cancelAnimationFrame(raf); cv.style.display = 'none'; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; tick(); }).observe(box);
  document.addEventListener('visibilitychange', tick); still.addEventListener?.('change', tick); return true;
}
let on; const ground = () => { const m = getComputedStyle(document.body).backgroundColor.match(/^rgba?\((\d+), (\d+), (\d+)/); return m ? m.slice(1, 4).map(v => v / 255) : [1, 1, 1]; };
// El lienzo cubre toda la cabecera; la sierra mantiene su escala (TALL) y lo que sobra por arriba es cielo.
function size() { const k = Math.min(devicePixelRatio || 1, 1.4), w = Math.round(box.clientWidth * k), P = Math.max(TALL(), H), h = Math.round(P * k); cv.style.height = P + 'px'; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } return k; }
function paint(t) {
  if (!gl || !pal) return; const k = size(), G = ground(), F = TALL();
  gl.uniform2f(U.R, cv.width, Math.round(F * k)); gl.uniform1f(U.T, t / 1000 % 5000); gl.uniform1f(U.P, pan); gl.uniform1f(U.N, pal.night); gl.uniform1f(U.L, G[0] > .5 ? 0 : 1);
  ['A', 'B', 'C', 'K', 'Q'].forEach((u, i) => gl.uniform3fv(U[u], pal.c[i])); gl.uniform3fv(U.G, G); gl.uniform4fv(U.W, wx);
  const s = astro || { x: box.clientWidth * .6, y: -40, r: 11 }; gl.uniform3f(U.S, s.x * k, (F - (F - H) - s.y) * k, s.r * k); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function tick(now) {
  cancelAnimationFrame(raf); if (!gl || !seen || document.visibilityState !== 'visible') return;
  const t = typeof now === 'number' ? now : performance.now(), moving = Math.abs(goal - pan) > .001;
  if (still.matches) { pan = goal; paint(9000); return; }
  if (t - last > (moving ? 15 : 40)) { const dt = Math.min(60, t - last); last = t; pan += (goal - pan) * (1 - Math.exp(-dt / 170)); paint(t + 9000); }
  raf = requestAnimationFrame(tick);
}
const AT = { hoy: 0, agenda: .7, objetivos: 1.6, vida: 2.4, comida: 3.1, deporte: 3.8, asistente: 4.4, correo: 5 };
// Si la cabecera cambia de alto (tipografía o estilos que llegan tarde), se recoloca todo.
const ro = new ResizeObserver(([e]) => { if (Math.abs(e.target.offsetTop + e.target.offsetHeight - H) > 2) dispatchEvent(new Event('resize')); });
/** Con nubes el cielo pierde color; el horizonte, además, algo de luz. */
const dull = (c, i) => i > 2 || wx[0] <= .3 ? c : mix(c, Array(3).fill((c[0] + c[1] + c[2]) / 3 * (i === 2 ? .82 : 1)), wx[0] * .6);
/** Color del cielo ahora, para la barra de estado. */
export const skyTop = () => { const n = stamp(), c = palette(n.min, sunTimes(today())).c.map(dull)[0].map((v, i, l) => v + ((l[0] + l[1] + l[2]) / 3 - v) * (wx[0] > .3 ? wx[0] * .8 : 0)); return '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); };
/** Coloca el paisaje detrás de la cabecera de la vista. pos: posición del astro en píxeles dentro de ella. */
export function place(view, pos, sky) {
  on ??= init(); const b = document.getElementById('scene'), hero = document.querySelector('#view [data-scene]'); if (!b) return;
  b.classList.toggle('off', !hero); if (!hero) { seen = false; cancelAnimationFrame(raf); return; }
  mini = hero.classList.contains('mini'); const r = hero.getBoundingClientRect(), n = stamp(), s = sunTimes(today()); H = hero.offsetTop + hero.offsetHeight; ro.disconnect(); ro.observe(hero, { box: 'border-box' }); b.style.height = H + 'px';
  wx = sky ? mini ? [sky[0], sky[1], sky[2] * .25, sky[3]] : sky : [0, 0, 0, 0]; pal = palette(n.min, s); pal.c = pal.c.map(dull); goal = AT[hero.dataset.scene] ?? 1; astro = pos ? { x: pos.x + r.left - b.getBoundingClientRect().left, y: pos.y + hero.offsetTop, r: pos.r || 20 } : null;
  const hx = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`; b.style.background = `linear-gradient(${hx(pal.c[0])},${hx(pal.c[1])} 45%,${hx(pal.c[2])} 72%,var(--bg))`;
  if (!gl) return; if (still.matches) paint(9000); seen = b.getBoundingClientRect().bottom > 0; tick();
}
