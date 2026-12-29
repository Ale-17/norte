// La misma sierra a distinta hora: un paisaje dibujado para cada sección. La luz entra siempre por la derecha.
// Son recortes planos: cielo, astro, tres cordilleras y una última loma del color de la página, de la que sale el contenido.
import { Safe } from './util.js';

const rng = s => () => (s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0, ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const f = v => v.toFixed(1), L = p => p.map(q => f(q[0]) + ' ' + f(q[1])).join('L');
/** Perfil con roturas pequeñas entre vértices elegidos a mano. */
const rough = (P, r, k) => P.flatMap((p, i) => {
  const q = P[i + 1]; if (!q) return [p]; const n = Math.max(2, Math.round(Math.abs(q[0] - p[0]) / 9)), o = [p];
  for (let j = 1; j < n; j++) { const t = j / n; o.push([p[0] + (q[0] - p[0]) * t + (r() - .5) * 3, p[1] + (q[1] - p[1]) * t + (r() - .5) * k]); } return o;
});
/** Cordillera: masa y caras iluminadas a la derecha de cada cumbre. */
function range(P, c, r, k = 5) {
  let lit = '';
  P.forEach((p, i) => {
    const a = P[i - 1], b = P[i + 1]; if (!a || !b || p[1] >= a[1] || p[1] >= b[1]) return;
    const side = rough([p, b], r, k * .6), n = 6, h = (b[1] - p[1]) * 1.15 + 14, back = [];
    for (let j = n; j > 0; j--) back.push([p[0] + (j % 2 ? 1 : -1) * (2 + j * 1.1) + (b[0] - p[0]) * .16 * j / n, p[1] + h * j / n]);
    lit += `M${L([...side, [b[0] - 4, b[1] + 16], ...back])}Z`;
  });
  return `<g class="${c}"><path d="M0 220L${L(rough(P, r, k))}L400 220Z"/><path class="lt" d="${lit}"/></g>`;
}
/** Lomas suaves. */
const hills = (P, c) => { let d = `M0 220L0 ${P[0][1]}`; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = (a[0] + b[0]) / 2; d += `C${f(m)} ${f(a[1])} ${f(m)} ${f(b[1])} ${f(b[0])} ${f(b[1])}`; } return `<path class="${c}" d="${d}L400 220Z"/>`; };
const pine = (x, y, h) => { const w = h * .3; let d = `M${f(x)} ${f(y - h)}`; const R = [[.42, .62], [.2, .56], [.74, .3], [.4, .24], [1, 0]], q = s => R.map(([a, b]) => `L${f(x + s * w * a)} ${f(y - h * b)}`); return d + q(1).join('') + `L${f(x - w)} ${f(y)}` + R.slice(0, 4).reverse().map(([a, b]) => `L${f(x - w * a)} ${f(y - h * b)}`).join('') + 'Z'; };
const wood = (r, a, b, y, n, h) => `<path class="r3" d="${Array.from({ length: n }, (_, i) => { const x = a + (b - a) * (i + r() * .7) / n; return pine(x, y(x) + 4, h * (.65 + r() * .6)); }).join('')}"/>`;
const stars = (r, n) => Array.from({ length: n }, () => `<circle class="st" cx="${f(r() * 400)}" cy="${f(r() * 92)}" r="${f(.5 + r() * .8)}"/>`).join('');
const orb = (x, y, z, c = 'orb') => `<circle class="halo" cx="${x}" cy="${y}" r="${z * 1.9}"/><circle class="${c}" cx="${x}" cy="${y}" r="${z}"/>`;

/** Un barrio en la ladera, con algunas ventanas encendidas. */
const homes = r => Array.from({ length: 13 }, (_, i) => { const x = 8 + i * 30 + r() * 8, w = 17 + r() * 9, t = 20 + r() * 26, y = 158 + r() * 8, top = y - t; return `<path class="wall" d="M${f(x)} ${f(y + 24)}V${f(top)}l${f(w / 2)} ${f(-7 - r() * 4)}l${f(w / 2)} ${f(8)}V${f(y + 24)}z"/>` + [0, 1, 2, 3].filter(() => r() > .45).map(k => `<rect class="pane" x="${f(x + 3.500 + (k % 2) * (w / 2 - 1))}" y="${f(top + 6 + (k >> 1) * 9)}" width="4" height="5" rx=".6"/>`).join(''); }).join('');

const DRAW = {
  gastos: r => orb(318, 124, 21) + range([[0, 118], [46, 88], [92, 122], [150, 74], [206, 126], [262, 96], [318, 128], [364, 92], [400, 116]], 'r1', r) + range([[0, 146], [70, 112], [128, 152], [196, 128], [250, 158], [330, 118], [400, 152]], 'r2', r)
    + hills([[0, 160], [90, 176], [210, 164], [310, 180], [400, 158]], 'r3') + wood(r, -4, 104, x => 162 + x * .15, 11, 40) + wood(r, 292, 404, x => 180 - (x - 300) * .2, 11, 46),
  subs: r => orb(178, 128, 15, 'orb moon') + range([[0, 104], [54, 126], [118, 82], [176, 130], [236, 98], [286, 134], [346, 78], [400, 122]], 'r1', r) + range([[0, 132], [60, 150], [130, 122], [190, 156], [290, 160], [352, 124], [400, 142]], 'r2', r)
    + `<path class="lake" d="M0 160H400V220H0Z"/><path class="glow" d="M160 166h36M166 172h26M156 178h42M170 184h18"/>` + hills([[0, 178], [120, 194], [240, 190], [330, 176], [400, 166]], 'r3'),
  comida: r => orb(292, 108, 30) + hills([[0, 118], [90, 104], [190, 126], [300, 112], [400, 128]], 'r1') + hills([[0, 150], [110, 132], [220, 154], [320, 136], [400, 146]], 'r2')
    + `<path class="fur" d="${Array.from({ length: 11 }, (_, i) => `M${f(196 + i * 5)} 146Q${f(120 + i * 22)} 170 ${f(-60 + i * 52)} 220`).join('')}"/>` + hills([[0, 176], [130, 186], [260, 172], [400, 182]], 'r3')
    + `<path class="r3" d="M54 180c-13 0-17-9-13-16-7-9 1-19 9-18 3-9 17-9 20 0 9-1 15 10 8 18 4 8-2 16-14 16l1 6h-12z"/>`,
  entrenos: r => orb(330, 128, 17) + range([[0, 124], [60, 100], [112, 132], [176, 104], [230, 134], [400, 118]], 'r1', r) + range([[0, 152], [80, 128], [150, 152], [262, 46], [352, 140], [400, 116]], 'r2', r, 8)
    + `<path class="way" d="M196 176L236 160L212 146L254 128L236 112L266 96L252 80L263 62L262 48"/><path class="flag" d="M262 48V24l17 6-17 7"/>` + hills([[0, 166], [100, 182], [220, 168], [330, 184], [400, 164]], 'r3'),
  whoop: r => stars(r, 44) + orb(298, 126, 14, 'orb moon') + range([[0, 98], [52, 128], [124, 70], [190, 132], [248, 104], [300, 136], [372, 92], [400, 108]], 'r1', r) + range([[0, 142], [64, 118], [140, 154], [222, 120], [292, 156], [356, 130], [400, 150]], 'r2', r) + hills([[0, 178], [110, 164], [230, 182], [330, 168], [400, 178]], 'r3') + wood(r, 210, 300, () => 180, 7, 30),
  carrera: r => orb(306, 62, 25) + range([[0, 116], [60, 92], [120, 128], [186, 98], [250, 126], [400, 104]], 'r1', r) + `<path class="r2" d="M0 176V166H62V154H112V142H158V129H202V116H244V103H282V90H338V220H0Z"/><path class="way" d="M0 166H62V154H112V142H158V129H202V116H244V103H282V90H338"/><path class="flag" d="M316 90V62l19 7-19 8"/>` + hills([[0, 170], [110, 182], [230, 168], [330, 178], [400, 164]], 'r3') + wood(r, 338, 404, () => 176, 6, 36),
  metas: r => stars(r, 60) + range([[0, 150], [70, 132], [140, 158], [220, 136], [300, 160], [400, 138]], 'r1', r) + hills([[0, 170], [120, 160], [240, 176], [400, 162]], 'r2') + hills([[0, 184], [110, 176], [250, 188], [400, 178]], 'r3') + wood(r, 0, 120, () => 184, 9, 30),
  proyectos: r => orb(322, 98, 24) + hills([[0, 116], [90, 100], [190, 122], [300, 106], [400, 120]], 'r1') + hills([[0, 146], [120, 132], [230, 152], [400, 136]], 'r2') + [[214, 142, 62], [262, 146, 46], [172, 146, 40]].map(([x, y, t], i) => `<g class="mill"><path d="M${x - 1.6} ${y}L${x - .7} ${y - t}h1.400L${x + 1.6} ${y}Z"/><g transform="translate(${x} ${y - t}) rotate(${20 + i * 37})">${[0, 120, 240].map(a => `<path transform="rotate(${a})" d="M-1 0L0 ${-t * .52}L1.800 -5L1 0Z"/>`).join('')}<circle r="2.200"/></g></g>`).join('') + hills([[0, 170], [110, 182], [240, 168], [400, 180]], 'r3') + wood(r, 0, 84, () => 176, 7, 34),
  viaje: r => orb(300, 92, 26) + `<path class="cl" d="M196 40h40a7 7 0 0 0-7-9 11 11 0 0 0-20-3 8 8 0 0 0-13 12z"/>` + range([[0, 112], [44, 92], [96, 126], [150, 134], [210, 136], [320, 118], [372, 98], [400, 116]], 'r1', r) + `<path class="lake" d="M0 134H400V220H0Z"/><path class="glow" d="M270 142h60M280 149h40M262 157h72M288 165h26"/><g transform="translate(150 118)"><path class="sail" d="M16 0V27H-3ZM19 5V27H35Z"/><path class="hull" d="M-7 30H42L35 39H1Z"/></g>` + hills([[0, 172], [90, 184], [210, 178], [320, 186], [400, 168]], 'r3') + `<path class="r3" d="M44 180c2-18 1-30-3-42l4-1c4 12 6 24 5 43zM42 138c-8-7-18-6-23 1 8-2 15-2 22 1-7 1-12 5-13 12 5-6 10-9 15-10 1 5 5 9 11 9-4-3-6-6-7-10 6 0 10 2 13 7 0-7-5-11-12-12 5-3 9-3 14-1-3-6-13-7-20 3z"/>`,
  casa: r => stars(r, 12) + orb(318, 104, 24) + range([[0, 92], [60, 66], [128, 116], [190, 88], [260, 124], [336, 84], [400, 110]], 'r1', r) + hills([[0, 134], [90, 122], [200, 144], [310, 128], [400, 140]], 'r2') + homes(r) + hills([[0, 172], [120, 180], [240, 170], [400, 178]], 'r3'),
  pedidos: r => orb(300, 110, 22) + range([[0, 104], [70, 78], [132, 122], [210, 92], [280, 128], [350, 86], [400, 108]], 'r1', r) + hills([[0, 142], [100, 128], [210, 150], [320, 134], [400, 146]], 'r2') + `<path class="fur" d="M-10 158Q90 128 176 156T404 146" stroke-dasharray="9 7"/>` + `<g transform="translate(214 133)"><rect class="van" width="30" height="19" rx="3"/><path class="van" d="M31 5h8l7 8v6H31z"/><path class="pane" d="M34 8h4.500l4 5H34z"/><circle class="tyre" cx="9" cy="20" r="4.200"/><circle class="tyre" cx="36" cy="20" r="4.200"/></g>` + hills([[0, 174], [110, 184], [230, 170], [340, 182], [400, 172]], 'r3') + wood(r, 0, 70, () => 176, 6, 34),
  zona: r => stars(r, 30) + orb(200, 112, 17, 'orb moon') + range([[0, 62], [48, 88], [96, 58], [150, 132], [200, 146], [256, 128], [312, 52], [356, 92], [400, 70]], 'r1', r) + range([[0, 108], [60, 96], [128, 150], [200, 162], [276, 148], [344, 92], [400, 116]], 'r2', r)
    + `<path class="glow" d="M186 168h28M180 174h40M190 180h20"/>` + hills([[0, 164], [110, 184], [200, 188], [300, 180], [400, 160]], 'r3') + wood(r, -4, 92, x => 168 + x * .1, 9, 44) + wood(r, 308, 404, x => 180 - (x - 308) * .15, 9, 44),
  semana: r => stars(r, 16) + orb(200, 128, 27) + range([[0, 96], [54, 70], [118, 122], [176, 134], [230, 136], [292, 112], [348, 66], [400, 94]], 'r1', r) + hills([[0, 150], [130, 160], [270, 158], [400, 146]], 'r2')
    + `<path class="rope" d="M40 100Q200 168 360 100"/>${Array.from({ length: 7 }, (_, i) => { const t = .08 + i * .14, x = 40 + 320 * t, y = 100 + 136 * t * (1 - t); return `<path class="rope" d="M${f(x)} ${f(y)}v5"/><circle class="halo" cx="${f(x)}" cy="${f(y + 12)}" r="13"/><rect class="lamp" x="${f(x - 5)}" y="${f(y + 5)}" width="10" height="14" rx="4.500"/>`; }).join('')}`
    + `<path class="r3" d="M0 78L30 84L44 100L50 130L74 168L92 220H0ZM400 78L370 84L356 100L350 130L326 168L308 220H400Z"/>` + hills([[0, 182], [120, 190], [280, 190], [400, 180]], 'r3') + wood(r, -2, 40, () => 88, 4, 34) + wood(r, 362, 402, () => 88, 4, 34),
  dia: r => stars(r, 14) + orb(262, 122, 29) + range([[0, 108], [70, 80], [138, 132], [196, 118], [262, 134], [330, 72], [400, 112]], 'r1', r) + range([[0, 132], [44, 146], [116, 118], [186, 158], [252, 150], [318, 122], [400, 152]], 'r2', r) + hills([[0, 170], [120, 180], [230, 166], [340, 180], [400, 168]], 'r3') + wood(r, 318, 402, x => 180 - (x - 318) * .12, 8, 34)
};
const memo = {};
/** Paisaje de una sección. Con `ground` termina en la loma del color de la página. */
export function land(k, ground) {
  const id = k + (ground ? '+' : ''); if (memo[id]) return memo[id]; const r = rng(7 + k.length * 31 + k.charCodeAt(0));
  return memo[id] = new Safe(`<svg class="land" viewBox="3 0 394 ${ground ? 208 : 184}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${(DRAW[k] || DRAW.dia)(r)}${ground ? hills([[0, 194], [96, 203], [214, 190], [318, 202], [400, 193]], 'gd') : ''}</svg>`);
}
