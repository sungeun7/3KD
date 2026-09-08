/** 장수 초상 · 아이템 도상 (SVG) */

import { FACTIONS, FEMALE_IDS, GENERALS } from './data.js';

function hash(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick(h, arr) {
  return arr[h % arr.length];
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift) => Math.round((((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t));
  const hex = (n) => n.toString(16).padStart(2, '0');
  return `#${hex(ch(16))}${hex(ch(8))}${hex(ch(0))}`;
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function uid(id) {
  return String(id || 'x').replace(/[^a-zA-Z0-9_-]/g, '');
}

export function isFemaleArt(g) {
  if (g?.gender === 'f') return true;
  if (g?.gender === 'm') return false;
  return FEMALE_IDS.has(g?.id);
}

export function generalByName(name) {
  return GENERALS.find((g) => g.name === name) || null;
}

const SKIN = ['#f0d0b4', '#e8c4a0', '#d9b08c', '#c9a07a', '#b8926a', '#a67c52'];
const FACTION_FALLBACK = '#5a4a38';

const SIGNATURES = {
  guanyu: { skin: '#c45c4a', hair: '#1a120c', beard: 'long', hat: 'guan', robe: '#1f5c3a', accent: '#c9a227', eyes: 'fierce' },
  zhangfei: { skin: '#4a4034', hair: '#111', beard: 'wild', hat: 'none', robe: '#2a2018', accent: '#8a6a3a', eyes: 'fierce' },
  liubei: { skin: '#efd2b4', hair: '#2a1c12', beard: 'neat', hat: 'crown', robe: '#c4a35a', accent: '#6e1010', eyes: 'kind' },
  caocao: { skin: '#e2c09a', hair: '#1a1410', beard: 'short', hat: 'cap', robe: '#2c3d55', accent: '#c4a35a', eyes: 'cunning' },
  zhugeliang: { skin: '#f2dcc4', hair: '#2a2218', beard: 'neat', hat: 'scholar', robe: '#e8dcc8', accent: '#3d6b5a', eyes: 'calm', acc: 'fan' },
  zhaoyun: { skin: '#edd0b0', hair: '#1c1410', beard: 'none', hat: 'helm', robe: '#cfd6dc', accent: '#3d5a80', eyes: 'calm' },
  lvbu: { skin: '#f0c8a4', hair: '#1a100c', beard: 'none', hat: 'plume', robe: '#8a6a28', accent: '#e8d49a', eyes: 'fierce' },
  diaochan: { skin: '#f6d8c4', hair: '#2a1810', beard: 'none', hat: 'flower', robe: '#a84a62', accent: '#e8d49a', eyes: 'kind' },
  zhouyu: { skin: '#f0d0b0', hair: '#241810', beard: 'none', hat: 'cap', robe: '#9b2226', accent: '#e8d49a', eyes: 'kind' },
  sunquan: { skin: '#e8c8a0', hair: '#1a120c', beard: 'short', hat: 'crown', robe: '#7a1a1c', accent: '#c4a35a', eyes: 'calm' },
  sunce: { skin: '#efcba8', hair: '#1c120c', beard: 'none', hat: 'helm', robe: '#9b2226', accent: '#e8d49a', eyes: 'fierce' },
  sunjian: { skin: '#e2be96', hair: '#1a120c', beard: 'neat', hat: 'helm', robe: '#7a1a1c', accent: '#c4a35a', eyes: 'fierce' },
  simayi: { skin: '#dcc4a4', hair: '#1a1612', beard: 'neat', hat: 'scholar', robe: '#2a2830', accent: '#8a7a5a', eyes: 'cunning' },
  huangzhong: { skin: '#d8b898', hair: '#d8d0c4', beard: 'long', hat: 'none', robe: '#5a4030', accent: '#c4a35a', eyes: 'fierce' },
  machao: { skin: '#edd0b0', hair: '#ece6dc', beard: 'none', hat: 'helm', robe: '#c8c4b8', accent: '#8a6a3a', eyes: 'fierce' },
  dianwei: { skin: '#c9a078', hair: '#1a120c', beard: 'wild', hat: 'none', robe: '#3a2a20', accent: '#8a3030', eyes: 'fierce' },
  xuchu: { skin: '#c49a72', hair: '#11100c', beard: 'short', hat: 'none', robe: '#3d3024', accent: '#8a6a3a', eyes: 'fierce' },
  zhangjiao: { skin: '#e8c8a0', hair: '#2a2018', beard: 'neat', hat: 'turban', robe: '#c4a227', accent: '#6e1010', eyes: 'calm' },
  dongzhuo: { skin: '#d4ae86', hair: '#2a2014', beard: 'wild', hat: 'crown', robe: '#5c3d2e', accent: '#c4a35a', eyes: 'fierce' },
  yuanshao: { skin: '#efd2b4', hair: '#1c1410', beard: 'neat', hat: 'crown', robe: '#4a6741', accent: '#e8d49a', eyes: 'kind' },
  pangtong: { skin: '#d8b494', hair: '#2a2018', beard: 'short', hat: 'scholar', robe: '#3a3028', accent: '#8a6a3a', eyes: 'cunning' },
  zhurong: { skin: '#c97a48', hair: '#1a1008', beard: 'none', hat: 'wild', robe: '#9e1b1b', accent: '#e8a030', eyes: 'fierce' },
  huangyueying: { skin: '#f2d4bc', hair: '#2a1c14', beard: 'none', hat: 'flower', robe: '#3d6b5a', accent: '#e8d49a', eyes: 'calm' },
  sunshangxiang: { skin: '#f0ccb0', hair: '#1c100c', beard: 'none', hat: 'helm', robe: '#9b2226', accent: '#e8d49a', eyes: 'fierce' },
  daqiao: { skin: '#f7dcc8', hair: '#3a2418', beard: 'none', hat: 'flower', robe: '#c47a8a', accent: '#e8d49a', eyes: 'kind' },
  xiaoqiao: { skin: '#f8e0cc', hair: '#4a2c1c', beard: 'none', hat: 'flower', robe: '#d4a0b0', accent: '#e8dcc8', eyes: 'kind' },
  zhenji: { skin: '#f4d6c0', hair: '#1a120e', beard: 'none', hat: 'flower', robe: '#3d5a80', accent: '#c4a35a', eyes: 'kind' },
  jiangwei: { skin: '#ebccaa', hair: '#241810', beard: 'none', hat: 'scholar', robe: '#2d6a4f', accent: '#c4a35a', eyes: 'calm' },
  lvmeng: { skin: '#e4c4a0', hair: '#1c1410', beard: 'short', hat: 'helm', robe: '#7a1a1c', accent: '#c4a35a', eyes: 'calm' },
  luxun: { skin: '#f0d2b4', hair: '#2a1c14', beard: 'none', hat: 'scholar', robe: '#9b2226', accent: '#e8d49a', eyes: 'calm' },
  huatuo: { skin: '#ead0b4', hair: '#d0c8bc', beard: 'neat', hat: 'none', robe: '#e8dcc8', accent: '#3d6b5a', eyes: 'kind' },
  wangyi: { skin: '#e8c4a4', hair: '#1c120c', beard: 'none', hat: 'helm', robe: '#3d5a80', accent: '#c4a35a', eyes: 'fierce' },
  baosanniang: { skin: '#efc8a8', hair: '#24160e', beard: 'none', hat: 'wild', robe: '#2d6a4f', accent: '#c4a35a', eyes: 'fierce' },
  mayunlu: { skin: '#edd0b0', hair: '#ece6dc', beard: 'none', hat: 'helm', robe: '#c8c4b8', accent: '#8a6a3a', eyes: 'fierce' },
  lulingqi: { skin: '#f0c8a4', hair: '#1a100c', beard: 'none', hat: 'plume', robe: '#8a6a28', accent: '#e8d49a', eyes: 'fierce' },
  xiahoudun: { skin: '#e0be98', hair: '#1a120c', beard: 'short', hat: 'helm', robe: '#3d5a80', accent: '#c4a35a', eyes: 'fierce' },
  zhangliao: { skin: '#e8c8a4', hair: '#1c1410', beard: 'none', hat: 'helm', robe: '#3d5a80', accent: '#c4a35a', eyes: 'calm' },
  weiyan: { skin: '#c9a078', hair: '#11100c', beard: 'wild', hat: 'helm', robe: '#2d4a38', accent: '#8a3030', eyes: 'fierce' },
  ganing: { skin: '#d4ae82', hair: '#ece6dc', beard: 'none', hat: 'wild', robe: '#2a2018', accent: '#c4a35a', eyes: 'fierce' },
  taishici: { skin: '#ebc8a0', hair: '#1a120c', beard: 'none', hat: 'helm', robe: '#9b2226', accent: '#e8d49a', eyes: 'fierce' },
  zuoci: { skin: '#eadcc8', hair: '#d8d0c4', beard: 'neat', hat: 'scholar', robe: '#c4b49a', accent: '#3d6b5a', eyes: 'calm' },
  nanhua: { skin: '#ead8c0', hair: '#ece6dc', beard: 'long', hat: 'scholar', robe: '#d8c8a8', accent: '#3d6b5a', eyes: 'calm' },
};

function lookFor(g) {
  const h = hash(g.id || g.name);
  const female = isFemaleArt(g);
  const war = g.war ?? 50;
  const intel = g.int ?? 50;
  const cha = g.cha ?? 50;
  const faction = FACTIONS[g.faction] || null;
  const robeBase = faction?.color || FACTION_FALLBACK;
  const sig = SIGNATURES[g.id] || {};

  let hat = 'none';
  if (female) hat = war >= 78 ? 'helm' : cha >= 80 ? 'flower' : 'bun';
  else if (war >= 88 && intel < 70) hat = 'helm';
  else if (intel >= 88) hat = 'scholar';
  else if (war >= 75) hat = pick(h, ['helm', 'cap', 'none']);
  else hat = pick(h >> 3, ['cap', 'none', 'scholar']);

  let beard = 'none';
  if (!female) {
    if (war >= 90) beard = pick(h >> 5, ['wild', 'short', 'neat']);
    else if ((g.age || 0) >= 55 || intel >= 85) beard = pick(h >> 7, ['neat', 'short', 'long']);
    else beard = pick(h >> 9, ['none', 'none', 'short', 'neat']);
  }

  let eyes = 'calm';
  if (war >= 92) eyes = 'fierce';
  else if (intel >= 90) eyes = 'cunning';
  else if (cha >= 88) eyes = 'kind';
  else eyes = pick(h >> 11, ['calm', 'kind', 'cunning', 'fierce']);

  const age = g.age || 0;
  let hair = pick(h >> 2, ['#1a120c', '#241810', '#2a1c14', '#1c1410', '#11100c']);
  if (female && cha >= 85) hair = pick(h >> 4, ['#2a1810', '#3a2418', '#1a120e', '#4a2c1c']);
  if (age >= 62) hair = mix(hair, '#d8d0c4', 0.75);
  else if (age >= 50) hair = mix(hair, '#8a8074', 0.45);

  return {
    skin: sig.skin || pick(h, SKIN),
    hair: sig.hair || hair,
    beard: sig.beard || beard,
    hat: sig.hat || hat,
    robe: sig.robe || (war >= intel ? mix(robeBase, '#2a2018', 0.35) : mix(robeBase, '#e8dcc8', 0.25)),
    accent: sig.accent || mix(robeBase, '#e8d49a', 0.4),
    eyes: sig.eyes || eyes,
    acc: sig.acc || (intel >= 96 && !female ? 'fan' : ''),
    female,
    h,
  };
}

function portraitInner(g, look, pid) {
  const { skin, hair, beard, hat, robe, accent, eyes, acc, female, h } = look;
  const shadow = mix(skin, '#5a3020', 0.42);
  const highlight = mix(skin, '#fff6ea', 0.38);
  const lip = mix(skin, female ? '#a03440' : '#8a4038', female ? 0.42 : 0.22);
  const hairDeep = mix(hair, '#050302', 0.45);
  const browY = eyes === 'fierce' ? 78 : eyes === 'kind' ? 84 : eyes === 'cunning' ? 80 : 82;
  const eyeOpen = eyes === 'fierce' ? 7.2 : eyes === 'kind' ? 6.2 : 6.6;
  const warrior = (g.war ?? 50) >= 80;
  const lx = 66;
  const rx = 94;
  const ey = 90;

  const backHair = female
    ? `<path d="M36 70 Q8 90 18 168 Q40 150 52 170 Q80 188 108 170 Q120 150 142 168 Q152 90 124 70 Q80 48 36 70" fill="${hairDeep}"/>
       <path d="M40 72 Q16 96 28 160 Q80 142 132 160 Q144 96 120 72 Q80 54 40 72" fill="${hair}"/>`
    : hat === 'wild'
      ? `<path d="M28 78 Q10 40 44 48 Q80 18 116 48 Q150 40 132 78 Q80 52 28 78" fill="${hair}"/>`
      : `<path d="M44 70 Q22 86 30 118 Q80 96 130 118 Q138 86 116 70 Q80 50 44 70" fill="${hairDeep}"/>`;

  const bangs = female
    ? `<path d="M48 62 Q80 78 112 62 Q108 88 80 84 Q52 88 48 62" fill="${hair}"/>
       <path d="M54 66 Q68 80 80 70" fill="none" stroke="${hairDeep}" stroke-width="1.4" opacity=".45"/>
       <path d="M80 70 Q96 80 106 66" fill="none" stroke="${hairDeep}" stroke-width="1.4" opacity=".45"/>`
    : hat === 'none' || hat === 'wild'
      ? `<path d="M50 58 Q80 42 110 58 Q108 78 80 72 Q52 78 50 58" fill="${hair}"/>
         <ellipse cx="80" cy="46" rx="14" ry="10" fill="${hair}"/>`
      : `<path d="M52 68 Q80 58 108 68 Q104 80 80 76 Q56 80 52 68" fill="${hair}"/>`;

  const hats = {
    none: '',
    bun: `<ellipse cx="80" cy="36" rx="16" ry="13" fill="${hairDeep}"/><ellipse cx="80" cy="34" rx="13" ry="10" fill="${hair}"/><circle cx="80" cy="28" r="2.4" fill="${accent}"/>`,
    flower: `<g transform="translate(118 48)"><circle r="9" fill="${accent}"/><circle cx="-5" cy="-3" r="6" fill="${mix(accent, '#fff', 0.2)}"/><circle r="3" fill="#f4e4c8"/></g>`,
    helm: `<path d="M42 64 Q80 18 118 64 L114 76 Q80 48 46 76 Z" fill="url(#${pid}-metal)"/><path d="M42 64 Q80 22 118 64" fill="none" stroke="${accent}" stroke-width="2"/><rect x="40" y="70" width="80" height="12" rx="2" fill="#1c1c1a"/><path d="M76 22 L80 8 L84 22" fill="${accent}"/>`,
    cap: `<path d="M46 66 Q80 28 114 66 L110 76 Q80 50 50 76 Z" fill="#241810"/><rect x="58" y="62" width="44" height="10" rx="1" fill="${accent}" opacity=".75"/>`,
    scholar: `<path d="M50 62 Q80 24 110 62 L106 74 H54 Z" fill="#1e1a14"/><rect x="72" y="16" width="16" height="22" fill="#14110c"/><rect x="68" y="12" width="24" height="7" rx="1" fill="${accent}"/>`,
    guan: `<path d="M42 62 Q80 16 118 62 L112 76 Q80 46 48 76 Z" fill="#163d28"/><path d="M42 62 Q80 20 118 62" fill="none" stroke="${accent}" stroke-width="2.2"/><rect x="54" y="58" width="52" height="12" fill="#1f5c3a"/>`,
    crown: `<path d="M42 68 L50 40 L64 58 L80 28 L96 58 L110 40 L118 68 Z" fill="url(#${pid}-gold)"/><rect x="46" y="66" width="68" height="10" fill="${robe}"/><circle cx="80" cy="44" r="3.2" fill="#fff3c8"/>`,
    plume: `<path d="M42 64 Q80 18 118 64 L114 76 Q80 48 46 76 Z" fill="#5a4824"/><path d="M80 20 Q52 -6 42 28" fill="none" stroke="#c9a227" stroke-width="3.2" stroke-linecap="round"/><path d="M80 20 Q108 -6 118 28" fill="none" stroke="#c9a227" stroke-width="3.2" stroke-linecap="round"/>`,
    turban: `<ellipse cx="80" cy="50" rx="40" ry="26" fill="#c4a227"/><ellipse cx="80" cy="46" rx="34" ry="18" fill="#d4b44a"/><path d="M44 52 Q80 66 116 52" fill="none" stroke="#6e1010" stroke-width="3"/>`,
    wild: '',
  };

  const beardPath = {
    none: '',
    short: `<path d="M62 118 Q80 136 98 118 Q80 128 62 118" fill="${hair}"/>`,
    neat: `<path d="M60 116 Q80 154 100 116 Q80 132 60 116" fill="${hair}"/>`,
    long: `<path d="M58 114 Q80 178 102 114 Q80 140 58 114" fill="${hair}"/><path d="M72 118 Q80 184 88 118" fill="${hairDeep}"/>`,
    wild: `<path d="M54 114 Q46 148 80 158 Q114 148 106 114 Q80 140 54 114" fill="${hair}"/>`,
  }[beard];

  const mustache =
    !female && beard !== 'none'
      ? `<path d="M64 114 Q72 118 80 112 Q88 118 96 114" fill="none" stroke="${hair}" stroke-width="2.4" stroke-linecap="round"/>`
      : '';

  const armor = warrior
    ? `<path d="M38 154 L52 138 L108 138 L122 154" fill="none" stroke="${accent}" stroke-width="2.4"/><path d="M56 142 L80 168 L104 142" fill="none" stroke="${accent}" stroke-width="1.8"/><circle cx="80" cy="150" r="3" fill="${accent}"/>`
    : `<path d="M50 152 Q80 164 110 152" fill="none" stroke="${accent}" stroke-width="1.8" opacity=".65"/>`;

  const fan =
    acc === 'fan'
      ? `<g transform="translate(122 122) rotate(-16)"><path d="M0 0 L22 -30 L38 -10 L14 12 Z" fill="#efe4cc" stroke="#3d6b5a" stroke-width="1.4"/><path d="M4 0 L24 -26" stroke="#3d6b5a" stroke-width=".8"/><path d="M8 4 L28 -20" stroke="#3d6b5a" stroke-width=".8"/></g>`
      : '';

  return `
    <defs>
      <radialGradient id="${pid}-bg" cx="50%" cy="28%" r="75%">
        <stop offset="0%" stop-color="${mix(robe, '#3a2a18', 0.25)}"/>
        <stop offset="70%" stop-color="${mix(robe, '#120c08', 0.55)}"/>
        <stop offset="100%" stop-color="#0c0806"/>
      </radialGradient>
      <linearGradient id="${pid}-robe" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mix(robe, '#fff', 0.18)}"/>
        <stop offset="45%" stop-color="${robe}"/>
        <stop offset="100%" stop-color="${mix(robe, '#0a0604', 0.35)}"/>
      </linearGradient>
      <radialGradient id="${pid}-skin" cx="38%" cy="32%" r="70%">
        <stop offset="0%" stop-color="${highlight}"/>
        <stop offset="55%" stop-color="${skin}"/>
        <stop offset="100%" stop-color="${shadow}"/>
      </radialGradient>
      <linearGradient id="${pid}-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mix(accent, '#f0e0b0', 0.35)}"/>
        <stop offset="40%" stop-color="#4a4a46"/>
        <stop offset="100%" stop-color="#1a1a18"/>
      </linearGradient>
      <linearGradient id="${pid}-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f0e0a8"/>
        <stop offset="50%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="#6a5018"/>
      </linearGradient>
      <radialGradient id="${pid}-glow" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stop-color="#fff8e8" stop-opacity=".16"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="160" height="192" fill="url(#${pid}-bg)"/>
    <ellipse cx="80" cy="70" rx="54" ry="40" fill="url(#${pid}-glow)"/>
    ${backHair}
    <path d="M28 192 L40 136 Q80 118 120 136 L132 192 Z" fill="url(#${pid}-robe)"/>
    ${armor}
    <ellipse cx="80" cy="132" rx="16" ry="12" fill="url(#${pid}-skin)"/>
    <ellipse cx="52" cy="96" rx="7" ry="12" fill="url(#${pid}-skin)"/>
    <ellipse cx="108" cy="96" rx="7" ry="12" fill="url(#${pid}-skin)"/>
    <ellipse cx="80" cy="92" rx="${28 + (h % 5)}" ry="42" fill="url(#${pid}-skin)"/>
    <ellipse cx="68" cy="100" rx="10" ry="8" fill="${mix(skin, '#c06050', 0.22)}" opacity="${female ? 0.28 : 0.12}"/>
    <ellipse cx="92" cy="100" rx="10" ry="8" fill="${mix(skin, '#c06050', 0.22)}" opacity="${female ? 0.28 : 0.12}"/>
    ${bangs}
    ${hats[hat] || ''}
    <path d="M${lx - 10} ${browY} Q${lx} ${browY - 6} ${lx + 11} ${browY + (eyes === 'cunning' ? 2 : 0)}" fill="none" stroke="#1a120c" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M${rx - 11} ${browY + (eyes === 'cunning' ? 2 : 0)} Q${rx} ${browY - 6} ${rx + 10} ${browY}" fill="none" stroke="#1a120c" stroke-width="2.3" stroke-linecap="round"/>
    <ellipse cx="${lx}" cy="${ey}" rx="8.2" ry="${eyeOpen}" fill="#f4efe6"/>
    <ellipse cx="${rx}" cy="${ey}" rx="8.2" ry="${eyeOpen}" fill="#f4efe6"/>
    <path d="M${lx - 8} ${ey - 1} Q${lx} ${ey - eyeOpen - 1} ${lx + 8} ${ey - 1}" fill="none" stroke="#2a1c14" stroke-width="1.5"/>
    <path d="M${rx - 8} ${ey - 1} Q${rx} ${ey - eyeOpen - 1} ${rx + 8} ${ey - 1}" fill="none" stroke="#2a1c14" stroke-width="1.5"/>
    <ellipse cx="${lx}" cy="${ey + 0.6}" rx="4.1" ry="4.6" fill="#3a2414"/>
    <ellipse cx="${rx}" cy="${ey + 0.6}" rx="4.1" ry="4.6" fill="#3a2414"/>
    <ellipse cx="${lx}" cy="${ey + 0.8}" rx="2.2" ry="2.5" fill="#120c08"/>
    <ellipse cx="${rx}" cy="${ey + 0.8}" rx="2.2" ry="2.5" fill="#120c08"/>
    <circle cx="${lx - 1.4}" cy="${ey - 1.2}" r="1.15" fill="#fff"/>
    <circle cx="${rx - 1.4}" cy="${ey - 1.2}" r="1.15" fill="#fff"/>
    <path d="M80 92 L76 104 Q80 108 84 104 Z" fill="${shadow}" opacity=".5"/>
    <path d="M80 94 L79 104" stroke="${highlight}" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>
    <path d="M74 116 Q80 ${eyes === 'kind' ? 124 : eyes === 'fierce' ? 118 : 120} 86 116" fill="none" stroke="${lip}" stroke-width="2" stroke-linecap="round"/>
    <path d="M76 117 Q80 121 84 117" fill="${lip}" opacity=".35"/>
    ${mustache}
    ${beardPath || ''}
    ${fan}
    <rect x="5" y="5" width="150" height="182" fill="none" stroke="${accent}" stroke-width="2.4" opacity=".7"/>
    <rect x="10" y="10" width="140" height="172" fill="none" stroke="${accent}" stroke-width=".8" opacity=".28"/>
  `;
}

let portraitSeq = 0;

export function portraitSvg(general, opts = {}) {
  const g = general || { id: 'unknown', name: '?', gender: 'm', war: 50, int: 50 };
  const look = lookFor({ ...g, age: opts.age ?? g.age });
  const pid = `p${uid(g.id)}_${opts.nid || 0}`;
  return `<svg class="portrait-svg" viewBox="0 0 160 192" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(g.name || '장수')}" shape-rendering="geometricPrecision">
    ${portraitInner(g, look, pid)}
  </svg>`;
}

export function portraitHtml(general, opts = {}) {
  portraitSeq += 1;
  const size = opts.size || 'md';
  const extra = opts.dead ? ' is-dead' : '';
  return `<div class="portrait ${size}${extra}" title="${esc(general?.name || '')}">${portraitSvg(general, { ...opts, nid: portraitSeq })}</div>`;
}

function itemSvg(it) {
  const id = it?.id || 'item';
  const rare = it?.rare;
  const bg = rare ? '#3a2a12' : '#24180e';
  const rim = rare ? '#e8d49a' : '#c4a35a';
  const body = ITEM_DRAW[id] || `<text x="32" y="38" text-anchor="middle" fill="${rim}" font-size="18" font-family="serif">${esc(it?.icon || '物')}</text>`;
  return `<svg class="item-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(it?.name || '아이템')}">
    <rect width="64" height="64" fill="${bg}"/>
    <rect x="2" y="2" width="60" height="60" fill="none" stroke="${rim}" stroke-width="1.4"/>
    ${body}
  </svg>`;
}

const ITEM_DRAW = {
  gold_bag: `<ellipse cx="32" cy="40" rx="14" ry="12" fill="#c4a227"/><path d="M22 32 Q32 18 42 32" fill="#c4a227"/><path d="M26 24 Q32 16 38 24" fill="none" stroke="#e8d49a" stroke-width="2"/><circle cx="32" cy="40" r="5" fill="#e8d49a"/>`,
  grain_sack: `<path d="M18 24 H46 L44 52 H20 Z" fill="#c4b49a"/><path d="M18 24 Q32 16 46 24" fill="#a89070"/><path d="M24 36 L40 36 M24 42 L38 42" stroke="#6a5438" stroke-width="1.4"/>`,
  draft_order: `<rect x="22" y="10" width="8" height="44" fill="#6a4a28"/><path d="M30 14 L52 20 L48 36 L30 30 Z" fill="#9e1b1b"/><path d="M34 18 L46 22" stroke="#e8d49a" stroke-width="1.2"/>`,
  farm_guide: `<path d="M32 50 L32 22" stroke="#6a4a28" stroke-width="3"/><path d="M32 28 Q18 20 20 32 Q28 28 32 34" fill="#3d6b5a"/><path d="M32 26 Q46 16 46 30 Q38 26 32 32" fill="#4a7a62"/><circle cx="32" cy="20" r="4" fill="#c4a227"/>`,
  trade_secret: `<rect x="14" y="22" width="36" height="24" rx="2" fill="#8a6a3a"/><path d="M18 30 H46 M18 38 H46" stroke="#e8dcc8" stroke-width="1.5"/><circle cx="22" cy="30" r="2" fill="#1a1208"/><circle cx="30" cy="38" r="2" fill="#1a1208"/>`,
  wall_blueprint: `<rect x="12" y="28" width="40" height="22" fill="#6a5438"/><rect x="16" y="18" width="10" height="16" fill="#8a6e48"/><rect x="28" y="14" width="12" height="20" fill="#8a6e48"/><rect x="42" y="20" width="8" height="14" fill="#8a6e48"/><path d="M12 28 H52" stroke="#c4a35a" stroke-width="1.5"/>`,
  calm_pill: `<ellipse cx="32" cy="34" rx="12" ry="10" fill="#9e1b1b"/><ellipse cx="32" cy="32" rx="8" ry="6" fill="#c44"/><ellipse cx="28" cy="30" rx="3" ry="2" fill="#e8dcc8" opacity=".5"/>`,
  silk_gift: `<path d="M14 28 Q32 18 50 28 L48 44 Q32 52 16 44 Z" fill="#9b2226"/><path d="M32 20 V48" stroke="#e8d49a" stroke-width="2"/><circle cx="32" cy="20" r="4" fill="#c4a227"/>`,
  wine_feast: `<path d="M22 18 H42 L38 36 Q32 46 26 36 Z" fill="#6e1010"/><rect x="28" y="44" width="8" height="6" fill="#6a4a28"/><ellipse cx="32" cy="18" rx="10" ry="4" fill="#c4a227"/><path d="M24 24 H40" stroke="#e8d49a" stroke-width="1" opacity=".5"/>`,
  famous_tea: `<ellipse cx="32" cy="40" rx="14" ry="6" fill="#3d6b5a"/><path d="M18 40 Q18 24 32 22 Q46 24 46 40" fill="#4a7a62"/><path d="M46 30 Q56 28 54 38 Q48 36 46 34" fill="none" stroke="#c4a35a" stroke-width="2"/>`,
  jade_pendant: `<circle cx="32" cy="36" r="14" fill="#3d6b5a"/><circle cx="32" cy="36" r="6" fill="#1a1208"/><circle cx="32" cy="36" r="10" fill="none" stroke="#8fcaa8" stroke-width="2"/><rect x="30" y="12" width="4" height="10" fill="#c4a35a"/>`,
  gold_ornament: `<circle cx="32" cy="34" r="12" fill="#c4a227"/><path d="M32 16 L36 28 L48 28 L38 36 L42 48 L32 40 L22 48 L26 36 L16 28 L28 28 Z" fill="#e8d49a"/>`,
  pearl_box: `<rect x="14" y="28" width="36" height="20" rx="2" fill="#6a4a28"/><rect x="14" y="22" width="36" height="10" fill="#8a6a3a"/><circle cx="24" cy="38" r="4" fill="#e8dcc8"/><circle cx="32" cy="40" r="4.5" fill="#f4efe4"/><circle cx="41" cy="38" r="4" fill="#e8dcc8"/>`,
  war_manual: `<rect x="16" y="14" width="32" height="40" fill="#6e1010"/><rect x="20" y="18" width="24" height="32" fill="#e8dcc8"/><path d="M24 26 H40 M24 32 H38 M24 38 H36" stroke="#3a2a18" stroke-width="1.4"/>`,
  blade_oil: `<path d="M28 12 L36 12 L34 28 L44 48 L20 48 L30 28 Z" fill="#8a9aaa"/><ellipse cx="32" cy="50" rx="10" ry="4" fill="#c4a227"/><rect x="26" y="8" width="12" height="6" fill="#6a4a28"/>`,
  wisdom_scroll: `<path d="M14 20 Q18 16 50 16 L48 48 Q16 50 16 22 Z" fill="#e8dcc8"/><circle cx="16" cy="20" r="4" fill="#6a4a28"/><circle cx="50" cy="44" r="4" fill="#6a4a28"/><path d="M24 26 H42 M24 34 H40" stroke="#5a4030" stroke-width="1.2"/>`,
  fire_arrow: `<path d="M12 44 L44 20" stroke="#c4b49a" stroke-width="3"/><path d="M44 20 L52 14 L48 24 Z" fill="#8a9aaa"/><path d="M16 48 L10 54 L20 50" fill="#8a6a3a"/><path d="M40 16 Q48 8 54 18" fill="#9e1b1b"/><path d="M42 14 Q50 6 56 16" fill="#e07020"/>`,
  tiger_tally: `<path d="M18 40 Q16 22 32 16 Q48 22 46 40 Q40 52 32 54 Q24 52 18 40 Z" fill="#c4a227"/><ellipse cx="24" cy="30" rx="3" ry="2" fill="#1a1208"/><ellipse cx="40" cy="30" rx="3" ry="2" fill="#1a1208"/><path d="M26 40 Q32 44 38 40" fill="none" stroke="#1a1208" stroke-width="1.5"/>`,
  command_drum: `<ellipse cx="32" cy="42" rx="18" ry="10" fill="#6a4a28"/><ellipse cx="32" cy="28" rx="18" ry="10" fill="#9e1b1b"/><ellipse cx="32" cy="28" rx="12" ry="6" fill="#c44"/><path d="M14 28 V42 M50 28 V42" stroke="#c4a35a" stroke-width="2"/>`,
  great_banner: `<rect x="18" y="10" width="5" height="46" fill="#6a4a28"/><path d="M23 12 L52 18 L48 36 L23 32 Z" fill="#9e1b1b"/><path d="M28 16 L44 20" stroke="#e8d49a" stroke-width="1.5"/>`,
  medicine_book: `<rect x="16" y="14" width="32" height="40" fill="#3d6b5a"/><rect x="20" y="18" width="24" height="32" fill="#e8dcc8"/><path d="M32 24 V44 M24 34 H40" stroke="#9e1b1b" stroke-width="2"/>`,
  red_hare: `<ellipse cx="36" cy="40" rx="16" ry="10" fill="#9e1b1b"/><ellipse cx="50" cy="32" rx="8" ry="7" fill="#9e1b1b"/><path d="M54 28 L60 22" stroke="#1a1208" stroke-width="2"/><path d="M22 46 L16 56 M28 48 L26 58 M42 48 L44 58 M48 46 L54 56" stroke="#6e1010" stroke-width="3"/>`,
  twin_swords: `<path d="M18 48 L30 14" stroke="#c4b49a" stroke-width="3"/><path d="M46 48 L34 14" stroke="#8a9aaa" stroke-width="3"/><rect x="16" y="46" width="8" height="6" fill="#c4a227"/><rect x="40" y="46" width="8" height="6" fill="#c4a227"/>`,
  green_dragon: `<path d="M16 50 L48 14" stroke="#1f6b4a" stroke-width="4"/><path d="M48 14 L56 10 L52 20 Z" fill="#c4a227"/><path d="M20 46 Q12 40 18 34" fill="none" stroke="#1f6b4a" stroke-width="3"/><rect x="14" y="48" width="10" height="6" fill="#6a4a28"/>`,
  serpent_spear: `<path d="M18 52 L46 16" stroke="#8a9aaa" stroke-width="3"/><path d="M40 12 Q52 8 50 20 Q44 16 46 22" fill="none" stroke="#3d6b5a" stroke-width="2.4"/><rect x="14" y="50" width="10" height="6" fill="#6a4a28"/>`,
  sky_halberd: `<path d="M20 52 L46 16" stroke="#8a9aaa" stroke-width="3"/><path d="M36 12 L56 8 L50 22 L40 18" fill="#c4a227"/><path d="M42 20 Q58 28 48 34" fill="none" stroke="#c4a227" stroke-width="2.5"/><rect x="16" y="50" width="10" height="6" fill="#6a4a28"/>`,
  yitian_blade: `<path d="M20 50 L46 14" stroke="#8a9aaa" stroke-width="3.2"/><path d="M46 14 L54 10 L50 20 Z" fill="#c4a227"/><rect x="16" y="48" width="12" height="7" fill="#2c3d55"/><path d="M28 22 L40 28" stroke="#e8d49a" stroke-width="1"/>`,
  blue_steel: `<path d="M20 50 L48 14" stroke="#7aa0c4" stroke-width="3.2"/><path d="M48 14 L56 10 L52 20 Z" fill="#cfd6dc"/><rect x="16" y="48" width="12" height="7" fill="#3d5a80"/>`,
  wind_bow: `<path d="M18 16 Q8 32 18 48" fill="none" stroke="#8a6a3a" stroke-width="3"/><path d="M18 16 L46 32 L18 48" fill="none" stroke="#e8dcc8" stroke-width="1.4"/><path d="M46 32 L56 28" stroke="#c4b49a" stroke-width="2"/>`,
  iron_flute: `<rect x="12" y="28" width="42" height="8" rx="4" fill="#4a4a48"/><circle cx="20" cy="32" r="1.4" fill="#1a1208"/><circle cx="28" cy="32" r="1.4" fill="#1a1208"/><circle cx="36" cy="32" r="1.4" fill="#1a1208"/><circle cx="44" cy="32" r="1.4" fill="#1a1208"/>`,
  feather_fan: `<path d="M18 44 L32 14 L50 40 Q32 52 18 44" fill="#e8dcc8" stroke="#3d6b5a" stroke-width="1.2"/><path d="M32 14 L28 44 M32 14 L36 44 M32 14 L22 40 M32 14 L42 40" stroke="#3d6b5a" stroke-width=".7"/><rect x="28" y="42" width="8" height="10" fill="#6a4a28"/>`,
  dual_halberd: `<path d="M16 50 L28 14" stroke="#8a9aaa" stroke-width="2.6"/><path d="M48 50 L36 14" stroke="#8a9aaa" stroke-width="2.6"/><path d="M24 12 L32 8 L30 18" fill="#6e1010"/><path d="M40 12 L32 8 L34 18" fill="#6e1010"/>`,
  tiger_mace: `<path d="M22 50 L40 18" stroke="#6a4a28" stroke-width="4"/><circle cx="44" cy="16" r="10" fill="#8a6a3a"/><circle cx="44" cy="16" r="6" fill="#c4a227"/><path d="M40 10 L48 8 M50 14 L54 18" stroke="#1a1208" stroke-width="1.5"/>`,
  black_pommel: `<path d="M18 50 L46 14" stroke="#3a3a38" stroke-width="3.4"/><path d="M46 14 L54 10 L50 20 Z" fill="#c4a227"/><rect x="14" y="48" width="12" height="7" fill="#1a1208"/><circle cx="32" cy="32" r="2" fill="#e8d49a"/>`,
};

export function itemIconHtml(item) {
  return `<div class="item-icon" title="${esc(item?.name || '')}">${itemSvg(item)}</div>`;
}
