'use strict';
const $ = document.getElementById('app');
const Plug = window.Capacitor?.Plugins || {};
const COLORS = ['#D1121E', '#D9692B', '#E6DFCF', '#7FA0B6', '#8AA63C'];
const DEEP = ['#A50D16', '#A24410', '#2E2B27', '#3B6783', '#52661C'];
const ONAC = ['#F6F0E4', '#0B0B0B', '#0B0B0B', '#0B0B0B', '#0B0B0B'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MUS = { chest: ['Pecho', 'Chest'], quadriceps: ['Cuádriceps', 'Quads'], shoulders: ['Hombro', 'Shoulders'], abdominals: ['Abdomen', 'Abs'], hamstrings: ['Femoral', 'Hamstrings'], triceps: ['Tríceps', 'Triceps'], biceps: ['Bíceps', 'Biceps'], lats: ['Dorsal', 'Lats'], 'middle back': ['Espalda media', 'Mid back'], 'lower back': ['Espalda baja', 'Lower back'], calves: ['Pantorrilla', 'Calves'], forearms: ['Antebrazo', 'Forearms'], glutes: ['Glúteo', 'Glutes'], traps: ['Trapecio', 'Traps'], adductors: ['Aductor', 'Adductors'], abductors: ['Abductor', 'Abductors'], neck: ['Cuello', 'Neck'], other: ['Otro', 'Other'] };

// id | es | en | muscle
const CORE = `banca|Press de banca|Bench press|chest
inclinado|Press inclinado con mancuernas|Incline dumbbell press|chest
aperturas|Aperturas con mancuernas|Dumbbell fly|chest
cruces|Cruces en polea|Cable crossover|chest
pecdeck|Pec deck|Pec deck|chest
flexiones|Flexiones|Push-ups|chest
fondos|Fondos en paralelas|Dips|triceps
polea|Tríceps en polea|Triceps pushdown|triceps
frances|Press francés|Skull crusher|triceps
copa|Extensión sobre la cabeza|Overhead extension|triceps
dominadas|Dominadas|Pull-ups|lats
jalon|Jalón al pecho|Lat pulldown|lats
remo|Remo con barra|Barbell row|middle back
remom|Remo con mancuerna|Dumbbell row|middle back
remop|Remo en polea baja|Seated cable row|middle back
pullover|Pullover en polea|Cable pullover|lats
muerto|Peso muerto|Deadlift|lower back
hiper|Hiperextensiones|Back extension|lower back
militar|Press militar|Overhead press|shoulders
pressm|Press de hombro con mancuernas|Dumbbell shoulder press|shoulders
laterales|Elevaciones laterales|Lateral raise|shoulders
pajaros|Pájaros|Rear delt fly|shoulders
facepull|Face pull|Face pull|shoulders
encog|Encogimientos|Shrugs|traps
curl|Curl de bíceps con barra|Barbell curl|biceps
curlm|Curl alterno|Alternating curl|biceps
martillo|Curl martillo|Hammer curl|biceps
predicador|Curl predicador|Preacher curl|biceps
sentadilla|Sentadilla|Squat|quadriceps
prensa|Prensa de pierna|Leg press|quadriceps
extension|Extensión de cuádriceps|Leg extension|quadriceps
hack|Sentadilla hack|Hack squat|quadriceps
bulgara|Sentadilla búlgara|Bulgarian split squat|quadriceps
zancada|Zancadas|Lunges|quadriceps
rumano|Peso muerto rumano|Romanian deadlift|hamstrings
femoral|Curl femoral|Leg curl|hamstrings
hip|Hip thrust|Hip thrust|glutes
patada|Patada de glúteo en polea|Cable kickback|glutes
abductor|Máquina de abductores|Hip abduction|abductors
aductor|Máquina de aductores|Hip adduction|adductors
gemelo|Elevación de talones|Calf raise|calves
crunch|Crunch|Crunch|abdominals
piernas|Elevación de piernas|Leg raise|abdominals
plancha|Plancha|Plank|abdominals`.split('\n').map((l) => { const [id, es, en, m] = l.split('|'); return { id, es, en, m }; });
const SILMAP = { banca: 'banca', inclinado: 'banca', aperturas: 'banca', sentadilla: 'sentadilla', hack: 'sentadilla', muerto: 'muerto', rumano: 'muerto', dominadas: 'dominadas', jalon: 'dominadas', militar: 'militar', pressm: 'militar', curl: 'curl', curlm: 'curl', martillo: 'curl', hip: 'hip', remo: 'remo', remom: 'remo' };

const d = (name, list) => ({ name, ex: list.split(' ').map((x) => { const [id, sets, reps, rest] = x.split(':'); return { id, sets: +sets, reps, rest: +rest }; }) });
const PUSH = 'banca:4:6-8:150 militar:3:8-10:120 inclinado:3:10:90 laterales:4:12-15:60 polea:3:12:60';
const PULL = 'dominadas:4:6-10:150 remo:4:8:120 jalon:3:10:90 facepull:3:15:60 curl:3:10:60';
const LEGS = 'sentadilla:4:6-8:180 rumano:3:8-10:150 prensa:3:12:120 femoral:3:12:60 gemelo:4:15:45';
const PLANS = {
  ppl: [['Empuje, tirón, pierna', 'Push, pull, legs'], [d('Empuje|Push', PUSH), d('Tirón|Pull', PULL), d('Pierna|Legs', LEGS), d('Empuje 2|Push 2', PUSH), d('Tirón 2|Pull 2', PULL), d('Pierna 2|Legs 2', LEGS)]],
  ul: [['Torso y pierna', 'Upper / lower'], [d('Torso|Upper', 'banca:4:6-8:150 remo:4:8:120 militar:3:10:90 jalon:3:10:90 curl:3:10:60 polea:3:12:60'), d('Pierna|Lower', LEGS), d('Torso 2|Upper 2', 'inclinado:4:8-10:120 dominadas:4:8:150 laterales:4:15:60 remop:3:10:90 martillo:3:12:60 frances:3:10:60'), d('Pierna 2|Lower 2', 'muerto:4:5:180 bulgara:3:10:90 extension:3:12:60 hip:3:10:120 plancha:3:45s:45')]],
  arnold: [['Arnold', 'Arnold'], [d('Pecho y espalda|Chest and back', 'banca:4:8:120 dominadas:4:8:120 inclinado:3:10:90 remo:3:10:90'), d('Hombro y brazo|Shoulders and arms', 'militar:4:8:120 laterales:4:12:60 curl:4:10:60 frances:4:10:60'), d('Pierna|Legs', LEGS), d('Pecho y espalda 2|Chest and back 2', 'aperturas:4:12:75 jalon:4:10:90 cruces:3:15:60 remop:3:12:75'), d('Hombro y brazo 2|Shoulders and arms 2', 'pressm:4:10:90 pajaros:4:15:60 predicador:3:10:60 polea:3:12:60'), d('Pierna 2|Legs 2', LEGS)]],
  glute: [['Glúteo y pierna', 'Glutes and legs'], [d('Glúteo|Glutes', 'hip:4:8-10:150 rumano:4:10:120 patada:3:15:60 abductor:4:20:45'), d('Torso|Upper', 'jalon:3:10:90 pressm:3:10:90 remop:3:12:75 laterales:3:15:60'), d('Pierna|Legs', 'sentadilla:4:8:150 bulgara:3:10:90 femoral:3:12:60 gemelo:3:15:45'), d('Glúteo 2|Glutes 2', 'hip:4:12:90 zancada:3:12:90 hiper:3:15:60 abductor:4:20:45')]],
  full: [['Cuerpo completo', 'Full body'], [d('Día A|Day A', 'sentadilla:3:8:150 banca:3:8:120 remo:3:10:90 plancha:3:45s:45'), d('Día B|Day B', 'muerto:3:5:180 militar:3:8:120 jalon:3:10:90 crunch:3:15:45'), d('Día C|Day C', 'prensa:3:12:120 inclinado:3:10:90 remom:3:10:90 curl:3:12:60')]],
  bro: [['Un músculo por día', 'One muscle a day'], [d('Pecho|Chest', 'banca:4:8:150 inclinado:3:10:90 aperturas:3:12:75 fondos:3:10:90'), d('Espalda|Back', 'dominadas:4:8:150 remo:4:8:120 jalon:3:12:90 pullover:3:15:60'), d('Hombro|Shoulders', 'militar:4:8:120 laterales:4:15:60 pajaros:3:15:60 encog:3:12:60'), d('Brazo|Arms', 'curl:4:10:60 frances:4:10:60 martillo:3:12:60 polea:3:12:60'), d('Pierna|Legs', LEGS)]],
  own: [['La mía desde cero', 'Build my own'], [d('Día 1|Day 1', 'banca:4:8:120')]],
};

const PHRASE = {
  hi: [['Hoy se rompe el hierro.', 'Today the iron breaks.'], ['Sin excusas. Sin prisa. Con peso.', 'No excuses. No rush. Add weight.'], ['Calienta primero. Después, a la guerra.', 'Warm up first. Then go to war.']],
  rest: [['Respira. Suelta los hombros.', 'Breathe. Drop your shoulders.'], ['Toma agua. La siguiente pesa más.', 'Drink water. The next one weighs more.'], ['El scroll puede esperar.', 'The scroll can wait.']],
  fail: [['Hasta el fallo. Eso es carácter.', 'Right to failure. That is character.']],
};

const store = { get() { try { return JSON.parse(localStorage.getItem('forja')); } catch { return null; } }, set(v) { try { localStorage.setItem('forja', JSON.stringify(v)); } catch { /* sin espacio */ } } };
const S = Object.assign({ lang: 'es', theme: 'oscuro', color: 0, unit: 'kg', plan: null, days: [], next: 0, custom: [], history: [], live: null, gym: null, music: { auto: false, link: '' }, due: '', opt: { notif: true, focus: true, pre: true, vib: true, auto: true } }, store.get());
let view = S.plan ? (S.live ? 'work' : 'today') : 'welcome', ui = { q: '', m: '', pick: null, day: 0, ex: null }, shown = '';
S.opt = { notif: true, focus: true, pre: true, vib: true, auto: true, head: false, ...S.opt };
const save = () => store.set(S);
const L = (es, en) => (S.lang === 'es' ? es : en);
const all = () => CORE.concat(S.custom, S.gone || [], DB.map((x, i) => ({ id: 'db' + i, es: x[0], en: x[1], m: x[2] })));
const exo = (id) => all().find((e) => e.id === id) || CORE[0];
const exName = (id) => esc(L(exo(id).es, exo(id).en));
const muscle = (m) => L(...(MUS[m] || MUS.other));
const dayName = (n) => esc(L(n.split('|')[0], n.split('|')[1] || n));
const toShow = (kg) => +(S.unit === 'kg' ? kg : kg * 2.20462).toFixed(1);
const toKg = (v) => (S.unit === 'kg' ? v : v / 2.20462);
const clock = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const e1rm = (s) => (s.reps === 1 ? s.kg : s.kg * (1 + Math.min(s.reps, 12) / 30));
const pick = (k) => L(...PHRASE[k][(S.history.length + (S.live?.sets.length || 0)) % PHRASE[k].length]);
const sets = (id) => S.history.flatMap((h) => h.sets.filter((s) => s.id === id && !s.warm));
const CKIND = { dominadas: 'bw', fondos: 'bw', flexiones: 'bw', crunch: 'bw', piernas: 'bw', hiper: 'bw', plancha: 'time', inclinado: 'w2', aperturas: 'w2', pressm: 'w2', laterales: 'w2', pajaros: 'w2', curlm: 'w2', martillo: 'w2', zancada: 'w2', bulgara: 'w2' };
const raw = (id) => CKIND[id] || KIND[id] || 'w';
const kind = (id) => (S.kinds || {})[id] || raw(id).replace('2', '');
const perHand = (id) => raw(id).endsWith('2') && kind(id) === 'w';
const score = (x) => (kind(x.id) === 'w' ? e1rm(x) : x.reps);
const weightLabel = (id) => (kind(id) === 'bw' ? L('Peso extra', 'Added weight') : perHand(id) ? L('Peso de cada mancuerna', 'Weight per dumbbell') : L('Peso', 'Weight'));
const say = (x) => { const k = kind(x.id), kg = `${toShow(x.kg)} ${S.unit}`; if (k === 'time') return `${x.reps} s${x.kg ? ' + ' + kg : ''}`; if (k === 'bw') return `${x.reps} reps${x.kg ? ' + ' + kg : ''}`; return `${kg}${perHand(x.id) ? L(' c/u', ' each') : ''} x ${x.reps}`; };
// Si la ultima vez completaste todo sin fallo y en el tope de repeticiones, toca subir.
function suggest(e) {
  if (kind(e.id) !== 'w') return null;
  const rec = [...S.history].reverse().find((h) => h.sets.some((x) => x.id === e.id && !x.warm));
  const list = rec?.sets.filter((x) => x.id === e.id && !x.warm) || [];
  const top = Math.max(...(String(e.reps).match(/\d+/g) || [0]).map(Number));
  const kg = Math.max(0, ...list.map((x) => x.kg));
  if (!top || list.length < e.sets || list.some((x) => x.fail || x.reps < top || x.kg < kg)) return null;
  return toKg(toShow(kg) + (S.unit === 'kg' ? 2.5 : 5));
}
const doneSets = (w, slot) => w.sets.filter((x) => x.slot === slot && !x.warm).length;
const fields = (k, x, id, attr) => [['kg', `${weightLabel(id)} (${S.unit})`, toShow(x.kg)], ['reps', kind(id) === 'time' ? L('Segundos', 'Seconds') : L('Repeticiones', 'Reps'), x.reps]].map(([f, t, v]) => `<label>${t}<input type="number" inputmode="decimal" min="0" data-num="dec" data-in="${attr}:${k}:${f}" value="${v}"></label>`).join('');

function fig(id, w) {
  const key = SILMAP[id], label = `role="img" aria-label="${exName(id)}"`;
  if (!key) return `<svg class="fig" width="${w * .8}" height="${w}" viewBox="45 6 90 152" ${label}>${MAP[exo(id).m] || MAP.other}</svg>`;
  return `<svg class="fig" width="${w}" height="${w * 150 / 170}" viewBox="6 4 170 150" ${label}>${SIL[key]}</svg>`;
}
const thumb = (id, w, tall) => {
  const i = howIdx(id);
  return i !== null && HOW.photo[i] ? `<img class="ph" loading="lazy" decoding="async" src="fotos/${i}_0.webp" alt="${exName(id)}">` : fig(id, w);
};
const mascot = (s = 64) => `<svg class="emblem" width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><path d="M32 40C27 6 73 6 68 40" fill="none" stroke="var(--fg)" stroke-width="9"/><path d="M50 30C78 30 90 48 90 66C90 82 78 94 66 94H34C22 94 10 82 10 66C10 48 22 30 50 30Z" fill="var(--fg)"/><path class="gap" d="M70 0L30 100" stroke-width="17" fill="none"/><path d="M72 2L34 98" stroke="var(--ac)" stroke-width="7" fill="none"/></svg>`;
const talk = (t) => `<div class="talk"><p>${t}</p></div>`;
const btn = (label, a, arg = '', cls = '') => `<button class="${cls}" data-a="${a}" data-v="${esc(arg)}">${label}</button>`;
const ICON = { today: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', library: 'M4 6h16M4 12h16M4 18h10', progress: 'M4 20V10M10 20V4M16 20v-8M22 20H2', settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4', go: 'M8 5l11 7-11 7z', music: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z' };
const ctl = (d) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY = 'M7 4l14 8-14 8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', PREV = 'M5 5h2.5v14H5zM20 5v14L8.5 12z', NEXT = 'M16.5 5H19v14h-2.5zM4 5l11.500 7L4 19z';
const player = (big) => { const on = ui.now?.playing; return `<div class="transport${big ? ' big' : ''}"><button data-a="media" data-v="prev" aria-label="${L('Anterior', 'Previous')}">${ctl(PREV)}</button><button class="pp" data-a="media" data-v="toggle" aria-label="${L('Reproducir o pausar', 'Play or pause')}">${ctl(on ? PAUSE : PLAY)}</button><button data-a="media" data-v="next" aria-label="${L('Siguiente', 'Next')}">${ctl(NEXT)}</button></div>`; };
const blade = () => { const v = Math.round((ui.vol ?? .5) * 100); return `<div class="blade" data-css="--v:${v}" role="slider" tabindex="0" aria-label="${L('Volumen', 'Volume')}" aria-valuenow="${v}"><i class="guard"></i><span class="steel"></span><span class="vol"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9zM17 9c1.5 1.5 1.5 4.5 0 6"/></svg></span></div>`; };
const bars = () => `<div class="eq${ui.now?.playing ? ' playing' : ''}" aria-hidden="true">${Array.from({ length: 21 }, (_, i) => `<i data-css="animation-delay:-${(i * 7 % 11) / 10}s;height:${30 + (i * 37 % 70)}%"></i>`).join('')}</div>`;
const miniPlayer = () => `<div class="mini"><button class="title" data-a="view" data-v="music"><b>${esc(ui.now?.title || L('Tu música', 'Your music'))}</b><small>${esc(ui.now?.artist || L('Toca para elegir', 'Tap to choose'))}</small></button>${player()}</div>`;
const icon = (k) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg><br>`;
const nav = () => `<nav>${[['today', L('Hoy', 'Today')], ['library', L('Ejercicios', 'Exercises')], ['go', L('Dale', 'Go')], ['music', L('Música', 'Music')], ['progress', L('Fuerza', 'Strength')]].map(([v, t]) => (v === 'go' ? btn(icon('go') + t, 'start', '', 'go') : btn(icon(v) + t, 'view', v, view === v ? 'sel' : ''))).join('')}</nav>`;
const tile = (id, sub, a, arg) => `<div class="tile"><button data-a="${a}" data-v="${esc(arg)}"><span class="art">${thumb(id, SILMAP[id] ? 118 : 96)}</span><span class="cap"><b>${exName(id)}</b><small>${sub}</small></span></button>${a === 'chose' && S.custom.some((c) => c.id === id) ? `<button class="x" data-a="delex" data-v="${esc(id)}" aria-label="${L('Eliminar', 'Delete')}">×</button>` : ''}</div>`;
const NEAR = { lats: ['middle back', 'traps'], 'middle back': ['lats', 'traps', 'lower back'], 'lower back': ['middle back', 'glutes'], traps: ['shoulders', 'middle back'], shoulders: ['traps', 'triceps'], biceps: ['forearms'], forearms: ['biceps'], triceps: ['chest', 'shoulders'], chest: ['shoulders', 'triceps'], quadriceps: ['glutes', 'hamstrings'], hamstrings: ['glutes', 'lower back'], glutes: ['hamstrings', 'quadriceps', 'abductors'], abductors: ['glutes', 'adductors'], adductors: ['abductors'], abdominals: ['lower back'] };
function recs(from) {
  const gone = new Set((S.gone || []).map((g) => g.id)), used = new Set(S.live.ex.map((x) => x.id)), m = exo(from).m;
  const rank = (e) => (CORE.some((c) => c.id === e.id) ? 0 : 10) + (howIdx(e.id) !== null && HOW.photo[howIdx(e.id)] ? 0 : 5) - Math.min(sets(e.id).length, 4);
  const pool = all().filter((e) => !gone.has(e.id) && !used.has(e.id) && e.id !== from);
  const same = pool.filter((e) => e.m === m).sort((x, y) => rank(x) - rank(y)).slice(0, 12);
  const near = pool.filter((e) => (NEAR[m] || []).includes(e.m)).sort((x, y) => rank(x) - rank(y)).slice(0, same.length < 6 ? 8 : 4);
  return { m, same, near };
}
function library() {
  if (ui.pick?.mode === 'swap' && !ui.pick.all) {
    const { m, same, near } = recs(ui.pick.from), t = (e) => tile(e.id, muscle(e.m), 'chose', e.id);
    return `<p class="mut">${L('Estás trabajando', 'You are working')} <b>${muscle(m)}</b>. ${L('Estos hacen lo mismo:', 'These do the same job:')}</p><div class="grid">${same.map(t).join('')}</div>${near.length ? `<span class="lab cap-lab">${L('También sirven', 'Also work')}</span><div class="grid">${near.map(t).join('')}</div>` : ''}${btn(L('Buscar en todos los ejercicios', 'Search all exercises'), 'allex')}`;
  }
  const q = ui.q.toLowerCase();
  const mine = new Set(S.custom.map((c) => c.id));
  const gone = new Set((S.gone || []).map((g) => g.id));
  const found = all().filter((e) => !gone.has(e.id)).filter((e) => (!ui.m || e.m === ui.m) && (e.es + ' ' + e.en).toLowerCase().includes(q)).sort((a, b) => mine.has(b.id) - mine.has(a.id));
  return `<div class="grid">${found.slice(0, 40).map((e) => tile(e.id, (mine.has(e.id) ? L('Mío, ', 'Mine, ') : '') + muscle(e.m), 'chose', e.id)).join('')}</div><p class="mut center">${found.length === 1 ? L('1 ejercicio.', '1 exercise.') : found.length + ' ' + L('ejercicios. Escribe para buscar.', 'exercises. Type to search.')}</p>`;
}

function load(target) {
  const lb = S.unit === 'lb', bar = S.bar?.[S.unit] ?? (lb ? 45 : 20), side = [];
  let rest = Math.max(0, (target - bar) / 2);
  (lb ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]).forEach((p) => { while (rest >= p - 1e-9) { side.push(p); rest -= p; } });
  return { side, bar, got: +(bar + side.reduce((x, y) => x + y, 0) * 2).toFixed(2) };
}
function plateDraw(side, got, bar) {
  const lb = S.unit === 'lb', max = lb ? 45 : 25;
  const tone = (p) => ({ 25: '#D7261E', 20: '#1F5FD0', 15: '#F0B41C', 10: '#1F9D55', 45: '#1F5FD0', 35: '#F0B41C' }[p] || '#777A86');
  let x = 70;
  const discs = side.slice(0, 9).map((p) => { const h = 50 + 90 * p / max, r = `<rect x="${x}" y="${80 - h / 2}" width="24" height="${h}" rx="6" fill="${tone(p)}"/><text x="${x + 12}" y="84" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${p}</text>`; x += 28; return r; }).join('');
  return `<svg width="100%" viewBox="0 0 340 160" aria-hidden="true"><rect x="0" y="74" width="340" height="12" rx="6" fill="var(--eq)"/><rect x="52" y="58" width="14" height="44" rx="4" fill="var(--eq)"/>${discs}</svg>
  <p class="center"><b>${L('En cada lado', 'On each side')}: ${side.join(' + ') || L('nada, solo la barra', 'nothing, just the bar')}</b></p><p class="mut center">${L('Total', 'Total')}: ${got} ${S.unit}${got !== +ui.target ? ' · ' + (ui.target < bar ? L('es menos que la barra', 'less than the bar') : L('lo más cercano con esos discos', 'closest with those plates')) : ''}</p>`;
}
function bodyCard() {
  const list = S.body || [], vals = list.slice(-20).map((x) => toShow(x.kg));
  const min = Math.min(...vals), max = Math.max(...vals);
  const line = vals.map((v, i) => `${vals.length === 1 ? 170 : 8 + i * 324 / (vals.length - 1)},${80 - (v - min) / (max - min || 1) * 68}`).join(' ');
  return `<div class="card"><h2>${L('Tu peso corporal', 'Your body weight')}</h2>${vals.length ? `<div class="num center">${vals.at(-1)} ${S.unit}</div><svg class="chart" width="100%" viewBox="0 0 340 90" role="img" aria-label="${L('Peso corporal', 'Body weight')}"><polyline points="${line}" fill="none" stroke="var(--actx)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${vals.length === 1 ? '<circle cx="170" cy="80" r="6" fill="var(--fg)"/>' : ''}</svg>` : `<p class="mut center">${L('Anótalo de vez en cuando y aquí ves cómo cambia.', 'Log it now and then to see the trend.')}</p>`}<div class="row"><input id="body" type="number" inputmode="decimal" min="0" placeholder="${S.unit}" aria-label="${L('Peso de hoy', 'Today’s weight')}">${btn(L('Guardar', 'Save'), 'body', '', 'on')}</div></div>`;
}

// Resumen de los ultimos 7 dias como imagen para historias.
function weekImage() {
  const week = S.history.filter((h) => h.date > Date.now() - 7 * 864e5), all7 = week.flatMap((h) => h.sets.filter((x) => !x.warm));
  const vol = Math.round(toShow(all7.reduce((t, x) => t + (kind(x.id) === 'time' ? 0 : x.kg * x.reps * (perHand(x.id) ? 2 : 1)), 0)));
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
  const g = cv.getContext('2d'), font = (s) => { g.font = `italic 800 ${s}px "Roboto Condensed", sans-serif`; };
  g.fillStyle = '#0E0F13'; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = COLORS[S.color]; g.fillRect(0, 0, 1080, 24);
  g.textAlign = 'center'; font(120); g.fillText('FORJA', 540, 230);
  g.fillStyle = '#A2A4AF'; font(54); g.fillText(L('Mi semana', 'My week'), 540, 310);
  [[week.length, week.length === 1 ? L('entreno', 'workout') : L('entrenos', 'workouts')], [all7.length, L('series', 'sets')], [`${vol} ${S.unit}`, L('movidos', 'moved')], [`${Math.round(week.reduce((t, h) => t + h.secs, 0) / 60)} min`, L('en el gym', 'at the gym')]].forEach(([n, t], i) => {
    const y = 560 + i * 300;
    g.fillStyle = COLORS[S.color]; font(170); g.fillText(String(n), 540, y, 980);
    g.fillStyle = '#F4F4F6'; font(52); g.fillText(t, 540, y + 75);
  });
  return cv.toDataURL('image/png');
}
function widget() {
  if (!Plug.Forja?.widget || !S.days.length) return;
  const d = S.days[S.next % S.days.length];
  const data = { title: L(d.name.split('|')[0], d.name.split('|')[1] || d.name), lines: d.ex.slice(0, 5).map((e) => `${L(exo(e.id).es, exo(e.id).en)}  ${e.sets} x ${e.reps}`).join('\n'), color: COLORS[S.color] };
  const key = JSON.stringify(data);
  if (key !== ui.widget) { ui.widget = key; Plug.Forja.widget(data).catch(() => {}); }
}
const howIdx = (id) => (HOW.core[id] ? HOW.core[id][0] : id.startsWith('db') ? +id.slice(2) : null);
function demo(id) {
  const i = howIdx(id);
  if (i === null || !HOW.photo[i]) return `<div class="card center">${fig(id, SILMAP[id] ? 260 : 170)}</div>`;
  return `<figure class="demo"><img src="fotos/${i}_0.webp" alt="${exName(id)}, ${L('posición inicial', 'start position')}">${HOW.photo[i] > 1 ? `<img class="second" src="fotos/${i}_1.webp" alt="${L('posición final', 'end position')}"><span class="a">${L('Inicio', 'Start')}</span><span class="b">${L('Final', 'End')}</span>` : ''}</figure>`;
}

const VIEWS = {
  edits: () => {
    const rec = ui.rec === 'live' ? S.live : S.history.find((h) => String(h.date) === ui.rec);
    const list = rec?.sets || [];
    return `<div class="top"><button class="round" data-a="view" data-v="${ui.rec === 'live' ? 'work' : 'progress'}" aria-label="${L('Volver', 'Back')}">‹</button><h1 class="small">${L('Corregir series', 'Fix sets')}</h1><span></span></div>
    ${list.map((x, i) => `<div class="card"><div class="row"><b class="grow">${exName(x.id)}</b><button class="x" data-a="delset" data-v="${i}" aria-label="${L('Eliminar', 'Delete')}">×</button></div><div class="row">${fields(i, x, x.id, 'set')}</div><button class="switch${x.warm ? ' yes' : ''}" data-a="setwarm" data-v="${i}" role="switch" aria-checked="${!!x.warm}"><span>${L('Calentamiento', 'Warm-up')}</span><i></i></button></div>`).join('') || `<p class="mut center">${L('No hay series.', 'No sets.')}</p>`}`;
  },
  plates: () => {
    const lb = S.unit === 'lb', { side, got, bar } = load(ui.target);
    return `<div class="top"><button class="round" data-a="view" data-v="${esc(ui.back)}" aria-label="${L('Volver', 'Back')}">‹</button><h1 class="small">${L('Discos', 'Plates')}</h1><span></span></div>
    <label>${L('Peso total que quieres', 'Total weight you want')} (${S.unit})<input class="num" type="number" inputmode="decimal" data-in="target" value="${ui.target}"></label>
    <div class="card"><h2>${L('Peso de la barra', 'Bar weight')}</h2><div class="seg">${(lb ? [45, 35, 15] : [20, 15, 10]).map((b) => btn(`${b} ${S.unit}`, 'bar', b, b === bar ? 'on' : '')).join('')}</div></div>
    <div id="plates">${plateDraw(side, got, bar)}</div>`;
  },
  how: () => {
    const id = ui.how, i = howIdx(id);
    const steps = S.lang === 'es' ? HOW.core[id]?.[1] : (HOW.core[id]?.[1] && HOW.en[i]) || HOW.en[i];
    return `<div class="top"><button class="round" data-a="view" data-v="${esc(ui.back)}" aria-label="${L('Volver', 'Back')}">‹</button><h1 class="small">${exName(id)}</h1><span></span></div>
    ${demo(id)}<p class="center"><span class="tag">${muscle(exo(id).m)}</span></p>
    ${steps?.length ? `<div class="card"><h2>${L('Cómo se hace', 'How to do it')}</h2><ol class="steps">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>` : `<p class="mut center">${L('Mira las dos posiciones de la foto. Los pasos escritos de este ejercicio todavía no están en español.', 'No written steps for this one.')}</p>`}
    <div class="card"><h2>${L('¿Cómo lo mides?', 'How do you track it?')}</h2><div class="seg">${[['w', L('Peso', 'Weight')], ['bw', L('Sin peso', 'Bodyweight')], ['time', L('Tiempo', 'Time')]].map(([v, t]) => btn(t, 'kind', id + '|' + v, kind(id) === v ? 'on' : '')).join('')}</div></div>
    ${sets(id).length ? btn(L('Ver mi progreso', 'See my progress'), 'seeprog', id, 'cta') : ''}`;
  },

  welcome: () => `${mascot(96)}<h1 data-css="font-size:56px">Forja</h1>${talk(L('Yo cuento, tú levantas. Escoge cómo entrenas.', 'I count, you lift. Pick how you train.'))}
    <div class="row">${btn('Español', 'lang', 'es', S.lang === 'es' ? 'on grow' : 'grow')}${btn('English', 'lang', 'en', S.lang === 'en' ? 'on grow' : 'grow')}</div>
    ${Object.entries(PLANS).map(([k, p]) => `<button class="item" data-a="plan" data-v="${k}"><span class="grow"><b class="num" data-css="font-size:24px">${L(...p[0])}</b></span><span class="num">${k === 'own' ? '+' : p[1].length}</span></button>`).join('')}`,

  today: () => {
    const n = S.next % S.days.length, day = S.days[n], live = S.live, resume = live && live.day === n;
    return `<div class="top"><span class="brand">Forja</span>${btn(icon('settings'), 'view', 'settings', 'round')}</div>
    ${gymCard()}
    ${live && !resume ? `<div class="live"><span class="lab">${L('Entreno sin terminar', 'Unfinished workout')}</span><b>${dayName(S.days[live.day]?.name || '')} · ${live.sets.length} ${L('series', 'sets')}</b><div class="row">${btn(L('Continuar', 'Continue'), 'resume', '', 'grow on')}${btn(L('Descartar', 'Discard'), 'discard', '', 'grow')}</div></div>` : ''}
    <div class="hero"><svg class="slash" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M150 -10H210V110H112Z"/></svg><span class="lab">${L('Hoy toca', 'Today')}</span><div class="num name">${dayName(day.name)}</div><div class="cnt">${day.ex.length}<small>${L('ejercicios', 'exercises')}</small></div></div>
    <span class="lab cap-lab">${L('¿Otro día? Tócalo', 'Another day? Tap it')}</span>
    <div class="pick">${S.days.map((x, i) => `<button class="${i === n ? 'on' : ''}" data-a="next" data-v="${i}"><i>${String(i + 1).padStart(2, '0')}</i><span>${dayName(x.name)}</span></button>`).join('')}</div>
    ${btn((resume ? L('Continuar', 'Continue') : L('Empezar', 'Start')) + ' · ' + dayName(day.name), 'begin', '', 'cta')}
    ${dueCard()}${miniPlayer()}
    <div class="grid">${day.ex.map((e) => tile(e.id, `${e.sets} x ${esc(e.reps)} · ${clock(e.rest)}`, 'how', e.id)).join('')}</div>
    <div class="row">${btn(L('Editar rutina', 'Edit routine'), 'edit', '', 'grow')}${btn(L('Mi gym', 'My gym'), 'view', 'gym', 'grow')}</div>${nav()}`;
  },

  pre: () => `<h1>${L('Antes de empezar', 'Before we start')}</h1>${talk(L('¿Hoy te tomaste el preentreno?', 'Did you take pre-workout today?'))}
    ${btn(L('Sí, voy encendido', 'Yes, I’m fired up'), 'preset', '1', 'cta')}${btn(L('No, a pura voluntad', 'No, pure willpower'), 'preset', '')}`,

  gym: () => `<div class="row">${btn(L('Volver', 'Back'), 'view', 'today')}<h1 class="grow">${L('Mi gym', 'My gym')}</h1></div>
    ${talk(L('Párate en tu gym y marca la zona. Si sales antes de 1 minuto, no cuenta.', 'Stand at your gym and set the zone. Leave within 1 minute and it does not count.'))}
    <div class="ring" data-css="--p:100;width:${120 + (S.gym?.radius || 80) / 2}px;height:${120 + (S.gym?.radius || 80) / 2}px"><div data-css="width:calc(100% - 20px);height:calc(100% - 20px)"><span class="num">${S.gym?.radius || 80} m</span></div></div>
    <label>${L('Tamaño de la zona', 'Zone size')}<input type="range" min="50" max="250" step="10" data-in="radius" value="${S.gym?.radius || 80}"></label>
    ${btn(S.gym ? L('Volver a marcar donde estoy', 'Set again where I am') : L('Mi gym es aquí', 'My gym is here'), 'setgym', '', 'cta')}
    ${ui.msg ? `<div class="card">${esc(ui.msg)}</div>` : ''}
    ${S.gym ? `<div class="card mut">${L('Zona guardada', 'Zone saved')}: ${S.gym.lat.toFixed(5)}, ${S.gym.lng.toFixed(5)}</div>${btn(L('Permitir ubicación todo el tiempo', 'Allow location all the time'), 'background')}<p class="mut">${L('Elige “Permitir todo el tiempo” para que funcione con el celular guardado. Android puede tardar un par de minutos en avisar.', 'Choose “Allow all the time” so it works with your phone in your pocket. Android may take a couple of minutes to notice.')}</p>${btn(L('Borrar zona', 'Remove zone'), 'cleargym')}` : ''}${nav()}`,

  music: () => {
    const n = ui.now || {};
    return `<h1>${L('Música', 'Music')}</h1>
    <div class="card" data-css="display:flex;flex-direction:column;gap:16px;padding:20px 18px">${bars()}<div class="center"><div class="song">${esc(n.title || L('Tu música', 'Your music'))}</div><div class="mut">${esc(n.artist || L('Controla la app que esté sonando', 'Controls whatever app is playing'))}</div></div>
    ${player(true)}${blade()}</div>
    ${n.allowed === false ? btn(L('Ver nombre de la canción', 'Show song title'), 'access') : ''}
    <div class="card"><h2>${L('Mis playlists', 'My playlists')}</h2>${(S.music.lists || []).map((p, i) => `<div class="row">${btn(esc(p.name), 'openlist', i, 'grow' + (S.music.link === p.url ? ' on' : ''))}<button class="x" data-a="dellist" data-v="${i}" aria-label="${L('Eliminar', 'Delete')}">×</button></div>`).join('')}
    <p class="mut">${L('En tu app de música abre una playlist, toca Compartir y elige Forja. Queda guardada aquí. La que abras es la del aviso al llegar al gym.', 'In your music app open a playlist, tap Share and choose Forja. It is saved here. The one you open is used when you arrive at the gym.')}</p>
    <div class="apps">${APPS.map(([name, pkg]) => btn(name, 'openapp', pkg)).join('')}</div></div>
    <div class="card"><h2>${L('Sonar al llegar al gym', 'Play when I arrive')}</h2><div class="seg">${btn(L('Sí', 'Yes'), 'auto', '1', S.music.auto ? 'on' : '')}${btn('No', 'auto', '', S.music.auto ? '' : 'on')}</div></div>${nav()}`;
  },

  focus: () => {
    const w = S.live, e = w.ex[w.i], rest = w.phase === 'rest', done = doneSets(w, e.slot), last = sets(e.id).at(-1);
    const nextUp = done < e.sets ? `${L('Serie', 'Set')} ${done + 1}` : (w.ex[w.i + 1] ? exName(w.ex[w.i + 1].id) : L('Terminar', 'Finish'));
    return `<div class="focus" data-a="unfocus"><div class="head"><span class="tag">${L('Serie', 'Set')} ${rest ? done : done + 1}/${e.sets}</span><span class="lab">${L('Ejercicio', 'Exercise')} ${w.i + 1}/${w.ex.length}</span></div>
    <div class="lab center">${rest ? L('Descanso', 'Rest') : L('Serie en curso', 'Set in progress')}</div>
    <div class="num huge" ${rest ? 'data-rest' : `data-since="${w.t}"`}>00:00</div>${rest ? '<div class="meter" data-css="--p:100"></div>' : ''}
    <div class="name">${exName(e.id)}</div>
    <div class="facts"><div><span class="lab">${rest ? L('Sigue', 'Next') : L('Meta', 'Target')}</span><b>${rest ? nextUp : esc(e.reps) + ' reps'}</b></div><div><span class="lab">${L('La vez pasada', 'Last time')}</span><b>${last ? say(last) : L('Primera vez', 'First time')}</b></div></div>
    ${ui.now?.title ? `<div class="song small">${esc(ui.now.title)}</div>` : ''}${player()}${blade()}
    ${rest ? btn(L('Seguir', 'Continue'), 'ready', '', 'cta') : btn(L('Terminé la serie', 'Set done'), 'done', '', 'cta')}<div class="mut center">${L('Toca la pantalla para ver la rutina', 'Tap the screen to see your routine')}</div></div>`;
  },

  work: () => {
    if (ui.focus && (S.live.phase === 'set' || S.live.phase === 'rest')) return VIEWS.focus();
    const w = S.live, e = w.ex[w.i], done = doneSets(w, e.slot);
    const top = `<div class="row">${btn(L('Salir', 'Exit'), 'view', 'today')}<div class="grow mut" data-css="text-align:center">${L('Ejercicio', 'Exercise')} ${w.i + 1} ${L('de', 'of')} ${w.ex.length}</div><span class="tag" data-since="${w.start}">00:00</span></div>`;
    const bars = `<div class="bars">${Array.from({ length: e.sets }, (_, i) => `<i class="${i < done ? 'd' : ''}"></i>`).join('')}</div>`;
    if (w.phase === 'rest') {
      return `${top}${miniPlayer()}<div class="lab center">${L('Descanso', 'Rest')}</div><div class="num huge" data-rest>00:00</div><div class="meter" data-css="--p:100"></div>
      <div class="row">${btn('-15 s', 'adj', -15, 'grow')}${btn('+30 s', 'adj', 30, 'grow')}</div>${talk(pick(w.sets.at(-1)?.fail ? 'fail' : 'rest'))}
      <div class="card mut">${L('Sigue', 'Next')}: ${exName(e.id)}, ${L('serie', 'set')} ${done + 1}</div>${btn(L('Seguir', 'Continue'), 'ready', '', 'cta')}`;
    }
    if (w.phase === 'log') {
      return `<h1>${L('Serie lista', 'Set done')}</h1><p class="mut">${exName(e.id)}. ${L('Duró', 'It took')} ${clock(w.took)}.</p>
      <div class="row"><span class="lab grow">${weightLabel(e.id)}</span><button class="flip" data-a="flip" aria-label="${L('Cambiar entre kg y libras', 'Switch between kg and lb')}"><i class="${S.unit === 'kg' ? 'on' : ''}">KG</i><i class="${S.unit === 'lb' ? 'on' : ''}">LB</i></button></div>
      ${[['kg', `${weightLabel(e.id)} (${S.unit})`, toShow(w.kg)], ['reps', kind(e.id) === 'time' ? L('Segundos', 'Seconds') : L('Repeticiones', 'Reps'), w.reps]].map(([k, t, v]) => `<div class="card row">${btn('-', 'step', k + ':-1')}<label>${t}<input class="num" data-css="text-align:center" type="number" inputmode="decimal" min="0" data-in="${k}" value="${v}"></label>${btn('+', 'step', k + ':1')}</div>`).join('')}
      <button class="switch${w.warm ? ' yes' : ''}" data-a="warm" role="switch" aria-checked="${!!w.warm}"><span>${L('Fue de calentamiento (no cuenta)', 'Warm-up set (does not count)')}</span><i></i></button>
      <b>${L('¿Llegaste al fallo?', 'Did you reach failure?')}</b><div class="row">${btn(L('Me sobraron', 'Had more left'), 'fail', '', w.fail ? 'grow' : 'on grow')}${btn(L('Sí, fallo', 'Yes, failure'), 'fail', '1', w.fail ? 'on grow' : 'grow')}</div>${btn(L('Guardar y descansar', 'Save and rest'), 'logged', '', 'cta')}`;
    }
    const last = sets(e.id).at(-1);
    return `${top}${miniPlayer()}${demo(e.id)}<h1>${exName(e.id)}</h1><div class="mut">${L('Serie', 'Set')} ${done + 1} ${L('de', 'of')} ${e.sets}. ${L('Meta', 'Target')}: ${esc(e.reps)}</div>${bars}
    <div class="card"><div class="mut">${L('La vez pasada', 'Last time')}</div><div class="num">${last ? say(last) : L('Primera vez', 'First time')}</div></div>
    ${!done && suggest(e) !== null && w.up?.[e.slot] === undefined ? `<div class="card center"><span class="tag">${L('Hora de subir', 'Time to go up')}</span><p>${L('La última vez lo completaste sin fallar. Hoy prueba con', 'Last time you hit every rep. Today try')} <b>${toShow(suggest(e))} ${S.unit}</b></p><div class="seg">${btn(L('Usar ese peso', 'Use it'), 'raise', '1', 'on')}${btn(L('Hoy no', 'Not today'), 'raise', '')}</div></div>` : ''}
    ${w.up?.[e.slot] ? `<p class="center"><span class="tag">${L('Hoy', 'Today')}: ${toShow(w.up[e.slot])} ${S.unit}</span></p>` : ''}
    ${kind(e.id) === 'w' && !perHand(e.id) ? btn(L('¿Qué discos pongo?', 'Which plates?'), 'plates', toShow(w.up?.[e.slot] || last?.kg || 20)) : ''}
    ${w.sets.length ? `<button data-a="review">${L('Corregir series de hoy', 'Fix today’s sets')} (${w.sets.length})</button>` : ''}
    ${w.phase === 'set' ? `<div class="num huge" data-since="${w.t}">00:00</div>${btn(L('Terminé la serie', 'Set done'), 'done', '', 'cta')}` : btn(L('Empezar serie', 'Start set'), 'go', '', 'cta')}
    ${btn(L('Ver cómo se hace', 'See how to do it'), 'how', e.id)}<div class="row">${btn(L('Cambiar', 'Swap'), 'swap', '', 'grow')}${btn(L('Más tarde', 'Later'), 'later', '', 'grow')}${btn(L('Saltar', 'Skip'), 'skip', '', 'grow')}</div>`;
  },

  summary: () => `<div class="stamp">${mascot(170)}</div><h1 data-css="text-align:center">${ui.prs.length ? L('Récord nuevo', 'New record') : L('Entreno guardado', 'Workout saved')}</h1>
    <div class="hero"><div class="num huge">${clock(ui.sum.secs)}</div><b>${ui.sum.sets.filter((x) => !x.warm).length} ${L('series', 'sets')}, ${Math.round(toShow(ui.sum.sets.reduce((a, x) => a + (x.warm || kind(x.id) === 'time' ? 0 : x.kg * x.reps * (perHand(x.id) ? 2 : 1)), 0)))} ${S.unit} ${L('movidos', 'moved')}</b></div>
    ${ui.prs.map((id) => `<div class="card"><span class="tag">PR</span> <b>${exName(id)}</b></div>`).join('')}${btn(L('Listo', 'Done'), 'view', 'today', 'cta')}`,

  library: () => `<h1>${ui.pick ? L('Escoge ejercicio', 'Pick an exercise') : L('Ejercicios', 'Exercises')}</h1>${ui.pick ? btn(L('Volver', 'Back'), 'view', ui.pick.back) : ''}
    ${ui.pick?.mode === 'swap' && !ui.pick.all ? '' : `<input type="search" data-in="q" placeholder="${L('Buscar', 'Search')}" value="${esc(ui.q)}"><select data-in="m" aria-label="${L('Músculo', 'Muscle')}"><option value="">${L('Todos los músculos', 'All muscles')}</option>${Object.keys(MUS).map((m) => `<option value="${m}" ${ui.m === m ? 'selected' : ''}>${muscle(m)}</option>`).join('')}</select>
    ${btn(L('Crear ejercicio nuevo', 'Create new exercise'), 'create')}`}<div id="list">${library()}</div>${nav()}`,

  edit: () => {
    const day = S.days[ui.day] || S.days[0];
    const field = (i, k, t, v, num) => `<label>${t}<input data-in="ex:${i}:${k}" data-num="${num}" type="text" inputmode="${num === 'reps' ? 'text' : 'numeric'}" autocomplete="off" value="${esc(v)}"></label>`;
    return `<section class="stack"><div class="row">${btn(L('Volver', 'Back'), 'view', 'today')}<h1 class="grow">${L('Tu rutina', 'Your routine')}</h1></div>
    <div class="wrap">${S.days.map((x, i) => btn(dayName(x.name), 'day', i, i === ui.day ? 'on' : '')).join('')}${S.days.length < 7 ? btn('+', 'addday') : ''}</div>
    <label>${L('Nombre del día', 'Day name')}<input data-in="dayname" value="${dayName(day.name)}"></label>
    ${day.ex.map((e, i) => `<div class="card ex"><div class="row">${thumb(e.id, 56).replace('class="ph"', 'class="ph mini"')}<b class="grow">${exName(e.id)}</b>${btn(L('Subir', 'Up'), 'up', i)}${btn(L('Quitar', 'Remove'), 'del', i)}</div><div class="row">${field(i, 'sets', L('Series', 'Sets'), e.sets, 'int')}${field(i, 'reps', 'Reps', e.reps, 'reps')}${field(i, 'rest', L('Descanso (s)', 'Rest (s)'), e.rest, 'int')}</div></div>`).join('')}
    ${btn(L('Agregar ejercicio', 'Add exercise'), 'add', '', 'cta')}${S.days.length > 1 ? btn(L('Borrar este día', 'Delete this day'), 'delday') : ''}${btn(L('Cambiar de plantilla', 'Change template'), 'view', 'welcome')}</section>`;
  },

  progress: () => {
    const month = Date.now() - 30 * 864e5, recent = S.history.filter((h) => h.date > month);
    const extra = `${btn(L('Compartir mi semana', 'Share my week'), 'share', '', 'cta')}${bodyCard()}<div class="card"><h2>${L('Preentreno, últimos 30 días', 'Pre-workout, last 30 days')}</h2><div class="num center">${recent.filter((h) => h.pre).length} ${L('de', 'of')} ${recent.length}</div><div class="mut center">${L('En total', 'All time')}: ${S.history.filter((h) => h.pre).length}</div></div>
    <div class="card"><h2>${L('Últimos entrenos', 'Recent workouts')}</h2>${S.history.slice(-10).reverse().map((h) => `<div class="hist"><span><b>${new Date(h.date).toLocaleDateString(S.lang, { weekday: 'short', day: 'numeric', month: 'short' })}</b><small>${clock(h.secs)}, ${h.sets.filter((x) => !x.warm).length} ${L('series', 'sets')}${h.pre ? ', ' + L('con preentreno', 'with pre-workout') : ''}</small></span><button data-a="openwork" data-v="${h.date}">${L('Corregir', 'Edit')}</button><button class="x" data-a="delwork" data-v="${h.date}" aria-label="${L('Eliminar', 'Delete')}">×</button></div>`).join('')}</div>`;
    const ids = [...new Set(S.history.flatMap((h) => h.sets.map((x) => x.id)))];
    if (!ids.length) return `<h1>${L('Tu fuerza', 'Your strength')}</h1>${talk(L('Todavía no hay datos. Termina un entreno y aquí se ve cuánto subes.', 'No data yet. Finish a workout and your gains show up here.'))}${bodyCard()}${nav()}`;
    const id = ids.includes(ui.ex) ? ui.ex : ids[0];
    const pts = S.history.map((h) => Math.max(-1, ...h.sets.filter((x) => x.id === id && !x.warm).map(score))).filter((v) => v >= 0);
    if (!pts.length) pts.push(0);
    const min = Math.min(...pts), max = Math.max(...pts), xy = pts.map((v, i) => `${pts.length === 1 ? 170 : 8 + i * 324 / (pts.length - 1)},${140 - (v - min) / (max - min || 1) * 120}`);
    const k = kind(id), show = (v) => (k === 'w' ? toShow(v) : Math.round(v)), unit = k === 'w' ? S.unit : k === 'bw' ? 'reps' : 's';
    const gain = +(show(pts.at(-1)) - show(pts[0])).toFixed(1);
    return `<h1>${L('Tu fuerza', 'Your strength')}</h1><select data-in="chart" aria-label="${L('Ejercicio', 'Exercise')}">${ids.map((i) => `<option value="${esc(i)}" ${i === id ? 'selected' : ''}>${exName(i)}</option>`).join('')}</select>
    <div class="card"><div class="gain">${gain >= 0 ? '+' : ''}${gain} ${unit}</div><div class="mut center">${k === 'w' ? L('Lo máximo que podrías levantar hoy', 'The most you could lift today') : k === 'bw' ? L('Tu mejor serie', 'Your best set') : L('Tu mayor tiempo', 'Your longest hold')}: ${show(pts.at(-1))} ${unit}</div><svg class="chart" width="100%" viewBox="0 0 340 160" role="img" aria-label="${L('Progreso', 'Progress')}"><polyline points="${xy.join(' ')}" fill="none" stroke="var(--actx)" stroke-width="5" stroke-linejoin="round"/>${xy.map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="6" fill="var(--fg)"/>`).join('')}</svg></div>${extra}${nav()}`;
  },

  settings: () => {
    const pair = (title, a, opts, cur) => `<div class="card"><h2>${title}</h2><div class="seg">${opts.map(([v, t]) => btn(t, a, v, cur === v ? 'on' : '')).join('')}</div></div>`;
    return `<div class="top">${btn('‹', 'view', 'today', 'round')}<h1 class="center">${L('Ajustes', 'Settings')}</h1><span></span></div>${pair(L('Apariencia', 'Appearance'), 'theme', [['oscuro', L('Oscuro', 'Dark')], ['claro', L('Claro', 'Light')]], S.theme)}
    <div class="card"><b>${L('Tu color', 'Your color')}</b><div class="row">${COLORS.map((c, i) => `<button class="grow swatch" data-a="color" data-v="${i}" aria-label="Color ${i + 1}" data-css="background:${c};outline:${S.color === i ? '4px solid var(--fg)' : 'none'}"></button>`).join('')}</div></div>
    ${pair(L('Idioma', 'Language'), 'lang', [['es', 'Español'], ['en', 'English']], S.lang)}${pair(L('Unidad', 'Unit'), 'unit', [['kg', 'kg'], ['lb', 'lb']], S.unit)}
    <label>${L('¿Cuándo se vence tu mensualidad?', 'When does your membership expire?')}<input type="date" data-in="due" value="${esc(S.due)}"></label><p class="mut">${L('Te aviso 3 días antes y el mismo día.', 'You get a reminder 3 days before and on the day.')}</p>
    <div class="card"><h2>${L('Tu forma de entrenar', 'How you train')}</h2>${[['notif', L('Avisos con botones fuera de la app', 'Alerts with buttons outside the app')], ['focus', L('Pantalla en negro durante la serie', 'Dark screen during sets')], ['pre', L('Preguntar por el preentreno', 'Ask about pre-workout')], ['vib', L('Vibrar al terminar el descanso', 'Vibrate when rest ends')], ['head', L('Audífonos: “siguiente” avanza la serie', 'Earbuds: “next” advances the set')], ['auto', L('Cerrar la rutina si me voy del gym', 'End workout if I leave the gym')]].map(([k, t]) => `<button class="switch${S.opt[k] ? ' yes' : ''}" data-a="opt" data-v="${k}" role="switch" aria-checked="${S.opt[k]}"><span>${t}</span><i></i></button>`).join('')}${S.opt.head ? `<p class="mut">${L('Con los audífonos: dos toques (siguiente) empiezan o terminan la serie y saltan el descanso. Un toque sigue siendo play o pausa y tres toques, la canción anterior. Vibra al hacerlo. Necesita el permiso de “Ver nombre de la canción” en la pestaña Música.', 'With earbuds: double tap (next) starts or ends the set and skips rest. One tap stays play/pause and triple tap is previous track. It vibrates. Needs the song-title permission in the Music tab.')}</p>` : ''}</div>
    <div class="card"><b>${L('Copia de seguridad', 'Backup')}</b><p class="mut">${L('Copia tus datos y guárdalos en tus notas. Restaurar te pide pegarlos.', 'Copy your data and keep it in your notes. Restore asks you to paste it.')}</p><div class="row">${btn(L('Copiar', 'Copy'), 'copy', '', 'grow')}${btn(L('Restaurar', 'Restore'), 'restore', '', 'grow')}</div></div>${nav()}`;
  },
};

// La politica de seguridad no permite estilos en el HTML: se aplican desde el codigo.
const applyCss = (root) => root.querySelectorAll('[data-css]').forEach((el) => { el.style.cssText = el.dataset.css; });
function render() {
  document.documentElement.dataset.t = S.theme;
  document.documentElement.lang = S.lang;
  document.documentElement.style.setProperty('--ac', COLORS[S.color]);
  document.documentElement.style.setProperty('--onac', ONAC[S.color] || '#0B0B0B');
  document.documentElement.style.setProperty('--actx', S.theme === 'claro' ? DEEP[S.color] : COLORS[S.color]);
  const key = view + (view === 'work' ? S.live.phase + S.live.i + !!ui.focus : '');
  keepAwake(view === 'work');
  const fresh = key !== shown;
  const y = window.scrollY;
  $.className = fresh ? 'in' : '';
  $.innerHTML = VIEWS[view]();
  applyCss($);
  widget();
  window.scrollTo(0, fresh ? 0 : y);
  shown = key;
  tick();
}

function notify(at) {
  if (Plug.Forja?.session) return; // en el celular la maneja la notificacion de sesion
  const N = Plug.LocalNotifications;
  if (!N) return;
  N.cancel({ notifications: [{ id: 1 }] }).catch(() => {});
  if (at) N.schedule({ notifications: [{ id: 1, title: 'Forja', body: L('Se acabó el descanso. A la barra.', 'Rest is over. Get to the bar.'), schedule: { at: new Date(at), allowWhileIdle: true } }] }).catch(() => {});
}

// Series que faltan, para que la notificacion avance sola con la app cerrada.
function queue() {
  const w = S.live, out = [];
  w.ex.slice(w.i).forEach((e) => {
    const done = doneSets(w, e.slot), k = kind(e.id);
    const last = w.sets.filter((x) => x.id === e.id).at(-1) || sets(e.id).at(-1);
    const prev = !done && w.up?.[e.slot] ? { ...last, kg: w.up[e.slot], reps: last?.reps } : last;
    for (let n = done; n < e.sets; n++) out.push({ slot: e.slot, id: e.id, name: L(exo(e.id).es, exo(e.id).en), n: n + 1, of: +e.sets, rest: +e.rest || 0, weight: toShow(prev?.kg ?? (k === 'w' ? 20 : 0)), reps: prev?.reps ?? (Number.parseInt(e.reps, 10) || 10), kind: k, label: say({ id: e.id, kg: prev?.kg ?? (k === 'w' ? 20 : 0), reps: prev?.reps ?? (Number.parseInt(e.reps, 10) || 10) }) });
  });
  return out;
}
let pulling = true;
function pushSession() {
  const F = Plug.Forja, w = S.live;
  if (!F?.session || pulling) return;
  if (!w || !S.opt.notif) { F.endSession().catch(() => {}); return; }
  F.session({ queue: queue(), phase: w.phase, start: w.t || 0, end: w.end || 0, unit: S.unit, vibrate: S.opt.vib, headset: S.opt.head && S.opt.notif,
    text: { rest: L('Descansando', 'Resting'), over: L('Se acabó el descanso', 'Rest is over'), set: L('Haciendo la serie', 'Set in progress'), ready: L('Lista para empezar', 'Ready to start'), of: L('de', 'of'), serie: L('Serie', 'Set'), go: L('Empezar serie', 'Start set'), done: L('Terminé', 'Done'), note: L('Anotar', 'Log'), hint: L('60x8, o solo el número', '60x8, or just the number'), more: '+30 s', finished: L('Rutina terminada. Abre Forja para guardarla.', 'Workout done. Open Forja to save it.') } }).catch(() => {});
}

// Aplica lo que se hizo desde los botones de la notificacion.
function applyEvent(ev) {
  const w = S.live;
  if (!w) return;
  if (ev.type === 'go') { w.phase = 'set'; w.t = ev.at; }
  if (ev.type === 'more') { w.end = ev.end; w.buzzed = false; w.total = Math.max(w.total || 30, (ev.end - Date.now()) / 1000); }
  if (ev.type === 'close') { if (S.opt.auto && ev.at > w.start) { finish(ev.at); ui.closed = true; } return; }
  if (ev.type !== 'log') return;
  const i = w.ex.findIndex((e) => e.slot === ev.slot);
  if (i < 0) return;
  const e = w.ex[i];
  w.sets.push({ slot: e.slot, id: e.id, kg: toKg(ev.weight), reps: ev.reps, fail: false });
  w.i = doneSets(w, e.slot) >= e.sets ? i + 1 : i;
  Object.assign(w, { phase: 'rest', total: e.rest || 1, end: ev.at + e.rest * 1000, buzzed: ev.at + e.rest * 1000 < Date.now() });
  if (w.i >= w.ex.length) finish();
}
function pull() {
  const F = Plug.Forja;
  if (!F?.takeEvents) { pulling = false; return; }
  pulling = true;
  F.takeEvents().then(({ events }) => {
    pulling = false;
    if (!events?.length) return;
    events.forEach(applyEvent);
    ui.focus = false; save(); render();
  }).catch(() => { pulling = false; });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
setInterval(() => { if (!document.hidden) pull(); }, 1500);

function tick() {
  const now = Date.now(), w = S.live;
  $.querySelectorAll('[data-since]').forEach((el) => { el.textContent = clock((now - el.dataset.since) / 1000); });
  const r = $.querySelector('[data-rest]');
  if (!r || !w) return;
  const left = (w.end - now) / 1000;
  r.textContent = clock(Math.ceil(left));
  $.querySelector('.meter')?.style.setProperty('--p', Math.max(0, Math.min(100, left / w.total * 100)));
  if (left <= 0 && !w.buzzed) { ui.focus = false; w.buzzed = true; save(); if (S.opt.vib) navigator.vibrate?.([400, 150, 400, 150, 600]); setTimeout(render); }
}

function finish(end) {
  const w = S.live;
  if (ui.since) S.stopped = ui.since;
  if (w.sets.length) {
    const rec = { pre: !!w.pre, date: w.start, secs: ((end || Date.now()) - w.start) / 1000, sets: w.sets };
    ui.prs = [...new Set(w.sets.filter((x) => !x.warm).map((x) => x.id))].filter((id) => sets(id).length && Math.max(...w.sets.filter((x) => x.id === id && !x.warm).map(score)) > Math.max(...sets(id).map(score)));
    ui.sum = rec; S.history.push(rec); S.next = (w.day + 1) % S.days.length; view = 'summary';
  } else view = 'today';
  S.live = null; notify(0); Plug.Forja?.endSession?.().catch(() => {});
}

function advance() {
  const w = S.live;
  w.i += 1; w.phase = 'ready';
  if (w.i >= w.ex.length) finish();
}

const day = () => S.days[ui.day] || S.days[0];
const ACTIONS = {
  view: (v) => { ui.pick = null; view = v; },
  lang: (v) => { S.lang = v; }, theme: (v) => { S.theme = v; }, unit: (v) => { S.unit = v; }, color: (v) => { S.color = +v; },
  plan: (k) => {
    if (S.days.length && !window.confirm(L('Esto reemplaza tu rutina. Tu historial se queda. ¿Seguir?', 'This replaces your routine. History stays. Continue?'))) return;
    S.plan = k; S.days = structuredClone(PLANS[k][1]); S.next = 0; S.live = null; ui.day = 0; view = 'today';
    Plug.LocalNotifications?.requestPermissions().catch(() => {});
  },
  next: (i) => { S.next = +i; },
  flip: () => { S.unit = S.unit === 'kg' ? 'lb' : 'kg'; },
  begin: () => {
    const i = S.next % S.days.length;
    if (S.live && S.live.day !== i) {
      if (!window.confirm(L('Tienes un entreno sin terminar de otro día. ¿Descartarlo y empezar este?', 'You have an unfinished workout from another day. Discard it and start this one?'))) return;
      S.live = null;
    }
    ACTIONS.start();
  },
  resume: () => { ACTIONS.start(); },
  discard: () => { if (window.confirm(L('¿Descartar ese entreno? Las series de hoy se pierden.', 'Discard it? Today’s sets are lost.'))) S.live = null; },
  allex: () => { ui.pick.all = true; ui.m = ''; ui.q = ''; },
  start: () => {
    if (!S.plan) return;
    if (!S.live) {
      const i = S.next % S.days.length;
      if (!S.days[i].ex.length) { view = 'edit'; ui.day = i; return; }
      S.live = { day: i, i: 0, phase: 'ready', start: ui.since && S.stopped !== ui.since ? ui.since : Date.now(), sets: [], ex: S.days[i].ex.map((e, slot) => ({ ...e, slot })) };
    }
    view = S.live.pre === undefined && S.opt.pre ? 'pre' : 'work';
    Plug.LocalNotifications?.requestPermissions().catch(() => {});
  },
  preset: (v) => { S.live.pre = !!v; view = 'work'; },
  setgym: () => {
    if (!Plug.Forja) { ui.msg = L('Solo funciona en el celular.', 'Only works on the phone.'); return; }
    ui.msg = L('Buscando señal...', 'Getting a fix...');
    Plug.Forja.getLocation().then((p) => { S.gym = { lat: p.lat, lng: p.lng, radius: S.gym?.radius || 80 }; save(); return syncGym(); })
      .then(() => { ui.msg = L('Listo, zona guardada.', 'Done, zone saved.'); Plug.LocalNotifications?.requestPermissions().catch(() => {}); })
      .catch(() => { ui.msg = L('No se pudo. Activa la ubicación precisa y vuelve a intentar.', 'Failed. Turn on precise location and try again.'); })
      .finally(render);
  },
  background: () => { Plug.Forja?.askBackground().catch(() => {}); },
  cleargym: () => { S.gym = null; ui.since = 0; ui.msg = ''; Plug.Forja?.clearGym().catch(() => {}); },
  media: (a) => { Plug.Forja?.media({ action: a }).then(() => setTimeout(poll, 600)).catch(() => {}); },
  access: () => { Plug.Forja?.openNotificationAccess().catch(() => {}); },
  auto: (v) => { S.music.auto = !!v; syncGym().catch(() => {}); },
  openlist: (i) => { const p = S.music.lists[i]; S.music.link = p.url; syncGym().catch(() => {}); Plug.Forja?.openLink({ url: p.url }).catch(() => {}); },
  dellist: (i) => { const [p] = S.music.lists.splice(+i, 1); if (p.url === S.music.link) { S.music.link = ''; syncGym().catch(() => {}); } },
  openapp: (pkg) => { Plug.Forja?.openApp({ pkg }).catch(() => window.alert(L('No tienes esa app instalada.', 'That app is not installed.'))); },
  delex: (id) => {
    if (!window.confirm(L('¿Eliminar este ejercicio? Sale de tus rutinas; el historial se queda.', 'Delete this exercise? It leaves your routines; history stays.'))) return;
    (S.gone ||= []).push(...S.custom.filter((c) => c.id === id));
    S.custom = S.custom.filter((c) => c.id !== id);
    S.days.forEach((x) => { x.ex = x.ex.filter((e) => e.id !== id); });
    if (S.live) S.live = null;
  },
  delwork: (date) => { if (window.confirm(L('¿Borrar este entreno?', 'Delete this workout?'))) S.history = S.history.filter((h) => String(h.date) !== date); },
  how: (id) => { ui.how = id; ui.back = view; view = 'how'; },
  seeprog: (id) => { ui.ex = id; view = 'progress'; },
  stopgym: () => { S.stopped = ui.since; },
  opt: (k) => { S.opt[k] = !S.opt[k]; if (k === 'notif' || k === 'head') pushSession(); if (k === 'auto') syncGym().catch(() => {}); },
  raise: (v) => { const w = S.live, e = w.ex[w.i]; (w.up ||= {})[e.slot] = v ? suggest(e) : 0; },
  plates: (v) => { ui.target = +v; ui.back = view; view = 'plates'; },
  bar: (v) => { (S.bar ||= {})[S.unit] = +v; },
  body: () => {
    const v = Number(document.getElementById('body').value);
    if (!(v > 0 && v < 700)) return;
    const today = new Date().toDateString();
    S.body = (S.body || []).filter((x) => new Date(x.date).toDateString() !== today).concat({ date: Date.now(), kg: toKg(v) });
  },
  share: () => {
    const url = weekImage();
    if (Plug.Forja?.shareImage) { Plug.Forja.shareImage({ data: url.split(',')[1] }).catch(() => window.alert(L('No se pudo compartir.', 'Could not share.'))); return; }
    const link = document.createElement('a'); link.href = url; link.download = 'forja.png'; link.click();
  },
  warm: () => { S.live.warm = !S.live.warm; },
  review: () => { ui.rec = 'live'; view = 'edits'; },
  openwork: (date) => { ui.rec = date; view = 'edits'; },
  delset: (i) => { const rec = ui.rec === 'live' ? S.live : S.history.find((h) => String(h.date) === ui.rec); if (rec && window.confirm(L('¿Borrar esta serie?', 'Delete this set?'))) rec.sets.splice(+i, 1); },
  setwarm: (i) => { const x = (ui.rec === 'live' ? S.live : S.history.find((h) => String(h.date) === ui.rec)).sets[i]; x.warm = !x.warm; },
  kind: (v) => { const [id, k] = v.split('|'); (S.kinds ||= {})[id] = k; },
  unfocus: () => { ui.focus = false; },
  openlink: () => { if (S.music.link.startsWith('https://')) Plug.Forja?.openLink({ url: S.music.link }).catch(() => {}); else window.alert(L('Pega un enlace que empiece por https://', 'Paste a link starting with https://')); },
  go: () => { S.live.phase = 'set'; S.live.t = Date.now(); ui.focus = S.opt.focus; },
  done: () => {
    ui.focus = false;
    const w = S.live, id = w.ex[w.i].id, prev = w.sets.filter((s) => s.id === id).at(-1) || sets(id).at(-1);
    const took = (Date.now() - w.t) / 1000, k = kind(id);
    const up = !w.sets.some((x) => x.id === id && !x.warm) && w.up?.[w.ex[w.i].slot];
    Object.assign(w, { phase: 'log', took, kg: up || (prev?.kg ?? (k === 'w' ? 20 : 0)), reps: k === 'time' ? Math.round(took) : prev?.reps ?? (Number.parseInt(w.ex[w.i].reps, 10) || 10), fail: false, warm: false });
  },
  step: (a) => { const [k, dir] = a.split(':'); const w = S.live; if (k === 'kg') w.kg = Math.max(0, toKg(toShow(w.kg) + dir * (S.unit === 'kg' ? 2.5 : 5))); else w.reps = Math.max(0, w.reps + dir * (kind(w.ex[w.i].id) === 'time' ? 5 : 1)); },
  fail: (v) => { S.live.fail = !!v; },
  logged: () => {
    const w = S.live, e = w.ex[w.i];
    w.sets.push({ slot: e.slot, id: e.id, kg: w.kg, reps: w.reps, fail: w.fail, warm: !!w.warm });
    const complete = doneSets(w, e.slot) >= e.sets;
    if (complete) w.i += 1;
    if (w.i >= w.ex.length) { finish(); return; }
    Object.assign(w, { phase: 'rest', total: e.rest || 1, end: Date.now() + e.rest * 1000, buzzed: false });
    notify(e.rest ? w.end : 0); ui.focus = !!e.rest && S.opt.focus;
  },
  adj: (s) => { const w = S.live; w.end = Math.max(Date.now(), w.end) + s * 1000; w.total = Math.max(w.total, (w.end - Date.now()) / 1000); w.buzzed = false; notify(w.end > Date.now() ? w.end : 0); },
  ready: () => { S.live.phase = 'ready'; notify(0); },
  later: () => { const w = S.live; w.ex.push(...w.ex.splice(w.i, 1)); w.phase = 'ready'; },
  skip: () => advance(),
  swap: () => { ui.pick = { mode: 'swap', back: 'work', from: S.live.ex[S.live.i].id }; ui.m = ''; ui.q = ''; view = 'library'; },
  add: () => { ui.pick = { mode: 'add', back: 'edit' }; ui.m = ''; ui.q = ''; view = 'library'; },
  chose: (id) => {
    if (!ui.pick) { ACTIONS.how(id); return; }
    if (ui.pick.mode === 'swap') { const e = S.live.ex[S.live.i]; e.id = id; S.live.phase = 'ready'; } else day().ex.push({ id, sets: 3, reps: '10', rest: 90 });
    view = ui.pick.back; ui.pick = null;
  },
  create: () => {
    const name = ui.q.trim() || window.prompt(L('¿Cómo se llama el ejercicio?', 'What is the exercise called?'))?.trim();
    if (!name) return;
    const e = { id: 'c' + Date.now(), es: name, en: name, m: ui.m || 'other' };
    S.custom.push(e); ACTIONS.chose(e.id);
  },
  edit: () => { ui.day = S.next % S.days.length; view = 'edit'; },
  day: (i) => { ui.day = +i; },
  addday: () => { const n = S.days.length + 1; S.days.push({ name: `Día ${n}|Day ${n}`, ex: [] }); ui.day = n - 1; },
  delday: () => { if (window.confirm(L('¿Borrar este día?', 'Delete this day?'))) { S.days.splice(ui.day, 1); ui.day = 0; S.next = 0; S.live = null; } },
  del: (i) => { day().ex.splice(+i, 1); },
  up: (i) => { const x = day().ex; if (+i > 0) x.splice(i - 1, 0, ...x.splice(+i, 1)); },
  copy: () => { navigator.clipboard?.writeText(JSON.stringify({ ...S, live: null })).then(() => window.alert(L('Copiado.', 'Copied.'))).catch(() => {}); },
  restore: () => {
    try {
      const text = window.prompt(L('Pega aquí tu copia', 'Paste your backup here'));
      if (!text) return;
      const v = JSON.parse(text);
      if (!Array.isArray(v.days) || !Array.isArray(v.history) || !v.days.length) throw new Error('formato');
      Object.assign(S, v, { live: null, color: COLORS[v.color] ? v.color : 0 });
    } catch { window.alert(L('Ese texto no es una copia válida.', 'That text is not a valid backup.')); }
  },
};

$.addEventListener('click', (ev) => {
  if (ev.target.closest('.blade')) return;
  const b = ev.target.closest('[data-a]');
  if (!b) return;
  ACTIONS[b.dataset.a](b.dataset.v);
  save(); render(); pushSession();
});
const CLEAN = { int: /\D/g, reps: /[^0-9-]/g, dec: /[^0-9.,]/g };
$.addEventListener('input', (ev) => {
  const kind = ev.target.dataset.num;
  if (kind && CLEAN[kind]) { const c = ev.target.value.replace(CLEAN[kind], ''); if (c !== ev.target.value) ev.target.value = c; }
  const k = ev.target.dataset.in, v = ev.target.value;
  if (!k) return;
  if (k === 'q' || k === 'm') { ui[k] = v; const list = document.getElementById('list'); list.innerHTML = library(); applyCss(list); return; }
  if (k === 'chart') { ui.ex = v; render(); return; }
  if (k === 'radius') { if (S.gym) S.gym.radius = +v; else S.gym = null; save(); return; }
  if (k === 'link') { S.music.link = v.trim(); save(); return; }
  if (k === 'due') { S.due = v; save(); remind(); return; }
  if (k.startsWith('set:')) {
    const [, i, f] = k.split(':'), x = (ui.rec === 'live' ? S.live : S.history.find((h) => String(h.date) === ui.rec)).sets[i];
    if (f === 'kg') x.kg = Math.max(0, toKg(+v || 0)); else x.reps = Math.max(0, Math.round(+v || 0));
    save(); return;
  }
  if (k === 'target') {
    ui.target = +v || 0;
    const { side, got, bar } = load(ui.target);
    document.getElementById('plates').innerHTML = plateDraw(side, got, bar);
    return;
  }
  if (k === 'kg') S.live.kg = Math.max(0, toKg(+v || 0));
  else if (k === 'reps') S.live.reps = Math.max(0, Math.round(+v || 0));
  else if (k === 'dayname') day().name = v.replace('|', '');
  else { const [, i, f] = k.split(':'); day().ex[i][f] = f === 'reps' ? v : Math.min(f === 'sets' ? 20 : 900, Math.max(f === 'sets' ? 1 : 0, Math.round(+v || 0))); }
  save();
});
// Al soltar el control o salir del campo se actualiza la zona nativa.
$.addEventListener('change', (ev) => {
  const k = ev.target.dataset.in;
  if (k === 'radius' || k === 'link') { syncGym().catch(() => {}); if (k === 'radius') render(); }
});

function syncGym() {
  if (!Plug.Forja || !S.gym) return Promise.resolve();
  return Plug.Forja.setGym({ ...S.gym, autoclose: S.opt.auto, autoplay: S.music.auto, link: S.music.link, title: L('Llegaste al gym', 'You are at the gym'), body: S.music.link ? L('El tiempo corre. Toca para tu playlist.', 'Timer running. Tap for your playlist.') : L('El tiempo ya está corriendo.', 'The timer is running.') });
}

function dueDays() {
  return S.due ? Math.ceil((new Date(S.due + 'T23:59:59') - Date.now()) / 864e5) - 1 : null;
}
function dueCard() {
  const n = dueDays();
  if (n === null || n > 3) return '';
  return `<div class="card"><span class="tag">${L('Mensualidad', 'Membership')}</span> <b>${n < 0 ? L('Ya se venció.', 'It has expired.') : n === 0 ? L('Vence hoy.', 'Expires today.') : L(`Vence en ${n} días.`, `Expires in ${n} days.`)}</b></div>`;
}
function remind() {
  const N = Plug.LocalNotifications;
  if (!N) return;
  N.cancel({ notifications: [{ id: 2 }, { id: 3 }] }).catch(() => {});
  if (!S.due) return;
  const list = [[2, 3, L('Tu mensualidad vence en 3 días.', 'Your membership expires in 3 days.')], [3, 0, L('Hoy vence tu mensualidad.', 'Your membership expires today.')]]
    .map(([id, before, body]) => { const at = new Date(S.due + 'T09:00:00'); at.setDate(at.getDate() - before); return { id, title: 'Forja', body, schedule: { at, allowWhileIdle: true } }; })
    .filter((x) => x.schedule.at > new Date());
  if (list.length) N.requestPermissions().then(() => N.schedule({ notifications: list })).catch(() => {});
}
function gymCard() {
  if (!S.gym) return `<div class="card mut">${L('Marca tu gym y el tiempo arranca solo.', 'Set your gym and the timer starts by itself.')}</div>`;
  if (!ui.since) return '';
  if (S.stopped === ui.since) return '';
  return `<div class="hero col"><b>${ui.confirmed ? L('Estás en tu gym', 'You are at your gym') : L('Confirmando que no vas de paso...', 'Checking you are not just passing by...')}</b><div class="num huge" data-since="${ui.since}">00:00</div>${btn(L('Detener tiempo', 'Stop timer'), 'stopgym', '', 'stop')}</div>`;
}
function poll() {
  const F = Plug.Forja;
  if (!F || document.hidden) return;
  F.status().then((st) => {
    if (st.since === (ui.since || 0) && st.confirmed === !!ui.confirmed) return;
    ui.since = st.since; ui.confirmed = st.confirmed;
    if (view === 'today') render();
  }).catch(() => {});
  F.takeShared?.().then(({ text }) => {
    const url = text?.match(/https:\/\/\S+/)?.[0];
    if (!url) return;
    const app = APPS.find((a) => url.includes(a[2]))?.[0] || 'Playlist';
    const name = text.replace(url, '').trim().slice(0, 50) || `${app} ${(S.music.lists || []).length + 1}`;
    S.music.lists = (S.music.lists || []).filter((p) => p.url !== url).concat({ name, url });
    S.music.link = url; save(); syncGym().catch(() => {});
    if (S.plan && !S.live) view = 'music';
    render();
  }).catch(() => {});
  if (!turning) F.getVolume?.().then(({ level }) => { if (level !== ui.vol) { ui.vol = level; paintKnob(); } }).catch(() => {});
  if (['today', 'music', 'work'].includes(view)) {
    F.nowPlaying().then((n) => {
      if (JSON.stringify(n) === JSON.stringify(ui.now)) return;
      ui.now = n;
      if (!turning && document.activeElement?.tagName !== 'INPUT') render();
    }).catch(() => {});
  }
}
const APPS = [['Spotify', 'com.spotify.music', 'spotify'], ['YouTube Music', 'com.google.android.apps.youtube.music', 'youtu'], ['Apple Music', 'com.apple.android.music', 'apple'], ['Tidal', 'com.aspiro.tidal', 'tidal']];

// Arrastrar la hoja cambia el volumen del celular.
let turning = null;
const level = (ev, el) => { const b = el.querySelector('.steel').getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - b.left) / b.width)); };
function paintKnob() {
  $.querySelectorAll('.blade').forEach((k) => { const v = Math.round((ui.vol ?? .5) * 100); k.style.setProperty('--v', v); k.setAttribute('aria-valuenow', v); });
}
function setVolume(v) { ui.vol = Math.max(0, Math.min(1, v)); paintKnob(); Plug.Forja?.setVolume({ level: ui.vol }).catch(() => {}); }
$.addEventListener('pointerdown', (ev) => {
  const k = ev.target.closest('.blade');
  if (!k) return;
  turning = k;
  k.setPointerCapture(ev.pointerId);
  setVolume(level(ev, k));
});
$.addEventListener('pointermove', (ev) => { if (turning) setVolume(level(ev, turning)); });
['pointerup', 'pointercancel'].forEach((n) => $.addEventListener(n, () => { turning = null; }));
$.addEventListener('keydown', (ev) => {
  if (ev.target.closest('.blade') && ev.key.startsWith('Arrow')) setVolume((ui.vol ?? .5) + (/Up|Right/.test(ev.key) ? .07 : -.07));
});
let lock = null;
function keepAwake(on) {
  if (on && !lock) navigator.wakeLock?.request('screen').then((l) => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {});
  if (!on) lock?.release().catch(() => {});
}
setInterval(poll, 2000);

Plug.App?.addListener('backButton', () => {
  if (view === 'today' || view === 'welcome') Plug.App.exitApp();
  else { view = ui.pick ? ui.pick.back : 'today'; ui.pick = null; render(); }
});
setInterval(tick, 500);
pull();
render();
