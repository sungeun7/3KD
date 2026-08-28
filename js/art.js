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
  const eyeY = 42;
  const brow = eyes === 'fierce' ? -3 : eyes === 'kind' ? 2 : eyes === 'cunning' ? -1 : 0;
  const eyeW = eyes === 'fierce' ? 5.2 : 4.6;
  const mouthY = 54;
  const mouth = eyes === 'fierce' ? `M 35 ${mouthY} Q 40 ${mouthY + 1} 45 ${mouthY}` : eyes === 'kind' ? `M 35 ${mouthY} Q 40 ${mouthY + 4} 45 ${mouthY}` : `M 36 ${mouthY} L 44 ${mouthY}`;
  const faceW = 22 + (h % 5);
  const cheek = female ? 0.6 : 0;
  const shadow = mix(skin, '#6a4030', 0.35);

  const beardPath = {
    none: '',
    short: `<path d="M34 56 Q40 64 46 56 Q40 60 34 56" fill="${hair}"/>`,
    neat: `<path d="M33 55 Q40 72 47 55 Q40 62 33 55" fill="${hair}"/>`,
    long: `<path d="M32 54 Q40 86 48 54 Q40 68 32 54" fill="${hair}"/><path d="M38 56 Q40 90 42 56" fill="${hair}" opacity=".85"/>`,
    wild: `<path d="M30 54 Q28 70 40 74 Q52 70 50 54 Q40 66 30 54" fill="${hair}"/>`,
  }[beard];

  const hats = {
    none: female
      ? `<ellipse cx="40" cy="26" rx="16" ry="10" fill="${hair}"/><path d="M24 30 Q18 48 22 62" fill="${hair}"/><path d="M56 30 Q62 48 58 62" fill="${hair}"/>`
      : `<ellipse cx="40" cy="24" rx="15" ry="9" fill="${hair}"/><ellipse cx="40" cy="16" rx="5" ry="5" fill="${hair}"/>`,
    bun: `<ellipse cx="40" cy="24" rx="16" ry="10" fill="${hair}"/><path d="M24 28 Q16 50 22 66" fill="${hair}"/><path d="M56 28 Q64 50 58 66" fill="${hair}"/><ellipse cx="40" cy="14" rx="7" ry="6" fill="${hair}"/><circle cx="40" cy="12" r="2" fill="${accent}"/>`,
    flower: `<ellipse cx="40" cy="24" rx="16" ry="10" fill="${hair}"/><path d="M24 28 Q16 52 22 68" fill="${hair}"/><path d="M56 28 Q64 52 58 68" fill="${hair}"/><circle cx="56" cy="22" r="4.5" fill="${accent}"/><circle cx="54" cy="20" r="2" fill="#f4e4c8"/>`,
    helm: `<path d="M22 28 Q40 8 58 28 L56 34 Q40 22 24 34 Z" fill="#4a4a48" stroke="${accent}" stroke-width="1.2"/><rect x="22" y="30" width="36" height="6" rx="1" fill="#2a2a28"/><path d="M38 10 L40 4 L42 10" fill="${accent}"/>`,
    cap: `<path d="M24 28 Q40 12 56 28 L54 32 Q40 20 26 32 Z" fill="#2a2018" stroke="${accent}" stroke-width="1"/><rect x="30" y="26" width="20" height="5" fill="${accent}" opacity=".7"/>`,
    scholar: `<path d="M26 26 Q40 10 54 26 L52 32 H28 Z" fill="#2a241c" stroke="${accent}" stroke-width="1"/><rect x="36" y="8" width="8" height="10" fill="#1a1612"/><rect x="34" y="6" width="12" height="3" fill="${accent}"/>`,
    guan: `<path d="M22 26 Q40 8 58 26 L55 34 Q40 20 25 34 Z" fill="#1f5c3a" stroke="${accent}" stroke-width="1.4"/><rect x="28" y="24" width="24" height="6" fill="#163d28"/>`,
    crown: `<path d="M22 28 L26 16 L32 24 L40 12 L48 24 L54 16 L58 28 Z" fill="${accent}" stroke="#6e1010" stroke-width="1"/><rect x="24" y="28" width="32" height="5" fill="${robe}"/>`,
    plume: `<path d="M22 28 Q40 8 58 28 L56 34 Q40 22 24 34 Z" fill="#6a5428" stroke="${accent}" stroke-width="1.2"/><path d="M40 8 Q28 -2 24 10" fill="none" stroke="#c9a227" stroke-width="2"/><path d="M40 8 Q52 -2 56 10" fill="none" stroke="#c9a227" stroke-width="2"/>`,
    turban: `<ellipse cx="40" cy="22" rx="18" ry="12" fill="#c4a227"/><path d="M22 24 Q40 30 58 24" fill="none" stroke="#6e1010" stroke-width="2"/>`,
    wild: `<path d="M20 32 Q18 12 32 18 Q40 6 48 18 Q62 12 60 32 Q40 22 20 32" fill="${hair}"/>`,
  };

  const armorLine =
    (g.war ?? 50) >= 80
      ? `<path d="M22 78 L28 70 L52 70 L58 78" fill="none" stroke="${accent}" stroke-width="1.4"/><path d="M32 72 L40 86 L48 72" fill="none" stroke="${accent}" stroke-width="1"/>`
      : `<path d="M26 76 Q40 82 54 76" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".7"/>`;

  const fan = acc === 'fan' ? `<g transform="translate(58 58) rotate(-18)"><path d="M0 0 L12 -16 L20 -6 L8 6 Z" fill="#e8dcc8" stroke="#3d6b5a" stroke-width="1"/><path d="M2 0 L14 -14" stroke="#3d6b5a" stroke-width=".6"/><path d="M4 2 L16 -10" stroke="#3d6b5a" stroke-width=".6"/></g>` : '';

  return `
    <defs>
      <linearGradient id="${pid}-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mix(robe, '#1a1208', 0.45)}"/>
        <stop offset="100%" stop-color="#1a1208"/>
      </linearGradient>
      <linearGradient id="${pid}-robe" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mix(robe, '#fff', 0.12)}"/>
        <stop offset="100%" stop-color="${robe}"/>
      </linearGradient>
    </defs>
    <rect width="80" height="96" fill="url(#${pid}-bg)"/>
    <rect x="2" y="2" width="76" height="92" fill="none" stroke="${accent}" stroke-width="1.4" opacity=".75"/>
    <rect x="5" y="5" width="70" height="86" fill="none" stroke="${accent}" stroke-width=".5" opacity=".35"/>
    <ellipse cx="40" cy="86" rx="26" ry="10" fill="url(#${pid}-robe)"/>
    <path d="M16 96 L22 70 Q40 62 58 70 L64 96 Z" fill="url(#${pid}-robe)"/>
    ${armorLine}
    <ellipse cx="40" cy="70" rx="8" ry="6" fill="${skin}"/>
    <ellipse cx="40" cy="44" rx="${faceW / 2 + cheek}" ry="20" fill="${skin}"/>
    <ellipse cx="28" cy="48" rx="4" ry="5" fill="${shadow}" opacity=".25"/>
    <ellipse cx="52" cy="48" rx="4" ry="5" fill="${shadow}" opacity=".25"/>
    ${hats[hat] || hats.none}
    <path d="M${40 - eyeW * 2} ${eyeY + brow} Q${40 - eyeW} ${eyeY - 3 + brow} ${40 - 1} ${eyeY + brow}" fill="none" stroke="#2a1c14" stroke-width="1.3"/>
    <path d="M${40 + 1} ${eyeY + brow} Q${40 + eyeW} ${eyeY - 3 + brow} ${40 + eyeW * 2} ${eyeY + brow}" fill="none" stroke="#2a1c14" stroke-width="1.3"/>
    <ellipse cx="${40 - 7}" cy="${eyeY + 2}" rx="2.1" ry="2.4" fill="#1a1208"/>
    <ellipse cx="${40 + 7}" cy="${eyeY + 2}" rx="2.1" ry="2.4" fill="#1a1208"/>
    <circle cx="${40 - 6.4}" cy="${eyeY + 1.4}" r=".6" fill="#f4e8d8"/>
    <circle cx="${40 + 7.6}" cy="${eyeY + 1.4}" r=".6" fill="#f4e8d8"/>
    <path d="M40 46 L38 51 L42 51 Z" fill="${shadow}" opacity=".55"/>
    <path d="${mouth}" fill="none" stroke="#8a5040" stroke-width="1.2" stroke-linecap="round"/>
    ${beardPath || ''}
    ${fan}
  `;
}

let portraitSeq = 0;

export function portraitSvg(general, opts = {}) {
  const g = general || { id: 'unknown', name: '?', gender: 'm', war: 50, int: 50 };
  const look = lookFor({ ...g, age: opts.age ?? g.age });
  const pid = `p${uid(g.id)}_${opts.nid || 0}`;
  return `<svg class="portrait-svg" viewBox="0 0 80 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(g.name || '장수')}">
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
