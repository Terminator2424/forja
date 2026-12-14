'use strict';
const $ = document.getElementById('app');
const Plug = window.Capacitor?.Plugins || {};
const COLORS = ['#FF5A2C', '#C8F135', '#3D8BFF', '#B57BFF', '#FF4D94'];
const DEEP = ['#B83208', '#4F6500', '#1457C4', '#6B2BC4', '#B90F58'];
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
  hi: [['Hágale, que hoy se suma peso.', 'Let’s go. Today we add weight.'], ['El banco no se ocupa solo. Bueno, a veces sí.', 'The bench won’t wait forever.'], ['Calienta primero, héroe.', 'Warm up first, hero.']],
  rest: [['Toma agua y suelta los hombros.', 'Sip some water, drop your shoulders.'], ['Sin scroll infinito, que se enfría.', 'No endless scrolling, stay warm.'], ['Respira. La siguiente sale mejor.', 'Breathe. The next one is better.']],
  fail: [['Hasta el fallo. Qué carácter.', 'All the way to failure. Respect.']],
};

const store = { get() { try { return JSON.parse(localStorage.getItem('forja')); } catch { return null; } }, set(v) { try { localStorage.setItem('forja', JSON.stringify(v)); } catch { /* sin espacio */ } } };
const S = Object.assign({ lang: 'es', theme: 'oscuro', color: 0, unit: 'kg', plan: null, days: [], next: 0, custom: [], history: [], live: null, gym: null, music: { auto: false, link: '' }, due: '' }, store.get());
let view = S.plan ? (S.live ? 'work' : 'today') : 'welcome', ui = { q: '', m: '', pick: null, day: 0, ex: null }, shown = '';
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
const sets = (id) => S.history.flatMap((h) => h.sets.filter((s) => s.id === id));

function fig(id, w) {
  const key = SILMAP[id], label = `role="img" aria-label="${exName(id)}"`;
  if (!key) return `<svg class="fig" width="${w * .8}" height="${w}" viewBox="45 6 90 152" ${label}>${MAP[exo(id).m] || MAP.other}</svg>`;
  return `<svg class="fig" width="${w}" height="${w * 150 / 170}" viewBox="6 4 170 150" ${label}>${SIL[key]}</svg>`;
}
const mascot = (s = 64) => `<svg class="mascot" width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true">
<path d="M31 42C24 8 76 8 69 42" fill="none" stroke="var(--fg)" stroke-width="10" stroke-linecap="round"/>
<path d="M17 66Q3 62 8 47M83 66Q97 62 92 47" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round"/><circle cx="8" cy="45" r="6" fill="var(--ac)"/><circle cx="92" cy="45" r="6" fill="var(--ac)"/>
<path d="M50 30C76 30 87 48 87 64C87 80 77 92 68 93H32C23 92 13 80 13 64C13 48 24 30 50 30Z" fill="var(--ac)"/>
<path d="M22 55C25 43 34 37 45 36" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
<path d="M17 50Q50 40 83 50L85 58Q50 48 15 58Z" fill="#fff"/>
<g class="eyes"><ellipse cx="37" cy="68" rx="7.5" ry="8.5" fill="#fff"/><ellipse cx="63" cy="68" rx="7.5" ry="8.5" fill="#fff"/><circle cx="38.5" cy="69" r="4.5" fill="#101114"/><circle cx="61.5" cy="69" r="4.5" fill="#101114"/><circle cx="40" cy="67" r="1.6" fill="#fff"/><circle cx="63" cy="67" r="1.6" fill="#fff"/></g>
<path d="M41 80Q50 91 59 80Z" fill="#101114"/><circle cx="26" cy="79" r="4" fill="#fff" opacity=".35"/><circle cx="74" cy="79" r="4" fill="#fff" opacity=".35"/></svg>`;
const talk = (t) => `<div class="talk">${mascot()}<p>${t}</p></div>`;
const btn = (label, a, arg = '', cls = '') => `<button class="${cls}" data-a="${a}" data-v="${esc(arg)}">${label}</button>`;
const ICON = { today: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', library: 'M4 6h16M4 12h16M4 18h10', progress: 'M4 20V10M10 20V4M16 20v-8M22 20H2', settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4', go: 'M8 5l11 7-11 7z', music: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z' };
const ctl = (d) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY = 'M7 4l14 8-14 8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', PREV = 'M5 5h2.5v14H5zM20 5v14L8.5 12z', NEXT = 'M16.5 5H19v14h-2.5zM4 5l11.500 7L4 19z';
const player = (big) => { const on = ui.now?.playing; return `<div class="transport${big ? ' big' : ''}"><button data-a="media" data-v="prev" aria-label="${L('Anterior', 'Previous')}">${ctl(PREV)}</button><button class="pp" data-a="media" data-v="toggle" aria-label="${L('Reproducir o pausar', 'Play or pause')}">${ctl(on ? PAUSE : PLAY)}</button><button data-a="media" data-v="next" aria-label="${L('Siguiente', 'Next')}">${ctl(NEXT)}</button></div>`; };
const knob = () => `<div class="knob" style="--v:${(ui.vol ?? .5) * 75}" role="slider" tabindex="0" aria-label="${L('Volumen', 'Volume')}" aria-valuenow="${Math.round((ui.vol ?? .5) * 100)}"><div class="vinyl ${ui.now?.playing ? 'spin' : ''}"></div><b>${Math.round((ui.vol ?? .5) * 100)}%</b></div>`;
const miniPlayer = () => `<div class="mini"><button class="title" data-a="view" data-v="music"><b>${esc(ui.now?.title || L('Tu música', 'Your music'))}</b><small>${esc(ui.now?.artist || L('Toca para elegir', 'Tap to choose'))}</small></button>${player()}</div>`;
const icon = (k) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg><br>`;
const nav = () => `<nav>${[['today', L('Hoy', 'Today')], ['library', L('Ejercicios', 'Exercises')], ['go', L('Dale', 'Go')], ['music', L('Música', 'Music')], ['progress', L('Fuerza', 'Strength')]].map(([v, t]) => (v === 'go' ? btn(icon('go') + t, 'start', '', 'go') : btn(icon(v) + t, 'view', v, view === v ? 'sel' : ''))).join('')}</nav>`;
const tile = (id, sub, a, arg) => `<div class="tile"><button data-a="${a}" data-v="${esc(arg)}"><span class="art">${fig(id, SILMAP[id] ? 118 : 96)}</span><b>${exName(id)}</b><small>${sub}</small></button>${a === 'chose' && S.custom.some((c) => c.id === id) ? `<button class="x" data-a="delex" data-v="${esc(id)}" aria-label="${L('Eliminar', 'Delete')}">×</button>` : ''}</div>`;
function library() {
  const q = ui.q.toLowerCase();
  const mine = new Set(S.custom.map((c) => c.id));
  const gone = new Set((S.gone || []).map((g) => g.id));
  const found = all().filter((e) => !gone.has(e.id)).filter((e) => (!ui.m || e.m === ui.m) && (e.es + ' ' + e.en).toLowerCase().includes(q)).sort((a, b) => mine.has(b.id) - mine.has(a.id));
  return `<div class="grid">${found.slice(0, 40).map((e) => tile(e.id, (mine.has(e.id) ? L('Mío, ', 'Mine, ') : '') + muscle(e.m), 'chose', e.id)).join('')}</div><p class="mut center">${found.length} ${L('ejercicios. Escribe para afinar.', 'exercises. Type to narrow down.')}</p>`;
}

const VIEWS = {
  welcome: () => `${mascot(96)}<h1 style="font-size:56px">Forja</h1>${talk(L('Soy Pesi. Yo cuento, tú levantas. Escoge cómo entrenas.', 'I’m Pesi. I count, you lift. Pick how you train.'))}
    <div class="row">${btn('Español', 'lang', 'es', S.lang === 'es' ? 'on grow' : 'grow')}${btn('English', 'lang', 'en', S.lang === 'en' ? 'on grow' : 'grow')}</div>
    ${Object.entries(PLANS).map(([k, p]) => `<button class="item" data-a="plan" data-v="${k}"><span class="grow"><b class="num" style="font-size:24px">${L(...p[0])}</b></span><span class="num">${k === 'own' ? '+' : p[1].length}</span></button>`).join('')}`,

  today: () => {
    const n = S.next % S.days.length, day = S.days[n];
    return `<div class="top"><span></span><div class="center"><div class="mut">${new Date().toLocaleDateString(S.lang, { weekday: 'long', day: 'numeric', month: 'long' })}</div><h1>${dayName(day.name)}</h1></div><button class="round" data-a="view" data-v="settings" aria-label="${L('Ajustes', 'Settings')}">${icon('settings')}</button></div>
    ${miniPlayer()}${dueCard()}${gymCard()}
    <div class="hero">${mascot(92)}<div><b>${L('Día', 'Day')} ${n + 1} ${L('de', 'of')} ${S.days.length}</b><div class="num" style="font-size:40px">${day.ex.length} ${L('ejercicios', 'exercises')}</div><small>${pick('hi')}</small></div></div>
    <div class="days">${S.days.map((x, i) => btn(dayName(x.name), 'next', i, i === n ? 'on' : '')).join('')}</div>
    ${btn(L('Empezar rutina', 'Start workout'), 'start', '', 'cta')}
    <div class="grid">${day.ex.map((e) => tile(e.id, `${e.sets} x ${esc(e.reps)} · ${clock(e.rest)}`, 'edit', '')).join('')}</div>
    <div class="row">${btn(L('Editar rutina', 'Edit routine'), 'edit', '', 'grow')}${btn(L('Mi gym', 'My gym'), 'view', 'gym', 'grow')}</div>${nav()}`;
  },

  pre: () => `<h1>${L('Antes de empezar', 'Before we start')}</h1>${talk(L('¿Hoy te tomaste el preentreno?', 'Did you take pre-workout today?'))}
    ${btn(L('Sí, voy encendido', 'Yes, I’m fired up'), 'preset', '1', 'cta')}${btn(L('No, a pura voluntad', 'No, pure willpower'), 'preset', '')}`,

  gym: () => `<div class="row">${btn(L('Volver', 'Back'), 'view', 'today')}<h1 class="grow">${L('Mi gym', 'My gym')}</h1></div>
    ${talk(L('Párate en tu gym y marca la zona. Si sales antes de 1 minuto, no cuenta.', 'Stand at your gym and set the zone. Leave within 1 minute and it does not count.'))}
    <div class="ring" style="--p:100;width:${120 + (S.gym?.radius || 80) / 2}px;height:${120 + (S.gym?.radius || 80) / 2}px"><div style="width:calc(100% - 20px);height:calc(100% - 20px)"><span class="num">${S.gym?.radius || 80} m</span></div></div>
    <label>${L('Tamaño de la zona', 'Zone size')}<input type="range" min="50" max="250" step="10" data-in="radius" value="${S.gym?.radius || 80}"></label>
    ${btn(S.gym ? L('Volver a marcar donde estoy', 'Set again where I am') : L('Mi gym es aquí', 'My gym is here'), 'setgym', '', 'cta')}
    ${ui.msg ? `<div class="card">${esc(ui.msg)}</div>` : ''}
    ${S.gym ? `<div class="card mut">${L('Zona guardada', 'Zone saved')}: ${S.gym.lat.toFixed(5)}, ${S.gym.lng.toFixed(5)}</div>${btn(L('Permitir ubicación todo el tiempo', 'Allow location all the time'), 'background')}<p class="mut">${L('Elige “Permitir todo el tiempo” para que funcione con el celular guardado. Android puede tardar un par de minutos en avisar.', 'Choose “Allow all the time” so it works with your phone in your pocket. Android may take a couple of minutes to notice.')}</p>${btn(L('Borrar zona', 'Remove zone'), 'cleargym')}` : ''}${nav()}`,

  music: () => {
    const n = ui.now || {};
    return `<h1 class="center">${L('Música', 'Music')}</h1>${knob()}<p class="mut center">${L('Gira el disco para el volumen', 'Turn the record for volume')}</p>
    <div class="center"><div class="song">${esc(n.title || L('Tu música', 'Your music'))}</div><div class="mut">${esc(n.artist || L('Controla la app que esté sonando', 'Controls whatever app is playing'))}</div></div>
    ${player(true)}
    ${n.allowed === false ? btn(L('Ver nombre de la canción', 'Show song title'), 'access') : ''}
    <div class="card"><h2>${L('Mis playlists', 'My playlists')}</h2>${(S.music.lists || []).map((p, i) => `<div class="row">${btn(esc(p.name), 'openlist', i, 'grow' + (S.music.link === p.url ? ' on' : ''))}<button data-a="dellist" data-v="${i}" aria-label="${L('Eliminar', 'Delete')}">×</button></div>`).join('')}
    <p class="mut">${L('En tu app de música abre una playlist, toca Compartir y elige Forja. Queda guardada aquí. La que abras es la del aviso al llegar al gym.', 'In your music app open a playlist, tap Share and choose Forja. It is saved here. The one you open is used when you arrive at the gym.')}</p>
    <div class="days">${APPS.map(([name, pkg]) => btn(name, 'openapp', pkg)).join('')}</div></div>
    <div class="card"><h2>${L('Sonar al llegar al gym', 'Play when I arrive')}</h2><div class="seg">${btn(L('Sí', 'Yes'), 'auto', '1', S.music.auto ? 'on' : '')}${btn('No', 'auto', '', S.music.auto ? '' : 'on')}</div></div>${nav()}`;
  },

  focus: () => {
    const w = S.live, e = w.ex[w.i], rest = w.phase === 'rest';
    return `<div class="focus" data-a="unfocus"><div class="mut">${rest ? L('Descanso', 'Rest') : L('Haciendo la serie', 'Set in progress')}</div><div class="num huge" ${rest ? 'data-rest' : `data-since="${w.t}"`}>00:00</div><b>${exName(e.id)}</b>
    ${knob()}${player(true)}<div class="song small">${esc(ui.now?.title || '')}</div>
    ${rest ? btn(L('Seguir', 'Continue'), 'ready', '', 'cta') : btn(L('Terminé la serie', 'Set done'), 'done', '', 'cta')}<div class="mut">${L('Toca la pantalla para ver la rutina', 'Tap the screen to see your routine')}</div></div>`;
  },

  work: () => {
    if (ui.focus && (S.live.phase === 'set' || S.live.phase === 'rest')) return VIEWS.focus();
    const w = S.live, e = w.ex[w.i], done = w.sets.filter((s) => s.slot === e.slot).length;
    const top = `<div class="row">${btn(L('Salir', 'Exit'), 'view', 'today')}<div class="grow mut" style="text-align:center">${L('Ejercicio', 'Exercise')} ${w.i + 1} ${L('de', 'of')} ${w.ex.length}</div><span class="tag" data-since="${w.start}">00:00</span></div>`;
    const bars = `<div class="bars">${Array.from({ length: e.sets }, (_, i) => `<i class="${i < done ? 'd' : ''}"></i>`).join('')}</div>`;
    if (w.phase === 'rest') {
      return `${top}${miniPlayer()}<h1 class="center">${L('Respira', 'Breathe')}</h1><div class="ring" style="--p:100"><div><span class="num huge" data-rest>00:00</span></div></div>
      <div class="row">${btn('-15 s', 'adj', -15, 'grow')}${btn('+30 s', 'adj', 30, 'grow')}</div>${talk(pick(w.sets.at(-1)?.fail ? 'fail' : 'rest'))}
      <div class="card mut">${L('Sigue', 'Next')}: ${exName(e.id)}, ${L('serie', 'set')} ${done + 1}</div>${btn(L('Seguir', 'Continue'), 'ready', '', 'cta')}`;
    }
    if (w.phase === 'log') {
      return `<h1>${L('Serie lista', 'Set done')}</h1><p class="mut">${exName(e.id)}. ${L('Duró', 'It took')} ${clock(w.took)}.</p><div class="dial" style="transform:rotate(${w.kg * 8}deg)"></div>
      ${[['kg', `${L('Peso', 'Weight')} (${S.unit})`, toShow(w.kg)], ['reps', L('Repeticiones', 'Reps'), w.reps]].map(([k, t, v]) => `<div class="card row">${btn('-', 'step', k + ':-1')}<label>${t}<input class="num" style="text-align:center" type="number" inputmode="decimal" min="0" data-in="${k}" value="${v}"></label>${btn('+', 'step', k + ':1')}</div>`).join('')}
      <b>${L('¿Llegaste al fallo?', 'Did you reach failure?')}</b><div class="row">${btn(L('Me sobraron', 'Had more left'), 'fail', '', w.fail ? 'grow' : 'on grow')}${btn(L('Sí, fallo', 'Yes, failure'), 'fail', '1', w.fail ? 'on grow' : 'grow')}</div>${btn(L('Guardar y descansar', 'Save and rest'), 'logged', '', 'cta')}`;
    }
    const last = sets(e.id).at(-1);
    return `${top}${miniPlayer()}<div class="card" style="display:flex;justify-content:center">${fig(e.id, 280)}</div><h1>${exName(e.id)}</h1><div class="mut">${L('Serie', 'Set')} ${done + 1} ${L('de', 'of')} ${e.sets}. ${L('Meta', 'Target')}: ${esc(e.reps)}</div>${bars}
    <div class="card"><div class="mut">${L('La vez pasada', 'Last time')}</div><div class="num">${last ? `${toShow(last.kg)} ${S.unit} x ${last.reps}` : L('Primera vez', 'First time')}</div></div>
    ${w.phase === 'set' ? `<div class="num huge" data-since="${w.t}">00:00</div>${btn(L('Terminé la serie', 'Set done'), 'done', '', 'cta')}` : btn(L('Empezar serie', 'Start set'), 'go', '', 'cta')}
    <div class="row">${btn(L('Cambiar', 'Swap'), 'swap', '', 'grow')}${btn(L('Más tarde', 'Later'), 'later', '', 'grow')}${btn(L('Saltar', 'Skip'), 'skip', '', 'grow')}</div>`;
  },

  summary: () => `<div class="stamp">${mascot(170)}</div><h1 style="text-align:center">${ui.prs.length ? L('Récord nuevo', 'New record') : L('Entreno guardado', 'Workout saved')}</h1>
    <div class="hero"><div class="num huge">${clock(ui.sum.secs)}</div><b>${ui.sum.sets.length} ${L('series', 'sets')}, ${Math.round(toShow(ui.sum.sets.reduce((a, s) => a + s.kg * s.reps, 0)))} ${S.unit} ${L('movidos', 'moved')}</b></div>
    ${ui.prs.map((id) => `<div class="card"><span class="tag">PR</span> <b>${exName(id)}</b></div>`).join('')}${btn(L('Listo', 'Done'), 'view', 'today', 'cta')}`,

  library: () => `<h1>${ui.pick ? L('Escoge ejercicio', 'Pick an exercise') : L('Ejercicios', 'Exercises')}</h1>${ui.pick ? btn(L('Volver', 'Back'), 'view', ui.pick.back) : ''}
    <input type="search" data-in="q" placeholder="${L('Buscar', 'Search')}" value="${esc(ui.q)}"><select data-in="m" aria-label="${L('Músculo', 'Muscle')}"><option value="">${L('Todos los músculos', 'All muscles')}</option>${Object.keys(MUS).map((m) => `<option value="${m}" ${ui.m === m ? 'selected' : ''}>${muscle(m)}</option>`).join('')}</select>
    ${btn(L('Crear con el nombre que escribí', 'Create with the typed name'), 'create')}<div id="list">${library()}</div>${nav()}`,

  edit: () => {
    const day = S.days[ui.day] || S.days[0];
    const field = (i, k, t, v, type = 'text') => `<label>${t}<input data-in="ex:${i}:${k}" type="${type}" value="${esc(v)}"></label>`;
    return `<div class="row">${btn(L('Volver', 'Back'), 'view', 'today')}<h1 class="grow">${L('Tu rutina', 'Your routine')}</h1></div>
    <div class="wrap">${S.days.map((x, i) => btn(dayName(x.name), 'day', i, i === ui.day ? 'on' : '')).join('')}${S.days.length < 7 ? btn('+', 'addday') : ''}</div>
    <label>${L('Nombre del día', 'Day name')}<input data-in="dayname" value="${dayName(day.name)}"></label>
    ${day.ex.map((e, i) => `<div class="card"><div class="row"><b class="grow">${exName(e.id)}</b>${btn(L('Subir', 'Up'), 'up', i)}${btn(L('Quitar', 'Remove'), 'del', i)}</div><div class="row">${field(i, 'sets', L('Series', 'Sets'), e.sets, 'number')}${field(i, 'reps', 'Reps', e.reps)}${field(i, 'rest', L('Descanso (s)', 'Rest (s)'), e.rest, 'number')}</div></div>`).join('')}
    ${btn(L('Agregar ejercicio', 'Add exercise'), 'add', '', 'cta')}${S.days.length > 1 ? btn(L('Borrar este día', 'Delete this day'), 'delday') : ''}${btn(L('Cambiar de plantilla', 'Change template'), 'view', 'welcome')}`;
  },

  progress: () => {
    const month = Date.now() - 30 * 864e5, recent = S.history.filter((h) => h.date > month);
    const extra = `<div class="card"><b>${L('Preentreno, últimos 30 días', 'Pre-workout, last 30 days')}</b><div class="num">${recent.filter((h) => h.pre).length} ${L('de', 'of')} ${recent.length}</div><div class="mut">${L('Total histórico', 'All time')}: ${S.history.filter((h) => h.pre).length}</div></div>
    <div class="card"><b>${L('Últimos entrenos', 'Recent workouts')}</b>${S.history.slice(-10).reverse().map((h) => `<div class="mut">${new Date(h.date).toLocaleDateString(S.lang, { weekday: 'short', day: 'numeric', month: 'short' })}: ${clock(h.secs)}, ${h.sets.length} ${L('series', 'sets')}${h.pre ? ', ' + L('con preentreno', 'with pre-workout') : ''} <button class="x" data-a="delwork" data-v="${h.date}" aria-label="${L('Eliminar', 'Delete')}">×</button></div>`).join('')}</div>`;
    const ids = [...new Set(S.history.flatMap((h) => h.sets.map((s) => s.id)))];
    if (!ids.length) return `<h1>${L('Tu fuerza', 'Your strength')}</h1>${talk(L('Todavía no hay datos. Termina un entreno y aquí se ve cuánto subes.', 'No data yet. Finish a workout and your gains show up here.'))}${nav()}`;
    const id = ids.includes(ui.ex) ? ui.ex : ids[0];
    const pts = S.history.map((h) => Math.max(0, ...h.sets.filter((s) => s.id === id).map(e1rm))).filter(Boolean);
    const min = Math.min(...pts), max = Math.max(...pts), xy = pts.map((v, i) => `${pts.length === 1 ? 170 : 8 + i * 324 / (pts.length - 1)},${140 - (v - min) / (max - min || 1) * 120}`);
    const gain = toShow(pts.at(-1) - pts[0]);
    return `<h1>${L('Tu fuerza', 'Your strength')}</h1><select data-in="chart" aria-label="${L('Ejercicio', 'Exercise')}">${ids.map((i) => `<option value="${esc(i)}" ${i === id ? 'selected' : ''}>${exName(i)}</option>`).join('')}</select>
    <div class="card"><div class="num" style="font-size:72px;color:var(--actx)">${gain >= 0 ? '+' : ''}${gain} ${S.unit}</div><div class="mut">${L('Máximo estimado hoy', 'Estimated max now')}: ${toShow(pts.at(-1))} ${S.unit}</div><svg width="100%" viewBox="0 0 340 160" role="img" aria-label="${L('Progreso', 'Progress')}"><polyline points="${xy.join(' ')}" fill="none" stroke="var(--actx)" stroke-width="5" stroke-linejoin="round"/>${xy.map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="6" fill="var(--fg)"/>`).join('')}</svg></div>${extra}${nav()}`;
  },

  settings: () => {
    const pair = (title, a, opts, cur) => `<div class="card"><h2>${title}</h2><div class="seg">${opts.map(([v, t]) => btn(t, a, v, cur === v ? 'on' : '')).join('')}</div></div>`;
    return `<div class="top">${btn('‹', 'view', 'today', 'round')}<h1 class="center">${L('Ajustes', 'Settings')}</h1><span></span></div>${pair(L('Apariencia', 'Appearance'), 'theme', [['oscuro', L('Oscuro', 'Dark')], ['claro', L('Claro', 'Light')]], S.theme)}
    <div class="card"><b>${L('Tu color', 'Your color')}</b><div class="row">${COLORS.map((c, i) => `<button class="grow" data-a="color" data-v="${i}" aria-label="Color ${i + 1}" style="background:${c};outline:${S.color === i ? '4px solid var(--fg)' : 'none'}"></button>`).join('')}</div></div>
    ${pair(L('Idioma', 'Language'), 'lang', [['es', 'Español'], ['en', 'English']], S.lang)}${pair(L('Unidad', 'Unit'), 'unit', [['kg', 'kg'], ['lb', 'lb']], S.unit)}
    <label>${L('¿Cuándo se vence tu mensualidad?', 'When does your membership expire?')}<input type="date" data-in="due" value="${esc(S.due)}"></label><p class="mut">${L('Te aviso 3 días antes y el mismo día.', 'You get a reminder 3 days before and on the day.')}</p>
    <div class="card"><b>${L('Copia de seguridad', 'Backup')}</b><p class="mut">${L('Copia tus datos y guárdalos en tus notas. Restaurar te pide pegarlos.', 'Copy your data and keep it in your notes. Restore asks you to paste it.')}</p><div class="row">${btn(L('Copiar', 'Copy'), 'copy', '', 'grow')}${btn(L('Restaurar', 'Restore'), 'restore', '', 'grow')}</div></div>${nav()}`;
  },
};

function render() {
  document.documentElement.dataset.t = S.theme;
  document.documentElement.lang = S.lang;
  document.documentElement.style.setProperty('--ac', COLORS[S.color]);
  document.documentElement.style.setProperty('--actx', S.theme === 'claro' ? DEEP[S.color] : COLORS[S.color]);
  const key = view + (view === 'work' ? S.live.phase + S.live.i + !!ui.focus : '');
  keepAwake(view === 'work');
  const fresh = key !== shown;
  const y = window.scrollY;
  $.className = fresh ? 'in' : '';
  $.innerHTML = VIEWS[view]();
  window.scrollTo(0, fresh ? 0 : y);
  shown = key;
  tick();
}

function notify(at) {
  const N = Plug.LocalNotifications;
  if (!N) return;
  N.cancel({ notifications: [{ id: 1 }] }).catch(() => {});
  if (at) N.schedule({ notifications: [{ id: 1, title: 'Forja', body: L('Se acabó el descanso. A la barra.', 'Rest is over. Get to the bar.'), schedule: { at: new Date(at), allowWhileIdle: true } }] }).catch(() => {});
}

function tick() {
  const now = Date.now(), w = S.live;
  $.querySelectorAll('[data-since]').forEach((el) => { el.textContent = clock((now - el.dataset.since) / 1000); });
  const r = $.querySelector('[data-rest]');
  if (!r || !w) return;
  const left = (w.end - now) / 1000;
  r.textContent = clock(Math.ceil(left));
  r.closest('.ring')?.style.setProperty('--p', Math.max(0, Math.min(100, left / w.total * 100)));
  if (left <= 0 && !w.buzzed) { ui.focus = false; w.buzzed = true; save(); navigator.vibrate?.([400, 150, 400, 150, 600]); setTimeout(render); }
}

function finish() {
  const w = S.live;
  if (w.sets.length) {
    const rec = { pre: !!w.pre, date: w.start, secs: (Date.now() - w.start) / 1000, sets: w.sets };
    ui.prs = [...new Set(w.sets.map((s) => s.id))].filter((id) => sets(id).length && Math.max(...w.sets.filter((s) => s.id === id).map(e1rm)) > Math.max(...sets(id).map(e1rm)));
    ui.sum = rec; S.history.push(rec); S.next = (w.day + 1) % S.days.length; view = 'summary';
  } else view = 'today';
  S.live = null; notify(0);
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
  start: () => {
    if (!S.plan) return;
    if (!S.live) {
      const i = S.next % S.days.length;
      if (!S.days[i].ex.length) { view = 'edit'; ui.day = i; return; }
      S.live = { day: i, i: 0, phase: 'ready', start: ui.since || Date.now(), sets: [], ex: S.days[i].ex.map((e, slot) => ({ ...e, slot })) };
    }
    view = S.live.pre === undefined ? 'pre' : 'work';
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
  unfocus: () => { ui.focus = false; },
  openlink: () => { if (S.music.link.startsWith('https://')) Plug.Forja?.openLink({ url: S.music.link }).catch(() => {}); else window.alert(L('Pega un enlace que empiece por https://', 'Paste a link starting with https://')); },
  go: () => { S.live.phase = 'set'; S.live.t = Date.now(); ui.focus = true; },
  done: () => {
    ui.focus = false;
    const w = S.live, id = w.ex[w.i].id, prev = w.sets.filter((s) => s.id === id).at(-1) || sets(id).at(-1);
    Object.assign(w, { phase: 'log', took: (Date.now() - w.t) / 1000, kg: prev?.kg ?? 20, reps: prev?.reps ?? (parseInt(w.ex[w.i].reps, 10) || 10), fail: false });
  },
  step: (a) => { const [k, dir] = a.split(':'); const w = S.live; if (k === 'kg') w.kg = Math.max(0, toKg(toShow(w.kg) + dir * (S.unit === 'kg' ? 2.5 : 5))); else w.reps = Math.max(0, w.reps + +dir); },
  fail: (v) => { S.live.fail = !!v; },
  logged: () => {
    const w = S.live, e = w.ex[w.i];
    w.sets.push({ slot: e.slot, id: e.id, kg: w.kg, reps: w.reps, fail: w.fail });
    const complete = w.sets.filter((s) => s.slot === e.slot).length >= e.sets;
    if (complete) w.i += 1;
    if (w.i >= w.ex.length) { finish(); return; }
    Object.assign(w, { phase: 'rest', total: e.rest || 1, end: Date.now() + e.rest * 1000, buzzed: false });
    notify(e.rest ? w.end : 0); ui.focus = !!e.rest;
  },
  adj: (s) => { const w = S.live; w.end = Math.max(Date.now(), w.end) + s * 1000; w.total = Math.max(w.total, (w.end - Date.now()) / 1000); w.buzzed = false; notify(w.end > Date.now() ? w.end : 0); },
  ready: () => { S.live.phase = 'ready'; notify(0); },
  later: () => { const w = S.live; w.ex.push(...w.ex.splice(w.i, 1)); w.phase = 'ready'; },
  skip: () => advance(),
  swap: () => { ui.pick = { mode: 'swap', back: 'work' }; ui.m = exo(S.live.ex[S.live.i].id).m; ui.q = ''; view = 'library'; },
  add: () => { ui.pick = { mode: 'add', back: 'edit' }; ui.m = ''; ui.q = ''; view = 'library'; },
  chose: (id) => {
    if (!ui.pick) { if (sets(id).length) { ui.ex = id; view = 'progress'; } return; }
    if (ui.pick.mode === 'swap') { const e = S.live.ex[S.live.i]; e.id = id; S.live.phase = 'ready'; } else day().ex.push({ id, sets: 3, reps: '10', rest: 90 });
    view = ui.pick.back; ui.pick = null;
  },
  create: () => {
    const name = ui.q.trim();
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
  if (ev.target.closest('.knob')) return;
  const b = ev.target.closest('[data-a]');
  if (!b) return;
  ACTIONS[b.dataset.a](b.dataset.v);
  save(); render();
});
$.addEventListener('input', (ev) => {
  const k = ev.target.dataset.in, v = ev.target.value;
  if (!k) return;
  if (k === 'q' || k === 'm') { ui[k] = v; document.getElementById('list').innerHTML = library(); return; }
  if (k === 'chart') { ui.ex = v; render(); return; }
  if (k === 'radius') { if (S.gym) S.gym.radius = +v; else S.gym = null; save(); return; }
  if (k === 'link') { S.music.link = v.trim(); save(); return; }
  if (k === 'due') { S.due = v; save(); remind(); return; }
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
  return Plug.Forja.setGym({ ...S.gym, autoplay: S.music.auto, link: S.music.link, title: L('Llegaste al gym', 'You are at the gym'), body: S.music.link ? L('El tiempo corre. Toca para tu playlist.', 'Timer running. Tap for your playlist.') : L('El tiempo ya está corriendo.', 'The timer is running.') });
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
  return `<div class="hero"><b>${ui.confirmed ? L('Estás en tu gym', 'You are at your gym') : L('Confirmando que no vas de paso...', 'Checking you are not just passing by...')}</b><div class="num huge" data-since="${ui.since}">00:00</div></div>`;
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

// Girar el disco cambia el volumen del celular.
let turning = null;
const angle = (ev, el) => { const b = el.getBoundingClientRect(); return Math.atan2(ev.clientY - b.top - b.height / 2, ev.clientX - b.left - b.width / 2) * 180 / Math.PI; };
function paintKnob() {
  $.querySelectorAll('.knob').forEach((k) => { const v = ui.vol ?? .5; k.style.setProperty('--v', v * 75); k.querySelector('b').textContent = Math.round(v * 100) + '%'; k.setAttribute('aria-valuenow', Math.round(v * 100)); });
}
function setVolume(v) { ui.vol = Math.max(0, Math.min(1, v)); paintKnob(); Plug.Forja?.setVolume({ level: ui.vol }).catch(() => {}); }
$.addEventListener('pointerdown', (ev) => {
  const k = ev.target.closest('.knob');
  if (!k) return;
  turning = { k, a: angle(ev, k), v: ui.vol ?? .5 };
  k.setPointerCapture(ev.pointerId);
});
$.addEventListener('pointermove', (ev) => {
  if (!turning) return;
  const a = angle(ev, turning.k), diff = ((a - turning.a + 540) % 360) - 180;
  turning.a = a; turning.v = Math.max(0, Math.min(1, turning.v + diff / 270));
  setVolume(turning.v);
});
['pointerup', 'pointercancel'].forEach((n) => $.addEventListener(n, () => { turning = null; }));
$.addEventListener('keydown', (ev) => {
  if (ev.target.closest('.knob') && ev.key.startsWith('Arrow')) setVolume((ui.vol ?? .5) + (/Up|Right/.test(ev.key) ? .07 : -.07));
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
render();
