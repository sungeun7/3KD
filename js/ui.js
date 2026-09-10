/** UI 렌더링 & 상호작용 */

function face(g, size = 'md') {
  if (!g) return '';
  try {
    return portraitHtml(g, {
      size,
      age: game.state && g.birthYear ? game.getAge(g) : undefined,
      dead: g.alive === false,
    });
  } catch (err) {
    console.error('portrait fail', g.id, err);
    return `<div class="portrait ${size} fallback" title="${escapeHtml(g.name || '')}">${escapeHtml(
      (g.name || '?').slice(0, 1)
    )}</div>`;
  }
}

const game = new Game();
let pendingBattle = null;
let pendingStories = [];
let selectedFactionForPrologue = null;
let selectedEraId = DEFAULT_ERA;
const DIFF_STORAGE_KEY = 'sk3k-difficulty';

function loadDifficultyId() {
  try {
    const v = localStorage.getItem(DIFF_STORAGE_KEY);
    if (v && DIFFICULTIES[v]) return v;
  } catch (_) {
    /* ignore */
  }
  return DEFAULT_DIFFICULTY;
}

function saveDifficultyId(id) {
  try {
    localStorage.setItem(DIFF_STORAGE_KEY, id);
  } catch (_) {
    /* ignore */
  }
}

let selectedDifficultyId = loadDifficultyId();

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function syncMuteUI() {
  const muted = SFX.isMuted();
  const titleBtn = $('#btn-mute');
  if (titleBtn) {
    titleBtn.textContent = muted ? '소리 켜기' : '소리 끄기';
    titleBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }
  const hudBtn = $('#btn-mute-hud');
  if (hudBtn) {
    hudBtn.textContent = muted ? '×♪' : '♪';
    hudBtn.classList.toggle('is-muted', muted);
    hudBtn.title = muted ? '소리 켜기' : '소리 끄기';
  }
}

function toggleMute() {
  SFX.unlock();
  SFX.toggleMute();
  syncMuteUI();
  if (!SFX.isMuted()) SFX.click();
}

function showScreen(id) {
  $$('.screen').forEach((s) => s.classList.remove('active'));
  $(`#screen-${id}`).classList.add('active');
}

function toast(msg, { silent = false } = {}) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  el.classList.add('show');
  if (!silent) SFX.toast();
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    el.classList.remove('show');
    el.hidden = true;
  }, 2200);
}

function openModal(title, bodyHtml, actions) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = bodyHtml;
  const act = $('#modal-actions');
  act.innerHTML = '';
  actions.forEach((a) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn ${a.primary ? 'btn-primary' : 'btn-ghost'}`;
    btn.textContent = a.label;
    btn.addEventListener('click', () => {
      SFX.click();
      if (a.close !== false) closeModal();
      a.onClick?.();
    });
    act.appendChild(btn);
  });
  SFX.open();
  $('#modal').hidden = false;
}

function closeModal() {
  if (!$('#modal').hidden) SFX.close();
  $('#modal').hidden = true;
}

/** 금 / 아이템 선물 선택 */
function showGiftModal(generalId, cityId = null, onDone = null, onCancel = null) {
  const g = game.getGeneral(generalId);
  if (!g || !g.alive) {
    SFX.error();
    toast('장수를 찾을 수 없습니다.');
    return;
  }
  const items = game.giftableInventory();
  const goldOpt = `<label class="gift-opt">
      <input type="radio" name="gift-choice" value="gold" checked />
      <span><b>금 ${AFFINITY.giftCost}</b>
        <small>충+${AFFINITY.giftLoyalty} · 관+${AFFINITY.giftFavor}</small>
      </span>
    </label>`;
  const itemOpts = items
    .map(
      (it) => `<label class="gift-opt">
      <input type="radio" name="gift-choice" value="${it.id}" />
      ${itemIconHtml(it)}
      <span><b>${escapeHtml(it.name)}</b> ×${it.count}
        <small>충+${it.gift.loyalty} · 관+${it.gift.favor}</small>
      </span>
    </label>`
    )
    .join('');

  openModal(
    `${escapeHtml(g.name)}에게 선물`,
    `<div class="gift-head">${face(g)}<p class="hint">금 또는 보유 아이템으로 선물합니다. 아이템마다 충성·관심 상승량이 다릅니다. (재야·포로는 충성 절반, 적장은 관심↑·충성↓)</p></div>
     <div class="gift-choices">${goldOpt}${itemOpts || '<p class="hint">보유한 선물 아이템 없음 — 시장에서 구입하세요.</p>'}</div>
     <p class="hint">현재 충${g.loyalty ?? 70} · 관${g.favor ?? 30}</p>`,
    [
      { label: '취소', onClick: () => onCancel?.() },
      {
        label: '선물',
        primary: true,
        close: false,
        onClick: () => {
          const picked = document.querySelector('input[name="gift-choice"]:checked')?.value;
          const itemId = !picked || picked === 'gold' ? null : picked;
          const r = game.giftGeneral(generalId, { cityId, itemId });
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
            return;
          }
          closeModal();
          SFX.useItem();
          toast(r.msg, { silent: true });
          updateHud();
          onDone?.();
        },
      },
    ]
  );
}

function factionView(fid) {
  return resolveFaction(fid, game.state?.eraId || selectedEraId) || FACTIONS[fid];
}

function ownerColor(owner) {
  if (owner === 'neutral' || !owner) return '#6b6358';
  return factionView(owner)?.color || '#6b6358';
}

function livingRulerName(fid) {
  if (!fid || fid === 'neutral' || fid === 'free') return '';
  const f = factionView(fid);
  if (game?.state) {
    if (fid === game.state.playerFaction) {
      return game.getRulerGeneral()?.name || game.state.rulerName || f?.ruler || f?.name || '';
    }
    const g = game.findFactionRulerGeneral?.(fid);
    if (g?.name) return g.name;
  }
  return f?.ruler || f?.name || '';
}

function ownerName(owner) {
  if (owner === 'neutral' || !owner) return '중립';
  if (owner === 'free') return '재야';
  const f = factionView(owner);
  const fname = f?.name;
  if (fname === '위' || fname === '촉' || fname === '오') return fname;
  return livingRulerName(owner) || fname || owner;
}

function sideLabel(g) {
  if (g.faction === 'free' || !FACTIONS[g.faction]) {
    return g.captive ? '포로' : '재야';
  }
  return ownerName(g.faction);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function genderTag(g) {
  const female = game.isFemale(g);
  return `<small class="tag-gender ${female ? 'is-f' : 'is-m'}">${female ? '여' : '남'}</small>`;
}

/* —— 스토리 —— */
function renderLoreScreen() {
  SFX.story();
  const box = $('#story-scroll');
  box.innerHTML = `
    <article class="story-block">
      <h3>후한 말 · 군웅할거</h3>
      ${LORE.prologue.map((p) => `<p>${p}</p>`).join('')}
    </article>
    ${Object.keys(FACTIONS)
      .filter((fid) => FACTION_STORIES[fid])
      .map((fid) => {
        const f = FACTIONS[fid];
        const s = FACTION_STORIES[fid];
        return `
        <article class="story-block" style="--f:${f.color}">
          <h3>${s.title}</h3>
          ${s.opening.map((p) => `<p>${p}</p>`).join('')}
        </article>`;
      })
      .join('')}
    <article class="story-block">
      <h3>플레이 목표</h3>
      <p>성을 내정하고 장수를 모으며 출병하여, 대륙의 모든 성을 점령하면 천하통일입니다.</p>
      <p>장수 일람에서 신규 장수를 직접 등용할 수도 있습니다.</p>
    </article>
  `;
  showScreen('story');
}

function showPrologue(factionId) {
  SFX.select();
  selectedFactionForPrologue = factionId;
  const f = factionView(factionId);
  const s = FACTION_STORIES[factionId] || {
    title: `${f.name} · ${f.ruler}`,
    opening: [f.desc, f.motto, '난세에서 천하를 통일하라.'],
  };
  const era = ERAS[selectedEraId] || ERAS[DEFAULT_ERA];
  const diff = getDifficulty(selectedDifficultyId);
  $('#prologue-tag').textContent =
    f.name && f.ruler && f.name !== f.ruler
      ? `${era.name} · ${diff.name} · ${f.name} · ${f.ruler}`
      : `${era.name} · ${diff.name} · ${f.ruler || f.name}`;
  $('#prologue-tag').style.color = f.color;
  $('#prologue-title').textContent = s.title;
  $('#prologue-text').innerHTML =
    `<p class="hint">${era.year}년 · ${escapeHtml(era.blurb)}</p>` +
    `<p class="hint">난이도 ${escapeHtml(diff.name)} — ${escapeHtml(diff.blurb)}</p>` +
    s.opening.map((p) => `<p>${p}</p>`).join('');
  showScreen('prologue');
}

function beginCampaign() {
  const fid = selectedFactionForPrologue;
  if (!fid) return;
  SFX.start();
  game.start(fid, selectedEraId, selectedDifficultyId);
  renderMap();
  updateHud();
  showScreen('map');
  const f = factionView(fid);
  const diff = getDifficulty(selectedDifficultyId);
  toast(`${f.ruler} — ${ERAS[selectedEraId]?.name || ''} · ${diff.name} 출정!`, { silent: true });
}

/* —— 타이틀 / 시대 / 세력 —— */
function renderEras() {
  const list = $('#era-list');
  if (!list) return;
  list.innerHTML = '';
  Object.values(ERAS).forEach((era) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'faction-card era-card';
    card.innerHTML = `
      <span class="faction-seal era-seal">${era.year}</span>
      <div>
        <strong>${escapeHtml(era.name)}</strong>
        <em>${era.year}년</em>
        <p>${escapeHtml(era.blurb)}</p>
      </div>
    `;
    card.addEventListener('click', () => {
      SFX.select();
      selectedEraId = era.id;
      renderDifficulties();
      showScreen('difficulty');
    });
    list.appendChild(card);
  });
}

function renderDifficulties() {
  const list = $('#difficulty-list');
  if (!list) return;
  list.innerHTML = '';
  DIFFICULTY_ORDER.forEach((id) => {
    const d = DIFFICULTIES[id];
    if (!d) return;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `faction-card era-card diff-card${id === selectedDifficultyId ? ' is-selected' : ''}`;
    card.dataset.diff = d.id;
    card.setAttribute('aria-pressed', id === selectedDifficultyId ? 'true' : 'false');
    card.innerHTML = `
      <span class="faction-seal era-seal diff-seal">${escapeHtml(d.name)}</span>
      <div>
        <strong>${escapeHtml(d.tag)}</strong>
        <em>${id === selectedDifficultyId ? '최근 선택' : '난이도'}</em>
        <p>${escapeHtml(d.blurb)}</p>
      </div>
    `;
    card.addEventListener('click', () => {
      SFX.select();
      selectedDifficultyId = d.id;
      saveDifficultyId(d.id);
      renderFactions();
      showScreen('faction');
    });
    list.appendChild(card);
  });
}

function renderFactions() {
  const list = $('#faction-list');
  list.innerHTML = '';
  const era = ERAS[selectedEraId] || ERAS[DEFAULT_ERA];
  const hint = $('#faction-era-hint');
  const playable = eraPlayableFactions(selectedEraId);
  const diff = getDifficulty(selectedDifficultyId);
  if (hint) {
    hint.textContent = `${era.name} (${era.year}년) · ${diff.name} — 이 시대의 영토·장수 배치로 시작합니다. 선택 가능 군주 ${playable.length}명.`;
  }
  playable.forEach((fid) => {
    const f = resolveFaction(fid, selectedEraId);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'faction-card';
    card.style.setProperty('--f', f.color);
    const cities = (f.startCities || []).map((id) => CITIES[id]?.name).filter(Boolean).join('·');
    const ruler = generalByName(f.ruler);
    card.innerHTML = `
      ${ruler ? face({ ...ruler, faction: fid }, 'lg') : `<span class="faction-seal" style="background:${f.color}">${f.ruler}</span>`}
      <div>
        <strong>${f.ruler}</strong>
        <em>${f.motto}</em>
        <p>${f.desc}</p>
        <p class="hint">시작 성: ${cities || '—'}</p>
      </div>
    `;
    card.addEventListener('click', () => showPrologue(fid));
    list.appendChild(card);
  });
}

function queueStories(stories) {
  if (!stories?.length) return;
  pendingStories.push(...stories);
  if (!$('#modal').hidden) return;
  drainStories();
}

function drainStories() {
  if (!pendingStories.length) return;
  SFX.story();
  const ev = pendingStories.shift();
  openModal(
    ev.title,
    `<div class="story-event">${ev.text.map((t) => `<p>${t}</p>`).join('')}</div>`,
    [
      {
        label: pendingStories.length ? '다음' : '확인',
        primary: true,
        onClick: () => {
          if (pendingStories.length) {
            // reopen next after close
            requestAnimationFrame(() => drainStories());
          }
        },
      },
    ]
  );
}

function showStoryLog() {
  const log = game.state?.storyLog || [];
  const body =
    log.length === 0
      ? `<p class="hint">아직 진행된 이야기가 없습니다. 달을 넘기거나 주요 성을 점령하세요.</p>
         <p class="hint">
           <button type="button" class="btn btn-sm" id="m-help-inline">조작 안내</button>
           <button type="button" class="btn btn-sm" id="m-report-inline">군정 보고</button>
         </p>`
      : `<ul class="report-list">${log
          .slice()
          .reverse()
          .map((e) => `<li><b>${escapeHtml(e.title)}</b> <small>${escapeHtml(e.at)}</small></li>`)
          .join('')}</ul>
         <p class="hint">
           <button type="button" class="btn btn-sm" id="m-help-inline">조작 안내</button>
           <button type="button" class="btn btn-sm" id="m-report-inline">군정 보고</button>
         </p>`;

  openModal('이야기 기록', body, [{ label: '닫기', primary: true }]);
  requestAnimationFrame(() => {
    $('#m-help-inline')?.addEventListener('click', () => {
      closeModal();
      showHelp();
    });
    $('#m-report-inline')?.addEventListener('click', () => {
      closeModal();
      showReport();
    });
  });
}

/* —— 맵 —— */
function renderMap() {
  const svg = $('#world-map');
  const s = game.state;

  // edges
  const edges = new Set();
  Object.values(CITIES).forEach((c) => {
    c.neighbors.forEach((n) => {
      const key = [c.id, n].sort().join('|');
      edges.add(key);
    });
  });

  let lines = '';
  edges.forEach((key) => {
    const [a, b] = key.split('|');
    const ca = CITIES[a];
    const cb = CITIES[b];
    lines += `<line x1="${ca.x}" y1="${ca.y}" x2="${cb.x}" y2="${cb.y}" class="road" />`;
  });

  let nodes = '';
  Object.values(CITIES).forEach((c) => {
    const cs = s.cities[c.id];
    const isPlayer = cs.owner === s.playerFaction;
    const isAlly = !isPlayer && cs.owner && game.areAllied(s.playerFaction, cs.owner);
    const status = isPlayer ? game.cityMapStatus(c.id) : 'idle';
    const color =
      status === 'broke'
        ? '#8a8478'
        : status === 'spent'
          ? '#5c574e'
          : ownerColor(cs.owner);
    const ringColor = isAlly ? '#e8d49a' : color;
    const r = isPlayer ? 14 : 11;
    const statusClass = status !== 'idle' ? ` is-${status}` : '';
    nodes += `
      <g class="city-node ${isPlayer ? 'mine' : ''}${isAlly ? ' ally' : ''}${statusClass}" data-city="${c.id}">
        <circle cx="${c.x}" cy="${c.y}" r="${r + 4}" class="city-ring" style="stroke:${ringColor}" />
        <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${color}" class="city-dot" />
        <text x="${c.x}" y="${c.y + r + 14}" class="city-label">${c.name}</text>
      </g>
    `;
  });

  svg.innerHTML = `
    <defs>
      <linearGradient id="mapGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a3328"/>
        <stop offset="55%" stop-color="#3d4a38"/>
        <stop offset="100%" stop-color="#2c3840"/>
      </linearGradient>
      <filter id="soft">
        <feGaussianBlur stdDeviation="0.5"/>
      </filter>
    </defs>
    <rect width="360" height="480" fill="url(#mapGrad)"/>
    <path d="M40,200 Q80,180 100,220 T160,260 T200,320 T280,300 T320,360" fill="none" stroke="#4a6a8a55" stroke-width="8" stroke-linecap="round"/>
    <path d="M30,100 Q90,90 120,130 T180,120 T240,90" fill="none" stroke="#5a6a5055" stroke-width="6"/>
    ${lines}
    ${nodes}
  `;

  svg.querySelectorAll('.city-node').forEach((node) => {
    node.addEventListener('click', () => {
      SFX.click();
      openCity(node.dataset.city);
    });
  });

  const legend = $('#map-legend');
  const allyMark = game.alliesOf(s.playerFaction).length
    ? `<span><i style="background:var(--gold-bright, #e8d49a)"></i>동맹</span>`
    : '';
  legend.innerHTML =
    Object.keys(FACTIONS)
      .filter((fid) => game.factionCities(fid).length > 0)
      .map((fid) => {
        const f = factionView(fid);
        const label = ownerName(fid);
        const ally = game.areAllied(s.playerFaction, fid) ? ' ·동맹' : '';
        return `<span><i style="background:${f.color}"></i>${escapeHtml(label)}(${game.factionCities(fid).length})${ally}</span>`;
      })
      .join('') +
    `<span><i style="background:#6b6358"></i>중립</span>` +
    allyMark +
    `<span><i style="background:#8a8478"></i>아군·금없음</span>` +
    `<span><i style="background:#5c574e"></i>아군·활동완료</span>`;
}

function updateHud() {
  const s = game.state;
  const f = factionView(s.playerFaction);
  const res = game.playerResources();
  $('#hud-faction').textContent = ownerName(s.playerFaction);
  $('#hud-faction').title = livingRulerName(s.playerFaction) || f.name || '';
  $('#hud-faction').style.background = f.color;
  $('#hud-turn').textContent = `${game.dateLabel()} · ${game.difficulty().name}`;
  $('#hud-gold').textContent = res.gold.toLocaleString();
  $('#hud-food').textContent = res.food.toLocaleString();
  $('#hud-troops').textContent = res.troops.toLocaleString();
}

/** 아군 인접 성으로 가는 방향 화살표 */
function renderCityExits(cityId, mine) {
  const box = $('#city-exits');
  if (!box) return;
  if (!mine) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }

  const from = CITIES[cityId];
  const allies = game
    .playerCities()
    .filter((n) => n !== cityId)
    .sort((a, b) => game.pathDistance(cityId, a) - game.pathDistance(cityId, b));
  if (!allies.length) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }

  box.hidden = false;
  const many = allies.length > 4;
  box.innerHTML = `
    <p class="city-exits-hint">아군 성 행군 (거리=개월) · 누르면 출병</p>
    <div class="city-exits-pad${many ? ' is-list' : ''}">
      ${allies
        .map((nid) => {
          const to = CITIES[nid];
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const ang = Math.atan2(dy, dx) * (180 / Math.PI);
          const months = game.travelMonths(cityId, nid);
          return `<button type="button" class="city-exit" style="--ang:${ang}deg" data-to="${nid}" aria-label="${escapeHtml(to.name)}(으)로 행군">
            <span class="city-exit-dir" aria-hidden="true">➤</span>
            <span class="city-exit-meta">
              <b>${escapeHtml(to.name)}</b>
              <small>${months}개월</small>
            </span>
          </button>`;
        })
        .join('')}
    </div>
  `;

  box.querySelectorAll('.city-exit').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.march();
      showMarchModal(cityId, btn.dataset.to);
    });
  });
}

/** 점령 성 목록 (북→남, 서→동) */
function ownedCityIds() {
  return game.playerCities().sort((a, b) => {
    const dy = (CITIES[a]?.y || 0) - (CITIES[b]?.y || 0);
    if (dy) return dy;
    return (CITIES[a]?.x || 0) - (CITIES[b]?.x || 0);
  });
}

function nextOwnedCity(fromId) {
  const owned = ownedCityIds();
  if (owned.length < 2) return null;
  const i = owned.indexOf(fromId);
  return owned[i < 0 ? 0 : (i + 1) % owned.length];
}

function toParticle(name) {
  const ch = name.charCodeAt(name.length - 1);
  if (ch < 0xac00 || ch > 0xd7a3) return `${name}으로`;
  const jong = (ch - 0xac00) % 28;
  return jong ? `${name}으로` : `${name}로`;
}

function syncCityNextButton(cityId) {
  const btn = $('#btn-city-next');
  if (!btn) return;
  const nextId = nextOwnedCity(cityId);
  if (!nextId) {
    btn.hidden = true;
    return;
  }
  const nextName = CITIES[nextId]?.name || '';
  btn.hidden = false;
  btn.title = toParticle(nextName);
  btn.setAttribute('aria-label', `다음 점령 성 ${nextName}`);
}

/* —— 성시 —— */
function openCity(cityId) {
  game.state.selectedCity = cityId;
  const c = game.getCity(cityId);
  const mine = c.owner === game.state.playerFaction;
  $('#city-name').textContent = c.name;
  $('#city-owner').textContent = ownerName(c.owner) + (game.areAllied(game.state.playerFaction, c.owner) ? ' · 동맹' : '');
  $('#city-owner').style.color = ownerColor(c.owner);
  syncCityNextButton(cityId);

  $('#city-hero').innerHTML = `
    <div class="city-banner" style="--c:${ownerColor(c.owner)}">
      <strong>${c.name}</strong>
      <span>${ownerName(c.owner)} 지배${
        game.areAllied(game.state.playerFaction, c.owner) ? ' · 동맹' : ''
      }</span>
    </div>
  `;

  renderCityExits(cityId, mine);

  const marchesHere = (game.listMarches() || []).filter(
    (m) => m.fromId === cityId || m.toId === cityId
  );
  const missionsHere = (game.listMissions() || []).filter(
    (m) => m.fromId === cityId || m.toId === cityId
  );
  const marchEl = document.createElement('div');
  marchEl.className = 'march-board';
  marchEl.hidden = !marchesHere.length && !missionsHere.length;
  if (marchesHere.length || missionsHere.length) {
    const marchLines = marchesHere
      .map((m) => {
        const names = (m.generalIds || [])
          .map((id) => game.getGeneral(id)?.name)
          .filter(Boolean)
          .join('·');
        return `<p class="march-line">${escapeHtml(CITIES[m.fromId]?.name || '?')} → ${escapeHtml(
          CITIES[m.toId]?.name || '?'
        )} · 잔여 ${m.turnsLeft}개월${names ? ` · ${escapeHtml(names)}` : ''}${
          m.troops ? ` · 병 ${m.troops.toLocaleString()}` : ''
        }</p>`;
      })
      .join('');
    const missionLines = missionsHere
      .map((m) => {
        const agent = game.getGeneral(m.agentId)?.name || '?';
        const target = game.getGeneral(m.targetId)?.name || '?';
        return `<p class="march-line mission-line">파견 ${escapeHtml(agent)} → ${escapeHtml(
          target
        )} 영입 · 잔여 ${m.turnsLeft}개월</p>`;
      })
      .join('');
    marchEl.innerHTML = `${marchesHere.length ? `<p class="hint">행군 중</p>${marchLines}` : ''}${
      missionsHere.length ? `<p class="hint">파견 영입</p>${missionLines}` : ''
    }`;
  }
  const statsHost = $('#city-stats');
  const prevBoard = statsHost.parentElement?.querySelector('.march-board');
  if (prevBoard) prevBoard.remove();
  statsHost.insertAdjacentElement('beforebegin', marchEl);

  $('#city-stats').innerHTML = `
    <div class="stat"><label>금</label><b>${c.gold.toLocaleString()}</b></div>
    <div class="stat"><label>병량</label><b>${c.food.toLocaleString()}</b></div>
    <div class="stat"><label>병력</label><b>${c.troops.toLocaleString()}</b></div>
    <div class="stat"><label>농업</label><b>${c.farm}</b></div>
    <div class="stat"><label>상업</label><b>${c.commerce}</b></div>
    <div class="stat"><label>방비</label><b>${c.defense}</b></div>
  `;

  const gov = mine ? game.getGovernor(cityId) : null;
  const govBonus = mine ? game.governorBonusLabel(cityId) : null;
  const statsEl = $('#city-stats');
  const prevGov = statsEl.parentElement?.querySelector('.governor-bar');
  if (prevGov) prevGov.remove();
  if (mine) {
    const govBar = document.createElement('div');
    govBar.className = 'governor-bar';
    govBar.innerHTML = gov
      ? `<p class="governor-line">${face(gov, 'sm')}<span><b>성주</b> ${escapeHtml(gov.name)} ${genderTag(gov)}
          <small>지${gov.int}·정${gov.pol}·통${gov.lea}
          ${govBonus?.developPct ? ` · 내정/수확/복구 +${govBonus.developPct}%` : ''}
          ${govBonus?.conscriptPct ? ` · 모병 +${govBonus.conscriptPct}%` : ''}</small></span></p>`
      : `<p class="governor-line hint">성주 없음 — 지력+정치↑ 내정·수확·복구 / 통솔+정치↑ 모병</p>`;
    const govBtn = document.createElement('button');
    govBtn.type = 'button';
    govBtn.className = 'btn btn-sm';
    govBtn.textContent = gov ? '성주 교체' : '성주 임명';
    govBtn.addEventListener('click', () => showGovernorModal(cityId));
    govBar.appendChild(govBtn);
    statsEl.insertAdjacentElement('afterend', govBar);
  }

  const actions = $('#city-actions');
  actions.innerHTML = '';
  if (mine) {
    const status = game.cityMapStatus(cityId);
    const acted = !!c.actedThisMonth;
    const broke = (c.gold | 0) <= 0;
    if (acted || broke) {
      const note = document.createElement('p');
      note.className = 'hint city-status-hint';
      note.textContent = acted
        ? '이번 달 내정·징병 활동을 마쳤습니다. (시장·출병은 가능)'
        : '금고가 비었습니다. 수입이나 보급이 필요합니다.';
      actions.appendChild(note);
    }
    const btns = [
      { label: '농업 개발', fn: () => act(() => game.developFarm(cityId), 'develop'), needAct: true },
      { label: '상업 진흥', fn: () => act(() => game.developCommerce(cityId), 'develop'), needAct: true },
      { label: '성벽 보수', fn: () => act(() => game.fortify(cityId), 'develop'), needAct: true },
      { label: '징병', fn: () => act(() => game.conscript(cityId), 'conscript'), needAct: true },
      { label: '시장', fn: () => showShopModal(cityId), needAct: false },
      { label: '출병 / 이동', fn: () => { SFX.march(); showMarchModal(cityId); }, needAct: false },
    ];
    btns.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-action';
      btn.textContent = b.label;
      if (b.needAct && acted) {
        btn.disabled = true;
        btn.title = '이번 달 활동을 마쳤습니다';
      }
      btn.addEventListener('click', b.fn);
      actions.appendChild(btn);
    });
  } else {
    const owner = c.owner;
    const isAlly = owner && FACTIONS[owner] && game.areAllied(game.state.playerFaction, owner);
    if (owner === 'neutral' || !FACTIONS[owner]) {
      actions.innerHTML = `<p class="hint">적·중립 성의 재야·적장에게 영입·유언비어를 쓸 수 있습니다. 인접 아군 성에서 출병해 공격할 수도 있습니다.</p>`;
    } else if (isAlly) {
      actions.innerHTML = `<p class="hint">동맹 세력입니다. 공격할 수 없습니다.</p>
        <button type="button" class="btn btn-action btn-danger" id="btn-break-ally">동맹 파기</button>`;
      $('#btn-break-ally')?.addEventListener('click', () => confirmBreakAlliance(owner, () => openCity(cityId)));
    } else {
      const ch = game.calcAllianceChance(owner);
      actions.innerHTML = `<p class="hint">적 세력입니다. 영입·유언비어를 쓰거나, 인접 성에서 출병할 수 있습니다.</p>
        <button type="button" class="btn btn-action" id="btn-propose-ally">동맹 제의 ${ch}% · 금${ALLIANCE.proposeCost}</button>`;
      $('#btn-propose-ally')?.addEventListener('click', () => {
        const r = game.proposeAlliance(owner);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.recruit();
          toast(r.msg, { silent: true });
        }
        openCity(cityId);
        updateHud();
        renderMap();
      });
    }
  }

  const gens = game.generalsInCity(cityId);
  const box = $('#city-generals');
  box.innerHTML = '';
  if (!gens.length) {
    box.innerHTML = '<p class="hint">주둔 장수 없음</p>';
  } else {
    gens.forEach((g) => {
      const card = document.createElement('div');
      card.className = 'g-card';
      const isPlayer = g.faction === game.state.playerFaction;
      const canPersuade = !isPlayer && g.alive && !g.dormant;
      const canExecute = mine && canPersuade;
      const isGov = gov && gov.id === g.id;
      const recChance = canPersuade ? game.recruitChancePreview(g.id) : 0;
      const recCost = canPersuade ? game.recruitCost(g) : 0;
      const rumChance = canPersuade ? game.rumorChancePreview(g.id) : 0;
      card.innerHTML = `
        ${face(g)}
        <div class="g-card-main">
        <div class="g-name">${g.name} ${genderTag(g)}${isGov ? ' <span class="gov-tag">성주</span>' : ''}${g.captive ? ' <span class="captive-tag">포로</span>' : ''} <small>${sideLabel(g)} · ${game.getAge(g)}세 · ${game.activityLabel(g)}</small></div>
        <div class="g-stats">
          <span>통${g.lea}</span><span>무${g.war}</span><span>지${g.int}</span><span>정${g.pol}</span><span>매${g.cha}</span>
        </div>
        <div class="g-affinity">
          <span class="aff-loyal" title="충성도">충${g.loyalty ?? 70}</span>
          <span class="aff-favor" title="관심도">관${g.favor ?? 30}</span>
        </div>
        <div class="g-card-actions">
          ${
            canPersuade
              ? `<button type="button" class="btn btn-sm" data-recruit="${g.id}">즉시영입 ${recChance}% · 금${recCost}</button>
                 <button type="button" class="btn btn-sm" data-dispatch="${g.id}">파견영입</button>
                 <button type="button" class="btn btn-sm" data-rumor="${g.id}">유언비어 ${rumChance}%</button>
                 <button type="button" class="btn btn-sm" data-gift="${g.id}">선물</button>
                 ${canExecute ? `<button type="button" class="btn btn-sm btn-danger" data-execute="${g.id}">참수</button>` : ''}`
              : isPlayer
                ? `<button type="button" class="btn btn-sm" data-gift="${g.id}">선물</button>
                   ${mine ? `<button type="button" class="btn btn-sm" data-set-gov="${g.id}">${isGov ? '성주 해임' : '성주 임명'}</button>` : ''}`
                : ''
          }
        </div>
        </div>
      `;
      const rec = card.querySelector('[data-recruit]');
      if (rec) {
        rec.addEventListener('click', () => {
          const r = game.recruit(g.id, mine ? cityId : null);
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
          } else {
            SFX.recruit();
            toast(r.msg, { silent: true });
          }
          openCity(cityId);
          updateHud();
        });
      }
      const disp = card.querySelector('[data-dispatch]');
      if (disp) {
        disp.addEventListener('click', () => showDispatchRecruitModal(g.id, () => openCity(cityId)));
      }
      const rum = card.querySelector('[data-rumor]');
      if (rum) {
        rum.addEventListener('click', () => {
          const r = game.spreadRumor(g.id);
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
          } else {
            SFX.useItem();
            toast(r.msg, { silent: true });
          }
          openCity(cityId);
          updateHud();
        });
      }
      const giftBtn = card.querySelector('[data-gift]');
      if (giftBtn) {
        giftBtn.addEventListener('click', () => {
          showGiftModal(g.id, mine ? cityId : null, () => openCity(cityId));
        });
      }
      const setGov = card.querySelector('[data-set-gov]');
      if (setGov) {
        setGov.addEventListener('click', () => {
          const r = isGov ? game.setGovernor(cityId, null) : game.setGovernor(cityId, g.id);
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
          } else {
            SFX.develop();
            toast(r.msg, { silent: true });
            openCity(cityId);
          }
        });
      }
      const exe = card.querySelector('[data-execute]');
      if (exe) {
        exe.addEventListener('click', () => {
          openModal(
            '참수 확인',
            `<p>${escapeHtml(g.name)}을(를) 참수하시겠습니까?</p><p class="hint">되돌릴 수 없으며, 인망이 높은 아군의 충성이 흔들릴 수 있습니다.</p>`,
            [
              { label: '취소' },
              {
                label: '참수',
                primary: true,
                onClick: () => {
                  const r = game.executeGeneral(g.id);
                  if (!r.ok) {
                    SFX.error();
                    toast(r.msg);
                  } else {
                    SFX.battleLose();
                    toast(r.msg, { silent: true });
                    openCity(cityId);
                    updateHud();
                  }
                },
              },
            ]
          );
        });
      }
      box.appendChild(card);
    });
  }

  showScreen('city');

  function act(fn, okSfx = 'develop') {
    const r = fn();
    if (!r.ok) {
      SFX.error();
      toast(r.msg);
    } else {
      if (okSfx === 'conscript') SFX.conscript();
      else SFX.develop();
      toast('완료', { silent: true });
      openCity(cityId);
      updateHud();
      renderMap();
    }
  }
}

function showGovernorModal(cityId) {
  const city = CITIES[cityId];
  const current = game.getGovernor(cityId);
  const gens = game
    .generalsInCity(cityId)
    .filter((g) => g.faction === game.state.playerFaction && game.isActive(g) && !g.traveling)
    .sort((a, b) => {
      const score = (x) =>
        ((x.int || 40) + (x.pol || 40)) * 0.45 + ((x.lea || 40) + (x.pol || 40)) * 0.55;
      return score(b) - score(a);
    });

  const rows = gens.length
    ? gens
        .map((g) => {
          const civil = (g.int || 40) + (g.pol || 40);
          const recruit = (g.lea || 40) + (g.pol || 40);
          const dPct = Math.round(
            Math.max(0, civil - GOVERNOR.civilBase) * GOVERNOR.civilScale * 100
          );
          const cPct = Math.round(
            Math.max(0, recruit - GOVERNOR.recruitBase) * GOVERNOR.recruitScale * 100
          );
          const cur = current?.id === g.id;
          return `<button type="button" class="btn btn-block gov-pick ${cur ? 'is-current' : ''}" data-gov="${g.id}">
            ${face(g, 'sm')}
            <span class="gov-pick-text">
            <span>${escapeHtml(g.name)} ${genderTag(g)}${cur ? ' · 현 성주' : ''}</span>
            <small>지${g.int}+정${g.pol}=${civil} · 통${g.lea}+정${g.pol}=${recruit} · 내정+${dPct}% · 모병+${cPct}%</small>
            </span>
          </button>`;
        })
        .join('')
    : '<p class="hint">이 성에 주둔한 아군 장수가 없습니다.</p>';

  openModal(
    `${city?.name || ''} 성주`,
    `<p class="hint">내정·수확·복구는 <b>지력+정치</b> 합계, 모병은 <b>통솔+정치</b> 합계 기준입니다. (기준 합계 ${GOVERNOR.civilBase})</p>
     <div class="gov-pick-list">${rows}</div>`,
    [
      { label: '닫기' },
      ...(current
        ? [
            {
              label: '해임',
              onClick: () => {
                const r = game.setGovernor(cityId, null);
                if (!r.ok) {
                  SFX.error();
                  toast(r.msg);
                } else {
                  SFX.develop();
                  toast(r.msg, { silent: true });
                  openCity(cityId);
                }
              },
            },
          ]
        : []),
    ]
  );

  $$('.gov-pick[data-gov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = game.setGovernor(cityId, btn.dataset.gov);
      if (!r.ok) {
        SFX.error();
        toast(r.msg);
      } else {
        SFX.develop();
        toast(r.msg, { silent: true });
        closeModal();
        openCity(cityId);
      }
    });
  });
}

function showMarchModal(fromId, presetToId = null) {
  const neighbors = CITIES[fromId].neighbors || [];
  const gens = game
    .generalsInCity(fromId)
    .filter((g) => g.faction === game.state.playerFaction && game.isActive(g));
  const from = game.state.cities[fromId];
  const unit = AFFINITY.troopUnit || 500;
  const maxSend = Math.max(0, from.troops - unit);
  const defaultTroops = Math.min(unit, Math.max(0, maxSend));
  const maxGold = Math.max(0, from.gold | 0);
  const maxFood = Math.max(0, from.food | 0);
  const goldStep = maxGold >= 500 ? 50 : Math.max(1, Math.min(50, maxGold || 1));
  const foodStep = maxFood >= 500 ? 50 : Math.max(1, Math.min(50, maxFood || 1));

  const playerCities = game
    .playerCities()
    .filter((id) => id !== fromId)
    .sort((a, b) => game.pathDistance(fromId, a) - game.pathDistance(fromId, b));
  const attackTargets = neighbors.filter((n) => {
    const owner = game.state.cities[n].owner;
    if (owner === game.state.playerFaction) return false;
    if (owner && game.areAllied(game.state.playerFaction, owner)) return false;
    return true;
  });
  const alliedNeighbors = neighbors.filter((n) => {
    const owner = game.state.cities[n].owner;
    return owner && game.areAllied(game.state.playerFaction, owner);
  });

  const moveOpts = playerCities
    .map((n) => {
      const months = game.travelMonths(fromId, n);
      const selected = presetToId === n ? 'selected' : '';
      return `<option value="${n}" data-kind="move" data-months="${months}" ${selected}>${CITIES[n].name} · 이동 (${months}개월)</option>`;
    })
    .join('');
  const atkOpts = attackTargets
    .map((n) => {
      const o = game.state.cities[n].owner;
      return `<option value="${n}" data-kind="attack" data-months="0">${CITIES[n].name} · 공격 (${ownerName(o)})</option>`;
    })
    .join('');

  const defaultTo =
    (presetToId && playerCities.includes(presetToId) && presetToId) ||
    playerCities[0] ||
    attackTargets[0] ||
    '';

  const body = `
    <label class="field">목적지
      <select id="m-target">
        ${moveOpts ? `<optgroup label="아군 이동 (거리=개월)">${moveOpts}</optgroup>` : ''}
        ${atkOpts ? `<optgroup label="인접 공격">${atkOpts}</optgroup>` : ''}
        ${!moveOpts && !atkOpts ? '<option value="">이동·공격 대상 없음</option>' : ''}
      </select>
    </label>
    ${
      alliedNeighbors.length
        ? `<p class="hint">동맹 성(${alliedNeighbors.map((n) => CITIES[n].name).join('·')})은 공격할 수 없습니다.</p>`
        : ''
    }
    <p class="hint" id="m-eta">—</p>
    <label class="field">병력 <span id="m-troop-val">${defaultTroops.toLocaleString()}</span>
      <small class="hint">이동은 0 가능(장수만) · 공격/병력수송 최소 ${unit.toLocaleString()} · 보유 ${from.troops.toLocaleString()}</small>
      <input type="range" id="m-troops" min="0" max="${Math.max(0, maxSend)}" step="${unit}" value="${defaultTroops}" />
    </label>
    <div id="m-supply" class="march-supply" hidden>
      <p class="hint">아군 성 이동 시 금·병량도 함께 보낼 수 있습니다. (기본 0)</p>
      <label class="field">금 <span id="m-gold-val">0</span>
        <small class="hint">보유 ${maxGold.toLocaleString()}</small>
        <input type="range" id="m-gold" min="0" max="${maxGold}" step="${goldStep}" value="0" ${maxGold < 1 ? 'disabled' : ''} />
      </label>
      <label class="field">병량 <span id="m-food-val">0</span>
        <small class="hint">보유 ${maxFood.toLocaleString()}</small>
        <input type="range" id="m-food" min="0" max="${maxFood}" step="${foodStep}" value="0" ${maxFood < 1 ? 'disabled' : ''} />
      </label>
    </div>
    <div class="field">출진 장수 <small class="hint">활동 가능(${AGE_RULES.marchMinAge}세+) · 멀수록 도착이 늦음</small>
      <div class="check-list" id="m-gens">
        ${gens
          .map(
            (g, i) =>
              `<label><input type="checkbox" value="${g.id}" ${i < 1 ? 'checked' : ''}/> ${g.name} ${game.getAge(g)}세 (통${g.lea}/무${g.war})${game.isRetired(g) ? ' ·노장' : ''}</label>`
          )
          .join('') || '<p class="hint">출진 가능 장수 없음</p>'}
      </div>
    </div>
  `;

  openModal('출병 / 이동', body, [
    { label: '취소', onClick: () => {} },
    {
      label: '출진',
      primary: true,
      onClick: () => {
        const toId = $('#m-target').value;
        if (!toId) {
          SFX.error();
          toast('목적지가 없습니다.');
          return;
        }
        const troops = Number($('#m-troops').value);
        const gold = Number($('#m-gold')?.value || 0);
        const food = Number($('#m-food')?.value || 0);
        const generalIds = $$('#m-gens input:checked').map((el) => el.value);
        const to = game.state.cities[toId];
        if (to.owner === game.state.playerFaction) {
          const r = game.moveArmy(fromId, toId, troops, generalIds, { gold, food });
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
          } else {
            SFX.march();
            toast(`${r.months}개월 후 도착 · ${CITIES[toId].name}`, { silent: true });
            renderMap();
            updateHud();
            openCity(fromId);
          }
        } else {
          if (troops < unit) {
            SFX.error();
            toast(`공격에는 최소 ${unit}명이 필요합니다.`);
            return;
          }
          showFormationModal(fromId, toId, troops, generalIds);
        }
      },
    },
  ]);

  requestAnimationFrame(() => {
    if (defaultTo) {
      const sel = $('#m-target');
      if (sel) sel.value = defaultTo;
    }
    const bindVal = (rangeId, labelId) => {
      const range = $(rangeId);
      const val = $(labelId);
      if (!range || !val) return;
      const sync = () => {
        val.textContent = Number(range.value).toLocaleString();
      };
      range.addEventListener('input', sync);
      sync();
    };
    bindVal('#m-troops', '#m-troop-val');
    bindVal('#m-gold', '#m-gold-val');
    bindVal('#m-food', '#m-food-val');

    const target = $('#m-target');
    const supply = $('#m-supply');
    const eta = $('#m-eta');
    const syncTarget = () => {
      const opt = target?.selectedOptions?.[0];
      const toId = target?.value;
      const friendly = toId && game.state.cities[toId]?.owner === game.state.playerFaction;
      if (supply) supply.hidden = !friendly;
      if (eta) {
        if (!toId) eta.textContent = '목적지 없음';
        else if (friendly) {
          const months = Number(opt?.dataset?.months || game.travelMonths(fromId, toId));
          eta.textContent = `행군 ${months}개월 · 도로 거리 ${months} · 다음 달부터 차감`;
        } else {
          eta.textContent = '인접 공격 · 즉시 전투 (이동 턴 없음)';
        }
      }
    };
    target?.addEventListener('change', syncTarget);
    syncTarget();
  });
}

function showFormationModal(fromId, toId, troops, generalIds) {
  const gens = generalIds.map((id) => game.getGeneral(id)).filter(Boolean);
  const faceOpts = Game.FACINGS.map(
    (f) => `<option value="${f}">${Game.FACING_LABEL[f]}</option>`
  ).join('');
  const capBuff = game.state.troopCapBuff;
  const capHint = capBuff
    ? `아이템 <b>${escapeHtml(capBuff.name)}</b> 대기 중 (+${capBuff.amount.toLocaleString()}/팀)`
    : '호부·전고·대장기로 상한을 늘릴 수 있습니다';

  const body = `
    <p class="hint">${CITIES[toId].name} 공격 · 출병 ${troops.toLocaleString()}명</p>
    <p class="hint">팀 상한: 대장 통솔 99 → 2만 · 부대장 최대 3명(통솔 비례) · ${capHint}</p>
    <p class="hint">대장·부대장 지력 ${TROOP_CAP.moraleIntHold} 이상이면 일기토 패배·도발 실패에도 사기가 떨어지지 않습니다.</p>
    <label class="field">팀 수
      <select id="fm-count">
        <option value="1" selected>1팀 (1부대 · 집중)</option>
        <option value="2" ${troops < 900 ? 'disabled' : ''}>2팀 (분산)</option>
        <option value="3" ${troops < 1500 || gens.length < 2 ? 'disabled' : ''}>3팀</option>
      </select>
    </label>
    <div id="fm-teams" class="formation-list"></div>
    <p class="hint" id="fm-sum"></p>
  `;

  openModal('진형 편성', body, [
    { label: '취소' },
    {
      label: '편성 완료',
      primary: true,
      close: false,
      onClick: () => {
        const parsed = readFormationFromDom(troops, generalIds);
        if (!parsed.ok) {
          SFX.error();
          toast(parsed.msg);
          return;
        }
        closeModal();
        promptAttack(fromId, toId, troops, generalIds, parsed.teams);
      },
    },
  ]);

  requestAnimationFrame(() => {
    const countEl = $('#fm-count');
    const render = () => paintFormationTeams(Number(countEl.value), troops, gens, faceOpts);
    countEl?.addEventListener('change', render);
    render();
  });
}

function paintFormationTeams(count, troops, gens, faceOpts) {
  const box = $('#fm-teams');
  if (!box) return;
  const genChunks = splitGenerals(gens, count);
  const shares = splitTroopsWithCap(troops, count, genChunks);

  box.innerHTML = shares
    .map((share, i) => {
      const chunk = genChunks[i] || [];
      const cmdId = chunk[0]?.id || null;
      const viceIds = chunk.slice(1, 1 + TROOP_CAP.maxVices).map((g) => g.id);
      const { cap, detail } = game.describeTroopCap(cmdId, viceIds);
      const clamped = Math.min(share, cap);
      const genChecks = gens
        .map((g) => {
          const on = chunk.some((x) => x.id === g.id);
          return `<label class="fm-gen"><input type="checkbox" data-team="${i}" value="${g.id}" ${on ? 'checked' : ''}/> ${escapeHtml(g.name)}</label>`;
        })
        .join('');
      const cmdOpts = gens
        .map((g) => `<option value="${g.id}">${escapeHtml(g.name)} (통${g.lea}/지${g.int})</option>`)
        .join('');
      const viceChecks = gens
        .map((g) => {
          const on = viceIds.includes(g.id);
          return `<label class="fm-gen"><input type="checkbox" class="fm-vice" value="${g.id}" ${on ? 'checked' : ''}/> ${escapeHtml(g.name)}</label>`;
        })
        .join('');
      return `
      <div class="formation-card" data-idx="${i}">
        <strong>${i + 1}군</strong>
        <p class="hint fm-cap" data-cap-label>상한 ${cap.toLocaleString()} (${detail})</p>
        <label class="field">병력 <span data-troop-label>${clamped.toLocaleString()}</span>
          <input type="range" class="fm-troops" min="300" max="${Math.max(300, Math.min(troops, cap))}" step="100" value="${Math.max(300, clamped)}" />
        </label>
        <label class="field">시야(방어 방향)
          <select class="fm-facing">${faceOpts}</select>
        </label>
        <label class="field">돌격(공격 방향)
          <select class="fm-approach">${faceOpts}</select>
        </label>
        <div class="field">배속 장수<div class="check-list fm-gens">${genChecks || '<p class="hint">장수 없음</p>'}</div></div>
        <label class="field">대장
          <select class="fm-cmd"><option value="">—</option>${cmdOpts}</select>
        </label>
        <div class="field">부대장 (최대 ${TROOP_CAP.maxVices}명)
          <div class="check-list fm-vices">${viceChecks || '<p class="hint">—</p>'}</div>
        </div>
      </div>`;
    })
    .join('');

  box.querySelectorAll('.formation-card').forEach((card, i) => {
    const face = i === 0 ? 'E' : i === 1 ? 'S' : 'N';
    const ap = i === 0 ? 'E' : i === 1 ? 'W' : 'S';
    card.querySelector('.fm-facing').value = face;
    card.querySelector('.fm-approach').value = ap;
    const chunk = genChunks[i] || [];
    const cmd = card.querySelector('.fm-cmd');
    if (cmd && chunk[0]) cmd.value = chunk[0].id;
  });

  const refreshCardCap = (card) => {
    const cmdId = card.querySelector('.fm-cmd')?.value || null;
    const viceIds = [...card.querySelectorAll('.fm-vice:checked')]
      .map((el) => el.value)
      .filter((id) => id && id !== cmdId)
      .slice(0, TROOP_CAP.maxVices);
    const { cap, detail } = game.describeTroopCap(cmdId || null, viceIds);
    const label = card.querySelector('[data-cap-label]');
    if (label) label.textContent = `상한 ${cap.toLocaleString()} (${detail})`;
    const range = card.querySelector('.fm-troops');
    if (range) {
      range.max = String(Math.max(300, Math.min(troops, cap)));
      if (Number(range.value) > cap) range.value = String(cap);
    }
  };

  const syncSum = () => {
    box.querySelectorAll('.formation-card').forEach(refreshCardCap);
    const sum = [...box.querySelectorAll('.fm-troops')].reduce((s, el) => s + Number(el.value), 0);
    const el = $('#fm-sum');
    if (el) {
      el.textContent = `병력 합계 ${sum.toLocaleString()} / ${troops.toLocaleString()}${sum === troops ? '' : ' ← 맞추세요'}`;
      el.style.color = sum === troops ? 'var(--gold-bright)' : '#c44';
    }
    box.querySelectorAll('.formation-card').forEach((card) => {
      const range = card.querySelector('.fm-troops');
      const label = card.querySelector('[data-troop-label]');
      if (range && label) label.textContent = Number(range.value).toLocaleString();
    });
  };

  box.querySelectorAll('.fm-troops').forEach((el) => el.addEventListener('input', syncSum));
  box.querySelectorAll('.fm-cmd').forEach((el) => el.addEventListener('change', syncSum));
  box.querySelectorAll('.fm-vice').forEach((inp) => {
    inp.addEventListener('change', () => {
      const card = inp.closest('.formation-card');
      const cmdId = card?.querySelector('.fm-cmd')?.value;
      if (inp.checked && inp.value === cmdId) {
        inp.checked = false;
        toast('대장은 부대장으로 지정할 수 없습니다.');
        return;
      }
      const checked = [...(card?.querySelectorAll('.fm-vice:checked') || [])];
      if (checked.length > TROOP_CAP.maxVices) {
        inp.checked = false;
        toast(`부대장은 최대 ${TROOP_CAP.maxVices}명입니다.`);
        return;
      }
      syncSum();
    });
  });
  box.querySelectorAll('.fm-gens input').forEach((inp) => {
    inp.addEventListener('change', () => {
      if (!inp.checked) return;
      box.querySelectorAll(`.fm-gens input[value="${inp.value}"]`).forEach((other) => {
        if (other !== inp) other.checked = false;
      });
    });
  });
  syncSum();
}

function splitTroopsWithCap(total, count, genChunks) {
  const caps = genChunks.map((chunk) =>
    game.teamTroopCap(
      chunk[0]?.id || null,
      chunk.slice(1, 1 + TROOP_CAP.maxVices).map((g) => g.id)
    )
  );
  const maxTotal = caps.reduce((s, c) => s + c, 0);
  let remain = Math.min(total, maxTotal);
  const raw = splitTroops(remain, count);
  return raw.map((v, i) => Math.min(v, caps[i] || v));
}

function splitTroops(total, count) {
  if (count === 1) return [total];
  if (count === 2) {
    const a = Math.floor(total * 0.55);
    return [a, total - a];
  }
  const a = Math.floor(total * 0.4);
  const b = Math.floor(total * 0.35);
  return [a, b, total - a - b];
}

function splitGenerals(gens, count) {
  if (count === 1) return [gens];
  const chunks = Array.from({ length: count }, () => []);
  gens.forEach((g, i) => chunks[i % count].push(g));
  return chunks;
}

function readFormationFromDom(troops, generalIds) {
  const cards = $$('#fm-teams .formation-card');
  if (!cards.length) {
    return { ok: true, teams: game.buildDefaultAtkTeams(troops, generalIds) };
  }
  const teams = cards.map((card, i) => {
    const gids = [...card.querySelectorAll('.fm-gens input:checked')].map((el) => el.value);
    const commanderId = card.querySelector('.fm-cmd')?.value || null;
    const viceIds = [...card.querySelectorAll('.fm-vice:checked')]
      .map((el) => el.value)
      .filter((id) => id && id !== commanderId)
      .slice(0, TROOP_CAP.maxVices);
    return {
      name: `${i + 1}군`,
      troops: Number(card.querySelector('.fm-troops')?.value || 0),
      facing: card.querySelector('.fm-facing')?.value || 'E',
      approach: card.querySelector('.fm-approach')?.value || 'E',
      generalIds: gids,
      commanderId,
      viceIds,
    };
  });
  return game.normalizeAtkFormation(troops, generalIds, teams);
}

function promptAttack(fromId, toId, troops, generalIds, teams = null) {
  const { canDuel, atkPool, defPool } = game.duelCandidates(fromId, toId, generalIds);
  const baseOpts = teams ? { teams } : {};

  if (!canDuel) {
    launchAttack(fromId, toId, troops, generalIds, { ...baseOpts, stance: 'ignore' });
    return;
  }

  const def = defPool[0];
  const previewTaunt = (atk) => {
    const c = Math.round(
      58 + (100 - def.int) * 0.42 + atk.int * 0.12 + atk.cha * 0.1 - def.int * 0.18
    );
    return Math.max(8, Math.min(92, c));
  };
  const previewCalm = (atk) => {
    const c = Math.round(28 + atk.int * 0.28 + def.int * 0.22);
    return Math.max(8, Math.min(92, c));
  };

  const body = `
    <p class="hint">${CITIES[toId].name}의 <b>${escapeHtml(def.name)}</b>
      (무${def.war} · 지${def.int}) — 수락은 <b>지력</b>에 따라 갈립니다.</p>
    <label class="field">출전 장수
      <select id="duel-atk">
        ${atkPool
          .map(
            (g, i) =>
              `<option value="${g.id}" ${i === 0 ? 'selected' : ''}>${g.name} (무${g.war} · 지${g.int})</option>`
          )
          .join('')}
      </select>
    </label>
    <p class="hint" id="duel-odds">도발 예상 수락 ~${previewTaunt(atkPool[0])}% · 침착 ~${previewCalm(atkPool[0])}%</p>
    <p class="hint">도발: 낮은 지력 적장에게 유효 · 침착: 양측 지력이 높을수록 수락↑ · 무시: 본전만</p>
  `;

  const go = (stance) => {
    const duelAtkId = $('#duel-atk')?.value || atkPool[0].id;
    launchAttack(fromId, toId, troops, generalIds, {
      ...baseOpts,
      stance,
      duelAtkId,
      duelDefId: def.id,
    });
  };

  openModal('전공 전 · 심리전', body, [
    { label: '무시', onClick: () => go('ignore') },
    { label: '도발', onClick: () => go('taunt') },
    { label: '침착', primary: true, onClick: () => go('calm') },
  ]);

  requestAnimationFrame(() => {
    const sel = $('#duel-atk');
    const odds = $('#duel-odds');
    if (!sel || !odds) return;
    const refresh = () => {
      const atk = atkPool.find((g) => g.id === sel.value) || atkPool[0];
      odds.textContent = `도발 예상 수락 ~${previewTaunt(atk)}% · 침착 ~${previewCalm(atk)}%`;
    };
    sel.addEventListener('change', refresh);
    refresh();
  });
}

function launchAttack(fromId, toId, troops, generalIds, duelOpts) {
  const r = game.attackCity(fromId, toId, troops, generalIds, duelOpts || { stance: 'ignore' });
  if (!r.ok) {
    SFX.error();
    toast(r.msg);
    return;
  }
  SFX.march();
  playBattle(r);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function makeUnitIcons(color, count) {
  const n = Math.max(3, Math.min(10, count));
  const glyphs = ['兵', '矛', '騎', '盾'];
  let html = '';
  for (let i = 0; i < n; i += 1) {
    const kind = i % 3 === 0 ? 'cavalry' : i % 3 === 1 ? 'spear' : '';
    html += `<span class="unit-icon ${kind}" style="background:${color}">${glyphs[i % glyphs.length]}</span>`;
  }
  return html;
}

function troopsToIcons(left, start) {
  if (!start) return 6;
  const ratio = left / start;
  return Math.max(2, Math.min(10, Math.ceil(ratio * 10)));
}

function fighterKind(g) {
  if (!g) return 'soldier';
  if ((g.war || 0) >= 88) return 'warrior';
  if ((g.int || 0) >= 88) return 'mage';
  return 'officer';
}

function renderFighter(g, side, color) {
  if (!g) {
    return `<div class="fighter ${side} soldier" data-id="">
      <div class="fighter-sprite">
        <div class="fighter-head soldier-head" style="background:${color}">兵</div>
        <div class="fighter-body soldier" style="--c:${color}"></div>
      </div>
      <span class="fighter-name">병사</span>
    </div>`;
  }
  const kind = fighterKind(g);
  return `<div class="fighter ${side} ${kind}" data-id="${g.id}">
    <div class="fighter-sprite">
      ${face(g, 'sm')}
      <div class="fighter-body ${kind}" style="--c:${color}"></div>
    </div>
    <span class="fighter-name">${escapeHtml(g.name)}</span>
  </div>`;
}

function generalsFromBattle(result, side) {
  const ids = [];
  const teams = side === 'atk' ? result.atkTeams : result.defTeams;
  (teams || []).forEach((t) => {
    if (t.commanderId) ids.push(t.commanderId);
    (t.viceIds || []).forEach((id) => ids.push(id));
    (t.generalIds || []).forEach((id) => ids.push(id));
  });
  const named = side === 'atk' ? result.atkGenIds : result.defGenIds;
  (named || []).forEach((id) => ids.push(id));
  const unique = [];
  ids.forEach((id) => {
    if (id && !unique.includes(id)) unique.push(id);
  });
  const gens = unique.map((id) => game.getGeneral(id)).filter(Boolean);
  if (gens.length) return gens.slice(0, 3);
  const names = side === 'atk' ? result.atkGens : result.defGens;
  return (names || [])
    .map((n) => game.state.generals.find((g) => g.name === n))
    .filter(Boolean)
    .slice(0, 3);
}

function mountBattleFighters(result, atkColor, defColor) {
  const atkGens = generalsFromBattle(result, 'atk');
  const defGens = generalsFromBattle(result, 'def');
  const atkHtml = (atkGens.length ? atkGens : [null, null]).map((g) => renderFighter(g, 'atk', atkColor));
  const defHtml = (defGens.length ? defGens : [null, null]).map((g) => renderFighter(g, 'def', defColor));
  const atkBox = $('#fighters-atk');
  const defBox = $('#fighters-def');
  if (atkBox) atkBox.innerHTML = atkHtml.join('');
  if (defBox) defBox.innerHTML = defHtml.join('');
}

function pulseFighters(side, cls) {
  $$(`#fighters-${side} .fighter`).forEach((el) => {
    el.classList.remove('strike', 'hit', 'cast');
    void el.offsetWidth;
    el.classList.add(cls);
  });
}

function pulseFighterById(id, cls) {
  if (!id) return false;
  const el = document.querySelector(`.fighter[data-id="${id}"]`);
  if (!el) return false;
  el.classList.remove('strike', 'hit', 'cast');
  void el.offsetWidth;
  el.classList.add(cls);
  return true;
}

function showSkillBanner(ev) {
  const el = $('#skill-banner');
  if (!el) return;
  const skill = SKILLS[ev.skillId];
  el.hidden = false;
  el.className = `skill-banner show skill-${ev.skillId || 'scheme'}`;
  el.innerHTML = `<b>${escapeHtml(ev.icon || skill?.icon || '技')}</b>
    <span>${escapeHtml(ev.skillName || skill?.name || '스킬')}</span>
    <small>${escapeHtml(ev.generalName || '')}</small>`;
  clearTimeout(showSkillBanner._t);
  showSkillBanner._t = setTimeout(() => {
    el.classList.remove('show');
    el.hidden = true;
  }, 900);
}

function spawnArenaFx(skillId, side) {
  const layer = $('#arena-fx');
  if (!layer) return;
  const node = document.createElement('div');
  node.className = `fx-burst fx-${skillId || 'scheme'} fx-${side}`;
  if (skillId === 'arrow_rain') {
    node.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
  } else if (skillId === 'fire_attack') {
    node.innerHTML = '<i></i><i></i><i></i>';
  } else if (skillId === 'water_strategy') {
    node.innerHTML = '<i></i><i></i>';
  }
  layer.appendChild(node);
  setTimeout(() => node.remove(), 900);
}

function floatDmg(side, amount) {
  if (!amount) return;
  const row = $('.fighters-row');
  if (!row) return;
  const el = document.createElement('span');
  el.className = `dmg-float dmg-${side}`;
  el.textContent = `-${amount.toLocaleString()}`;
  row.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

async function playSkillFx(ev) {
  showSkillBanner(ev);
  spawnArenaFx(ev.skillId, ev.side || 'atk');
  if (!pulseFighterById(ev.generalId, 'cast')) {
    pulseFighters(ev.side || 'atk', 'cast');
  }
  if (typeof SFX.skill === 'function') SFX.skill(ev.skillId);
  else SFX.battleHit();
  await sleep(420);
}

function triggerClash() {
  const field = $('#battle-field');
  if (!field) return;
  field.classList.add('is-fighting', 'is-clash');
  clearTimeout(triggerClash._t);
  triggerClash._t = setTimeout(() => field.classList.remove('is-clash'), 480);
}

function playDuelIntro(duel, atkColor, defColor) {
  return new Promise((resolve) => {
    const arena = $('#duel-arena');
    arena.hidden = false;
    arena.classList.remove('is-clash');
    const atkG = game.getGeneral(duel.atkId);
    const defG = game.getGeneral(duel.defId);
    $('#duel-atk-box').innerHTML = atkG
      ? renderFighter(atkG, 'atk', atkColor)
      : `<div class="duel-avatar">${duel.atkName.slice(0, 1)}</div><strong>${escapeHtml(duel.atkName)}</strong>`;
    $('#duel-def-box').innerHTML = defG
      ? renderFighter(defG, 'def', defColor)
      : `<div class="duel-avatar">${duel.defName.slice(0, 1)}</div><strong>${escapeHtml(duel.defName)}</strong>`;
    SFX.duelStart();
    let hits = 0;
    const tick = () => {
      arena.classList.remove('is-clash');
      void arena.offsetWidth;
      arena.classList.add('is-clash');
      SFX.duelHit();
      hits += 1;
      if (hits < 3) {
        setTimeout(tick, 520);
      } else {
        setTimeout(() => {
          if (duel.winner === 'atk') SFX.battleWin();
          else SFX.battleLose();
          setTimeout(() => {
            arena.hidden = true;
            arena.classList.remove('is-clash');
            resolve();
          }, 450);
        }, 500);
      }
    };
    setTimeout(tick, 350);
  });
}

function appendBattleLine(logEl, text, cls = '') {
  const p = document.createElement('p');
  p.textContent = text;
  p.className = `battle-line${cls ? ` ${cls}` : ''}`;
  logEl.appendChild(p);
  logEl.scrollTop = logEl.scrollHeight;
}

/* —— 전투 연출 —— */
async function playBattle(result) {
  pendingBattle = result;
  const atkF = factionView(game.state.playerFaction);
  const defOwner = result.prevOwner || 'neutral';
  const defColor = ownerColor(defOwner);
  const atkStart = result.atkStart || Math.max(1, result.atkLoss + 500);
  const defStart = result.defStart || Math.max(1, result.defLoss + 500);

  $('#battle-atk').innerHTML = `
    <div class="battle-flag" style="background:${atkF.color}">${atkF.name}</div>
    <p>${CITIES[result.fromId].name}</p>
    <b id="battle-atk-mark">?</b>
    <small id="battle-atk-troop">병력 ${atkStart.toLocaleString()}</small>
  `;
  $('#battle-def').innerHTML = `
    <div class="battle-flag" style="background:${defColor}">${ownerName(defOwner)}</div>
    <p>${CITIES[result.toId].name}</p>
    <b id="battle-def-mark">?</b>
    <small id="battle-def-troop">병력 ${defStart.toLocaleString()}</small>
  `;

  $('#battle-units-atk').innerHTML = makeUnitIcons(atkF.color, 10);
  $('#battle-units-def').innerHTML = makeUnitIcons(defColor, 10);
  mountBattleFighters(result, atkF.color, defColor);
  $('#battle-field').classList.add('is-fighting');
  $('#battle-field').classList.remove('is-clash');
  const fxLayer = $('#arena-fx');
  if (fxLayer) fxLayer.innerHTML = '';
  const banner = $('#skill-banner');
  if (banner) {
    banner.hidden = true;
    banner.classList.remove('show');
  }

  const logEl = $('#battle-log');
  logEl.innerHTML = '';
  showScreen('battle');

  const btn = $('#btn-battle-next');
  btn.hidden = true;

  if (result.duelOffer?.log?.length) {
    for (const line of result.duelOffer.log) {
      appendBattleLine(logEl, line, 'duel');
      await new Promise((r) => setTimeout(r, 380));
    }
  }

  if (result.duel) {
    await playDuelIntro(result.duel, atkF.color, defColor);
    for (const line of result.duel.log.slice(1)) {
      appendBattleLine(logEl, line, 'duel');
    }
    const morale =
      result.duel.winner === 'atk'
        ? `일기토 승리로 사기가 치솟는다! (전력 ×${result.duel.powerMult})`
        : `일기토 패배로 군심이 흔들린다… (전력 ×${result.duel.powerMult})`;
    appendBattleLine(logEl, morale, 'duel');
    await new Promise((r) => setTimeout(r, 450));
  }

  const turns = result.turns || [];
  if (turns.length) {
    appendBattleLine(logEl, `${CITIES[result.fromId].name} → ${CITIES[result.toId].name} 공성전 개시!`);
    if (result.atkGens?.length) appendBattleLine(logEl, `출진: ${result.atkGens.join(', ')}`);
    if (result.defGens?.length) appendBattleLine(logEl, `수비: ${result.defGens.join(', ')}`);

    for (const turn of turns) {
      triggerClash();
      SFX.battleHit();
      pulseFighters('atk', 'strike');
      await sleep(180);
      const events = turn.skillEvents || [];
      for (const ev of events.filter((e) => e.side === 'atk')) {
        await playSkillFx(ev);
      }
      pulseFighters('def', 'hit');
      floatDmg('def', turn.dmgToDef);
      await sleep(220);
      pulseFighters('def', 'strike');
      for (const ev of events.filter((e) => e.side === 'def')) {
        await playSkillFx(ev);
      }
      pulseFighters('atk', 'hit');
      floatDmg('atk', turn.dmgToAtk);
      for (const line of turn.lines) {
        const isSkill = line.includes('발동!') || line.includes('계책');
        appendBattleLine(logEl, line, isSkill ? 'skill' : 'turn');
      }
      const atkTroop = $('#battle-atk-troop');
      const defTroop = $('#battle-def-troop');
      if (atkTroop) atkTroop.textContent = `병력 ${turn.atk.toLocaleString()}`;
      if (defTroop) defTroop.textContent = `병력 ${turn.def.toLocaleString()}`;
      $('#battle-units-atk').innerHTML = makeUnitIcons(atkF.color, troopsToIcons(turn.atk, atkStart));
      $('#battle-units-def').innerHTML = makeUnitIcons(defColor, troopsToIcons(turn.def, defStart));
      await sleep(520);
    }
  }

  const turnTexts = new Set(turns.flatMap((t) => t.lines));
  const duelTexts = new Set([...(result.duelOffer?.log || []), ...(result.duel?.log || [])]);
  for (const line of result.log) {
    if (turnTexts.has(line) || duelTexts.has(line)) continue;
    if (line.includes('공성전 개시') || line.startsWith('출진:') || line.startsWith('수비:')) continue;
    if (line.includes('사기가 치솟') || line.includes('군심이 흔들')) continue;
    appendBattleLine(logEl, line, line.startsWith('★') ? 'duel' : '');
    await new Promise((r) => setTimeout(r, 400));
  }

  const atkMark = $('#battle-atk-mark');
  const defMark = $('#battle-def-mark');
  if (atkMark) {
    atkMark.textContent = result.winner === 'atk' ? '승' : '패';
    atkMark.className = result.winner === 'atk' ? 'win' : '';
  }
  if (defMark) {
    defMark.textContent = result.winner === 'def' ? '승' : '패';
    defMark.className = result.winner === 'def' ? 'win' : '';
  }

  const atkSide = $('#battle-atk');
  const defSide = $('#battle-def');
  if (atkSide && !atkSide.querySelector('.loss-line')) {
    const s = document.createElement('small');
    s.className = 'loss-line';
    s.textContent = `손실 ${result.atkLoss.toLocaleString()}`;
    atkSide.appendChild(s);
  }
  if (defSide && !defSide.querySelector('.loss-line')) {
    const s = document.createElement('small');
    s.className = 'loss-line';
    s.textContent = `손실 ${result.defLoss.toLocaleString()}`;
    defSide.appendChild(s);
  }

  $$('#fighters-atk .fighter').forEach((el) => {
    el.classList.toggle('win', result.winner === 'atk');
    el.classList.toggle('ko', result.winner !== 'atk');
  });
  $$('#fighters-def .fighter').forEach((el) => {
    el.classList.toggle('win', result.winner === 'def');
    el.classList.toggle('ko', result.winner !== 'def');
  });

  btn.hidden = false;
  btn.textContent = result.captured ? '점령 확인' : '전장 이탈';
  if (result.captured) SFX.capture();
  else if (result.winner === 'atk') SFX.battleWin();
  else SFX.battleLose();
}

function finishBattle() {
  SFX.click();
  renderMap();
  updateHud();
  const stories = game.checkStoryEvents();
  if (pendingBattle?.captured) openCity(pendingBattle.toId);
  else showScreen('map');
  pendingBattle = null;
  queueStories(stories);
  if (game.state.gameOver) showGameOver(game.state.gameOver);
  else {
    const w = game.checkVictory();
    if (w) showGameOver(w);
  }
}

function confirmBreakAlliance(fid, onDone = null) {
  const name = ownerName(fid);
  openModal(
    '동맹 파기',
    `<p>${escapeHtml(name)}과의 맹약을 끊겠습니까?</p><p class="hint">파기하면 ${ALLIANCE.cooldownMonths}개월간 다시 제의할 수 없고, 상대 장수의 관심이 떨어집니다.</p>`,
    [
      { label: '취소' },
      {
        label: '파기',
        primary: true,
        onClick: () => {
          const r = game.breakAlliance(fid);
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
          } else {
            SFX.nav();
            toast(r.msg, { silent: true });
          }
          updateHud();
          renderMap();
          onDone?.();
        },
      },
    ]
  );
}

function showAllianceModal() {
  if (!game.state) return;
  SFX.nav();
  const player = game.state.playerFaction;
  const offers = game.pendingAllianceOffers();
  const living = game.livingFactions().filter((fid) => fid !== player);
  const allies = game.alliesOf(player);

  const offerHtml = offers.length
    ? `<p class="hint">들어온 제의</p>
       <div class="diplo-list">${offers
         .map((o) => {
           const f = factionView(o.from);
           const label = ownerName(o.from);
           const ruler = game.findFactionRulerGeneral(o.from);
           return `<div class="diplo-row">
             <div class="diplo-main">
               <strong>${escapeHtml(label)}</strong>
               <span class="muted">${ruler ? `관${ruler.favor ?? 20} · ` : ''}${game.factionCities(o.from).length}성 · ${o.turnsLeft}개월 남음</span>
             </div>
             <div class="diplo-actions">
               <button type="button" class="btn btn-sm btn-primary" data-accept="${o.from}">수락</button>
               <button type="button" class="btn btn-sm" data-reject="${o.from}">거절</button>
             </div>
           </div>`;
         })
         .join('')}</div>`
    : '';

  const rows = living
    .map((fid) => {
      const f = factionView(fid);
      const cities = game.factionCities(fid).length;
      const allied = allies.includes(fid);
      const neighbor = game.factionsNeighbor(player, fid);
      const theirAllies = game
        .alliesOf(fid)
        .map((id) => ownerName(id))
        .join('·');
      const wait = game.cooldownLeft(player, fid);
      let actions = '';
      if (allied) {
        actions = `<button type="button" class="btn btn-sm btn-danger" data-break="${fid}">파기</button>`;
      } else if (wait > 0) {
        actions = `<span class="muted">${wait}개월 후 재제의</span>`;
      } else if (allies.length >= ALLIANCE.maxAllies) {
        actions = `<span class="muted">동맹 한도</span>`;
      } else {
        const ch = game.calcAllianceChance(fid);
        actions = `<button type="button" class="btn btn-sm" data-propose="${fid}">제의 ${ch}% · 금${ALLIANCE.proposeCost}</button>`;
      }
      const label = ownerName(fid);
      return `<div class="diplo-row">
        <div class="diplo-main">
          <strong>${escapeHtml(label)} ${allied ? '<span class="ally-tag">동맹</span>' : ''}</strong>
          <span class="muted">${cities}성${neighbor ? ' · 인접' : ''}${
            theirAllies ? ` · 상대맹약 ${escapeHtml(theirAllies)}` : ''
          }</span>
        </div>
        <div class="diplo-actions">${actions}</div>
      </div>`;
    })
    .join('');

  openModal(
    '외교 · 동맹',
    `<p class="hint">동맹끼리는 서로 공격하지 않습니다. 세력당 최대 <b>${ALLIANCE.maxAllies}</b>개국. 제의 비용 금 ${ALLIANCE.proposeCost}.</p>
     ${offerHtml}
     <div class="diplo-list">${rows || '<p class="hint">상대 세력이 없습니다.</p>'}</div>`,
    [{ label: '닫기', primary: true }]
  );

  requestAnimationFrame(() => {
    $$('#modal-body [data-propose]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = game.proposeAlliance(btn.dataset.propose);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.recruit();
          toast(r.msg, { silent: true });
        }
        updateHud();
        renderMap();
        closeModal();
        showAllianceModal();
      });
    });
    $$('#modal-body [data-break]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal();
        confirmBreakAlliance(btn.dataset.break, () => showAllianceModal());
      });
    });
    $$('#modal-body [data-accept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = game.acceptAllianceOffer(btn.dataset.accept);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.recruit();
          toast(r.msg, { silent: true });
        }
        updateHud();
        renderMap();
        closeModal();
        showAllianceModal();
      });
    });
    $$('#modal-body [data-reject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = game.rejectAllianceOffer(btn.dataset.reject);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          toast(r.msg, { silent: true });
        }
        closeModal();
        showAllianceModal();
      });
    });
  });
}

function showDiplomacyModal() {
  if (!game.state) return;
  SFX.nav();
  const targets = game.diplomacyTargets();
  const agents = game.activeGenerals(game.state.playerFaction);
  const bestCha = agents.length ? Math.max(...agents.map((g) => g.cha)) : 0;
  const bestInt = agents.length ? Math.max(...agents.map((g) => g.int)) : 0;
  const missions = game.listMissions().filter((m) => m.type === 'recruit');

  const missionHint = missions.length
    ? `<p class="hint">파견 중: ${missions
        .map((m) => {
          const a = game.getGeneral(m.agentId)?.name || '?';
          const t = game.getGeneral(m.targetId)?.name || '?';
          return `${escapeHtml(a)}→${escapeHtml(t)}(${m.turnsLeft}개월)`;
        })
        .join(' · ')}</p>`
    : '';

  const rows = targets
    .slice(0, 40)
    .map((g) => {
      const city = CITIES[g.city]?.name || '?';
      const side = sideLabel(g);
      const rc = game.recruitChancePreview(g.id);
      const recCost = game.recruitCost(g);
      const um = game.rumorChancePreview(g.id);
      const inPlayerCity = game.state.cities[g.city]?.owner === game.state.playerFaction;
      return `<div class="diplo-row">
        ${face(g, 'sm')}
        <div class="diplo-main">
          <strong>${escapeHtml(g.name)} ${genderTag(g)}</strong>
          <span class="muted">${side} · ${city} · 충${g.loyalty ?? 70} · 관${g.favor ?? 30}</span>
        </div>
        <div class="diplo-actions">
          <button type="button" class="btn btn-sm" data-recruit="${g.id}">즉시 ${rc}% · 금${recCost}</button>
          <button type="button" class="btn btn-sm" data-dispatch="${g.id}">파견</button>
          <button type="button" class="btn btn-sm" data-rumor="${g.id}">유언비어 ${um}%</button>
          <button type="button" class="btn btn-sm" data-gift="${g.id}">선물</button>
          ${inPlayerCity ? `<button type="button" class="btn btn-sm btn-danger" data-execute="${g.id}">참수</button>` : ''}
        </div>
      </div>`;
    })
    .join('');

  openModal(
    '인재 · 설득',
    `<p class="hint">즉시 영입은 세력 최고 매력 기준. <b>파견 영입</b>은 선택한 장수의 매력으로 설득하며, 출발 성이 멀수록 개월이 더 걸립니다(왕복). 최고 매력 <b>${bestCha}</b> · 지력 <b>${bestInt}</b>.</p>
     ${missionHint}
     <div class="diplo-list">${rows || '<p class="hint">대상 없음</p>'}</div>`,
    [{ label: '닫기', primary: true }]
  );

  requestAnimationFrame(() => {
    $$('#modal-body [data-recruit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = game.recruit(btn.dataset.recruit);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.recruit();
          toast(r.msg, { silent: true });
          updateHud();
          closeModal();
          showDiplomacyModal();
        }
      });
    });
    $$('#modal-body [data-dispatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showDispatchRecruitModal(btn.dataset.dispatch, () => showDiplomacyModal());
      });
    });
    $$('#modal-body [data-rumor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = game.spreadRumor(btn.dataset.rumor);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.useItem();
          toast(r.msg, { silent: true });
          updateHud();
          closeModal();
          showDiplomacyModal();
        }
      });
    });
    $$('#modal-body [data-gift]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = btn.dataset.gift;
        showGiftModal(
          gid,
          null,
          () => showDiplomacyModal(),
          () => showDiplomacyModal()
        );
      });
    });
    $$('#modal-body [data-execute]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = btn.dataset.execute;
        const g = game.getGeneral(gid);
        openModal(
          '참수 확인',
          `<p>${escapeHtml(g?.name || '장수')}을(를) 참수하시겠습니까?</p><p class="hint">되돌릴 수 없으며, 인망이 높은 아군의 충성이 흔들릴 수 있습니다.</p>`,
          [
            { label: '취소', onClick: () => showDiplomacyModal() },
            {
              label: '참수',
              primary: true,
              onClick: () => {
                const r = game.executeGeneral(gid);
                if (!r.ok) {
                  SFX.error();
                  toast(r.msg);
                  showDiplomacyModal();
                } else {
                  SFX.battleLose();
                  toast(r.msg, { silent: true });
                  updateHud();
                  showDiplomacyModal();
                }
              },
            },
          ]
        );
      });
    });
  });
}

/** 파견 영입: 파견장 선택 */
function showDispatchRecruitModal(targetId, onBack = null) {
  const target = game.getGeneral(targetId);
  if (!target) {
    SFX.error();
    toast('대상을 찾을 수 없습니다.');
    return;
  }
  const agents = game
    .activeGenerals(game.state.playerFaction)
    .filter((g) => !g.traveling && g.city)
    .sort((a, b) => b.cha - a.cha);

  if (!agents.length) {
    SFX.error();
    toast('파견할 수 있는 장수가 없습니다.');
    return;
  }

  const targetCity = CITIES[target.city]?.name || '?';
  const rows = agents
    .map((a, i) => {
      const prev = game.recruitDispatchPreview(targetId, a.id);
      if (!prev) return '';
      const eta =
        prev.months <= 0 ? '즉시' : `${prev.months}개월 (왕복 거리 ${prev.hops})`;
      return `<label class="gift-opt dispatch-opt">
        <input type="radio" name="dispatch-agent" value="${a.id}" ${i === 0 ? 'checked' : ''} />
        <span><b>${escapeHtml(a.name)}</b> 매${a.cha}
          <small>${escapeHtml(CITIES[a.city]?.name || '?')} → ${escapeHtml(targetCity)} · ${eta} · 성공 ${prev.chance}% · 금 ${prev.cost}</small>
        </span>
      </label>`;
    })
    .filter(Boolean)
    .join('');

  openModal(
    `파견 영입 · ${target.name}`,
    `<p class="hint">파견장의 <b>매력</b>이 높을수록 성공률이 오릅니다. 출발 성이 멀수록 소요 개월이 늘어납니다.</p>
     <div class="gift-list">${rows || '<p class="hint">경로를 찾을 수 없습니다.</p>'}</div>`,
    [
      {
        label: '뒤로',
        onClick: () => onBack?.(),
      },
      {
        label: '파견',
        primary: true,
        close: false,
        onClick: () => {
          const picked = $('#modal-body input[name="dispatch-agent"]:checked')?.value;
          if (!picked) {
            SFX.error();
            toast('파견장을 선택하세요.');
            return;
          }
          const r = game.startRecruitDispatch(targetId, picked);
          if (!r.ok) {
            SFX.error();
            toast(r.msg);
            return;
          }
          SFX.recruit();
          toast(r.msg, { silent: true });
          updateHud();
          closeModal();
          onBack?.();
        },
      },
    ]
  );
}

/* —— 장수 / 신규 생성 —— */
function renderGenerals() {
  SFX.nav();
  const list = $('#general-list');
  try {
  const gens = game
    .factionGenerals(game.state.playerFaction)
    .sort((a, b) => b.lea + b.war - (a.lea + a.war));
  list.innerHTML = gens
    .map((g) => {
      const skills = (g.skillIds || [])
        .map((sid) => SKILLS[sid])
        .filter(Boolean)
        .map((s) => `<span class="skill-tag" title="${escapeHtml(s.desc)}">${s.icon}${s.name}</span>`)
        .join('');
      const w = g.weaponId ? ITEMS[g.weaponId] : null;
      const weaponHtml = w
        ? `<span class="weapon-tag">${itemIconHtml(w)} ${escapeHtml(w.name)}</span>
           <button type="button" class="btn btn-sm btn-unequip" data-unequip="${g.id}">해제</button>`
        : '<span class="muted">무기 없음</span>';
      const rel = game.relationLabel(g);
      const relBits = [];
      if (rel.oath) relBits.push(`<span class="bond-tag oath" title="의형제">결 ${escapeHtml(rel.oath)}</span>`);
      if (rel.spouse) relBits.push(`<span class="bond-tag marriage" title="배우자">혼 ${escapeHtml(rel.spouse)}</span>`);
      if (rel.parents) relBits.push(`<span class="bond-tag family" title="부모">${escapeHtml(rel.parents)}</span>`);
      if (rel.children) relBits.push(`<span class="bond-tag family" title="자손">자 ${escapeHtml(rel.children)}</span>`);
      const st = game.generalCombatStats(g);
      const bonus =
        st.war !== g.war || st.lea !== g.lea || st.int !== g.int
          ? ` <small class="stat-bonus">(+무${st.war - g.war}/통${st.lea - g.lea}/지${st.int - g.int})</small>`
          : '';
      return `
    <div class="g-row">
      ${face(g)}
      <div class="g-row-main">
        <strong>${escapeHtml(g.name)} ${genderTag(g)}${g.custom ? ' <small class="tag-custom">신규</small>' : ''}${
          g.offspring ? ' <small class="tag-custom">자손</small>' : ''
        }
        <small class="tag-age">${game.getAge(g)}세 · ${game.activityLabel(g)}</small></strong>
        <span class="muted">${
          g.traveling
            ? `행군 → ${CITIES[g.travelTo]?.name || '?'}`
            : CITIES[g.city]?.name || '?'
        }</span>
        <div class="g-extra">${skills || '<span class="muted">특별 스킬 없음</span>'} · ${weaponHtml}</div>
        <div class="g-affinity">
          <span class="aff-loyal">충${g.loyalty ?? 70}</span>
          <span class="aff-favor">관${g.favor ?? 30}</span>
          <button type="button" class="btn btn-sm btn-gift" data-gift="${g.id}">선물</button>
        </div>
        ${relBits.length ? `<div class="g-bonds">${relBits.join('')}</div>` : ''}
      </div>
      <div class="g-stats">
        <span>통${g.lea}</span><span>무${g.war}</span><span>지${g.int}</span><span>정${g.pol}</span><span>매${g.cha}</span>${bonus}
      </div>
    </div>`;
    })
    .join('');
  } catch (err) {
    console.error(err);
    list.innerHTML = `<p class="hint">장수 목록을 그리지 못했습니다. ${escapeHtml(err.message || err)}</p>`;
    showScreen('generals');
    return;
  }
  list.querySelectorAll('[data-unequip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = game.unequipWeapon(btn.dataset.unequip);
      if (!r.ok) {
        SFX.error();
        toast(r.msg);
        return;
      }
      SFX.useItem();
      toast(r.msg, { silent: true });
      updateHud();
      renderGenerals();
    });
  });
  list.querySelectorAll('[data-gift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showGiftModal(btn.dataset.gift, null, () => renderGenerals());
    });
  });
  showScreen('generals');
}

function showRelationsModal() {
  const gens = game
    .factionGenerals(game.state.playerFaction)
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  if (gens.length < 2) {
    SFX.error();
    toast('인연을 맺을 장수가 부족합니다.');
    return;
  }

  const opt = (excludeId, filterFn) =>
    gens
      .filter((g) => g.id !== excludeId && (!filterFn || filterFn(g)))
      .map((g) => {
        const rel = game.relationLabel(g);
        const marks = [rel.oath && `결:${rel.oath}`, rel.spouse && `혼:${rel.spouse}`]
          .filter(Boolean)
          .join(' ');
        return `<option value="${g.id}">${g.name}${marks ? ` (${marks})` : ''}</option>`;
      })
      .join('');

  const body = `
    <p class="hint">같은 팀에 출진하면 전투력이 오릅니다. 혼인에는 관심 ${AFFINITY.marryFavorMin} 이상, 출산은 혼인 ${RELATION.birthMonthsMin}개월 뒤부터. 역사 부부는 실제 자손, 임의 혼인은 랜덤 능력 자손입니다.</p>
    <div class="relation-panel">
      <h4>의형제 <small>금 ${RELATION.brotherhoodCost.toLocaleString()} · 최대 ${RELATION.maxOathSize}명</small></h4>
      <label class="field">본인
        <select id="oath-a">${gens.map((g) => `<option value="${g.id}">${g.name}</option>`).join('')}</select>
      </label>
      <label class="field">상대
        <select id="oath-b">${opt(gens[0]?.id)}</select>
      </label>
      <button type="button" class="btn btn-sm" id="btn-do-oath">결의</button>
    </div>
    <div class="relation-panel">
      <h4>결혼 <small>금 ${RELATION.marriageCost.toLocaleString()} · 남녀</small></h4>
      <label class="field">본인
        <select id="marry-a">${gens.map((g) => `<option value="${g.id}">${g.name}</option>`).join('')}</select>
      </label>
      <label class="field">상대
        <select id="marry-b"></select>
      </label>
      <button type="button" class="btn btn-sm" id="btn-do-marry">혼인</button>
    </div>
  `;

  openModal('인연', body, [{ label: '닫기', primary: true }]);

  requestAnimationFrame(() => {
    const refreshOathB = () => {
      const a = $('#oath-a')?.value;
      const sel = $('#oath-b');
      if (!sel) return;
      sel.innerHTML = opt(a);
    };
    const refreshMarryB = () => {
      const a = game.getGeneral($('#marry-a')?.value);
      const sel = $('#marry-b');
      if (!sel || !a) return;
      const wantFemale = !game.isFemale(a);
      sel.innerHTML =
        opt(a.id, (g) => game.isFemale(g) === wantFemale && !g.spouseId && !a.spouseId) ||
        '<option value="">대상 없음</option>';
    };
    $('#oath-a')?.addEventListener('change', refreshOathB);
    $('#marry-a')?.addEventListener('change', refreshMarryB);
    refreshOathB();
    refreshMarryB();

    $('#btn-do-oath')?.addEventListener('click', () => {
      const r = game.formBrotherhood($('#oath-a').value, $('#oath-b').value);
      if (!r.ok) {
        SFX.error();
        toast(r.msg);
        return;
      }
      SFX.recruit();
      toast(r.msg, { silent: true });
      updateHud();
      closeModal();
      renderGenerals();
    });
    $('#btn-do-marry')?.addEventListener('click', () => {
      const b = $('#marry-b').value;
      if (!b) {
        SFX.error();
        toast('혼인 상대가 없습니다.');
        return;
      }
      const r = game.formMarriage($('#marry-a').value, b);
      if (!r.ok) {
        SFX.error();
        toast(r.msg);
        return;
      }
      SFX.recruit();
      toast(r.msg, { silent: true });
      updateHud();
      closeModal();
      renderGenerals();
    });
  });
}

function showCreateGeneralModal() {
  const cities = game.playerCities();
  if (!cities.length) {
    SFX.error();
    toast('아군 성이 없습니다.');
    return;
  }
  const cfg = CREATE_GENERAL;
  const defaults = { lea: 70, war: 70, int: 60, pol: 55, cha: 55 };

  const body = `
    <p class="hint">능력치 합 최대 <b>${cfg.pointBudget}</b> · 각 ${cfg.statMin}~${cfg.statMax}</p>
    <label class="field">이름
      <input type="text" id="cg-name" maxlength="8" placeholder="예: 조운비" />
    </label>
    <label class="field">배치 성
      <select id="cg-city">
        ${cities.map((id) => `<option value="${id}">${CITIES[id].name}</option>`).join('')}
      </select>
    </label>
    <label class="field">성별
      <select id="cg-gender">
        <option value="m">남</option>
        <option value="f">여</option>
      </select>
    </label>
    ${['lea', 'war', 'int', 'pol', 'cha']
      .map((k) => {
        const label = { lea: '통솔', war: '무력', int: '지력', pol: '정치', cha: '매력' }[k];
        return `<label class="field stat-field">${label} <b id="cg-${k}-v">${defaults[k]}</b>
          <input type="range" id="cg-${k}" min="${cfg.statMin}" max="${cfg.statMax}" value="${defaults[k]}" />
        </label>`;
      })
      .join('')}
    <p class="create-summary">합계 <b id="cg-total">0</b> / ${cfg.pointBudget} · 비용 금 <b id="cg-cost">0</b></p>
  `;

  openModal('신규 장수 등용', body, [
    { label: '취소' },
    {
      label: '등용',
      primary: true,
      close: false,
      onClick: () => {
        const r = game.createGeneral({
          name: $('#cg-name').value,
          lea: Number($('#cg-lea').value),
          war: Number($('#cg-war').value),
          int: Number($('#cg-int').value),
          pol: Number($('#cg-pol').value),
          cha: Number($('#cg-cha').value),
          cityId: $('#cg-city').value,
          gender: $('#cg-gender')?.value || 'm',
        });
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
          return;
        }
        closeModal();
        SFX.recruit();
        toast(`${r.general.name} 등용! (금 -${r.cost})`, { silent: true });
        updateHud();
        renderGenerals();
      },
    },
  ]);

  requestAnimationFrame(() => {
    const keys = ['lea', 'war', 'int', 'pol', 'cha'];
    const refresh = () => {
      let total = 0;
      keys.forEach((k) => {
        const v = Number($(`#cg-${k}`).value);
        $(`#cg-${k}-v`).textContent = v;
        total += v;
      });
      $('#cg-total').textContent = total;
      $('#cg-total').style.color = total > cfg.pointBudget ? '#c44' : 'var(--gold-bright)';
      $('#cg-cost').textContent = game
        .estimateCreateCost(...keys.map((k) => $(`#cg-${k}`).value))
        .toLocaleString();
    };
    keys.forEach((k) => $(`#cg-${k}`)?.addEventListener('input', refresh));
    refresh();
  });
}

function showReport() {
  const s = game.state;
  const body = `
    <ul class="report-list">
      ${s.log
        .slice(0, 12)
        .map((l) => `<li>${escapeHtml(l)}</li>`)
        .join('')}
    </ul>
    <p class="hint">성 ${game.playerCities().length}/${Object.keys(CITIES).length} · 전체 점령 시 통일</p>
  `;
  openModal('군정 보고', body, [{ label: '닫기', primary: true }]);
}

function showHelp() {
  openModal(
    '플레이 안내',
    `
    <ul class="help-list">
      <li>출정 시 <b>시대</b> 다음으로 <b>난이도</b>(입문·보통·난세·패왕)를 고릅니다. 높을수록 적 제후가 강하고 공격적이며, 아군 수입·시작 자원은 줄어듭니다.</li>
      <li>맵의 성을 눌러 내정·출병합니다. 아군 성은 <b>성당 월 1회</b> 내정·징병할 수 있으며, <b>금 없음</b>(회갈색)·<b>활동 완료</b>(어두운 회)로 색이 바뀝니다. 성마다 <b>성주</b>를 임명할 수 있습니다(지력+정치→내정·수확·복구, 통솔+정치→모병).</li>
      <li>농업/상업으로 수입을, 징병으로 병력을 늘리세요.</li>
      <li>성 <b>시장</b>에서 아이템을 사고, <b>아이템</b> 메뉴에서 사용합니다.</li>
      <li>화전은 다음 공격 전력을 높입니다. 점령 시 전리품이 나올 수 있습니다. <b>세력을 멸망</b>(마지막 성 점령)시키면 그 군주가 지닌 무기·아이템을 흡수합니다.</li>
      <li>출병 후 <b>진형 편성</b>에서 1~3팀으로 나누고 대장·부대장(최대 3)·시야·돌격 방향을 정합니다.</li>
      <li>팀 병력 상한은 <b>대장 통솔</b>에 비례합니다 (통솔 99 → 2만). 부대장·호부/전고/대장기로 늘릴 수 있습니다.</li>
      <li>대장·부대장 <b>지력 ${TROOP_CAP.moraleIntHold}+</b>이면 사기 하락을 막습니다.</li>
      <li>시야 반대에서 공격받으면 <b>배후</b> 피해가 커집니다.</li>
      <li>출병 시 <b>도발 / 침착 / 무시</b>로 심리전을 고릅니다. 일기토 수락은 지력에 좌우됩니다.</li>
      <li>전투는 턴마다 병력이 깎이는 공성 시뮬레이션입니다.</li>
      <li>명장에게는 <b>화공·매복·함정·돌파</b> 등 특별 스킬이 있으며, 전투 로그에 발동됩니다.</li>
      <li><b>전용 무기</b>는 해당 장수에게만 장착됩니다. 아이템에서 사용하거나 장수 일람에서 해제하세요.</li>
      <li><b>장수 → 인연</b>에서 의형제(최대 3명)·결혼을 맺을 수 있습니다. 같은 팀 출진 시 전투력 보너스.</li>
      <li>역사 부부는 <b>실제 자손</b>이, 임의 혼인은 <b>랜덤 능력 자손</b>이 태어납니다. (혼인 ${RELATION.birthMonthsMin}개월 이후)</li>
      <li><b>충성</b>이 낮으면 이탈할 수 있고, 전투력에도 영향이 있습니다. <b>관심</b>은 영입·혼인에 필요합니다.</li>
      <li>성/장수 화면의 <b>선물</b>로 금(${AFFINITY.giftCost}·충+${AFFINITY.giftLoyalty}) 또는 <b>아이템</b>(명차·비단·옥패 등, 아이템마다 충성·관심 수치 다름)을 줄 수 있습니다.</li>
      <li>게임을 이른 시대부터 시작하면, 역사 연도가 될 때 <b>원소·공손찬·유표</b> 등 새 제후가 기병할 수 있습니다. 예정 성이 점령되어 있으면 다른 중립 성에서, 군주·장수가 이미 다른 세력이면 그대로 둡니다.</li>
      <li>장수에게 <b>나이</b>가 있으며, ${AGE_RULES.marchMinAge}세 미만·사망·미등장은 목록에 표시되지 않고 출진할 수 없습니다. 역사적 사망·노환으로 세상을 뜹니다.</li>
      <li>군주가 죽으면 자손·심복이 계승하고, 후계가 없으면 패망합니다.</li>
      <li>맵 <b>인재</b> 또는 성 주둔 장수에서 재야·적장을 <b>영입</b>할 수 있습니다. <b>파견 영입</b>은 선택한 장수의 매력으로 설득하며, 출발 성이 멀수록 더 많은 개월이 걸립니다. 즉시 영입은 세력 최고 매력 기준입니다. 재야 영입비는 적장보다 낮고, <b>포로</b>는 매달 충성이 떨어져 설득이 쉬워집니다. <b>군주</b>를 포로로 잡거나 영입하면 관련 장수의 관심과 영입 확률이 올라갑니다.</li>
      <li><b>유언비어</b>는 지력이 높을수록 성공하기 쉽고, 성공 시 상대 충성이 떨어집니다.</li>
      <li>아군 성의 포로·재야는 <b>참수</b>할 수 있습니다. (잔혹하면 아군 충성·관심이 흔들릴 수 있음)</li>
      <li>출병·이동 기본 병력은 <b>1부대(${AFFINITY.troopUnit}명)</b>이며, 진형도 기본 1팀입니다. 아군 성 이동 시 <b>금·병량</b>도 보낼 수 있고, <b>장수만</b> 보낼 수도 있습니다.</li>
      <li>아군 성끼리는 <b>어디든</b> 이동 가능합니다. 도로 거리가 멀수록 <b>도착까지 개월(턴)</b>이 더 걸립니다. 공격은 인접 성만 즉시 가능합니다.</li>
      <li>맵 <b>외교</b>에서 다른 세력과 <b>동맹</b>을 맺을 수 있습니다 (최대 ${ALLIANCE.maxAllies}개국 · 제의 금 ${ALLIANCE.proposeCost}). 동맹끼리는 공격하지 않으며, 적 세력이 제의해 오기도 합니다. 파기하면 한동안 다시 맺을 수 없습니다.</li>
      <li>재직 중인 적 군주는 직접 영입할 수 없고(포로·재야는 가능), 충성이 낮아진 적장은 영입이 쉬워집니다.</li>
      <li><b>장수 → 신규 장수</b>로 나만의 장수를 만들 수 있습니다.</li>
      <li><b>전체 성을 모두</b> 점령하면 천하통일입니다.</li>
    </ul>
  `,
    [{ label: '알겠다', primary: true }]
  );
}

/* —— 아이템 UI —— */
function renderItems() {
  SFX.nav();
  const list = $('#item-list');
  const buff = game.state.battleBuff;
  const capBuff = game.state.troopCapBuff;
  const buffEl = $('#item-buff');
  const notes = [];
  if (buff) notes.push(`전투 대기: ${buff.name} (다음 공격 ×${buff.mult})`);
  if (capBuff) notes.push(`상한 대기: ${capBuff.name} (팀당 +${capBuff.amount.toLocaleString()})`);
  if (notes.length) {
    buffEl.hidden = false;
    buffEl.textContent = notes.join(' · ');
  } else {
    buffEl.hidden = true;
  }

  const items = game.inventoryList();
  if (!items.length) {
    list.innerHTML = '<p class="hint">소지 아이템이 없습니다. 성 시장에서 구입하세요.</p>';
  } else {
    list.innerHTML = items
      .map(
        (it) => `
      <div class="item-card ${it.rare ? 'rare' : ''}">
        ${itemIconHtml(it)}
        <div class="item-body">
          <strong>${escapeHtml(it.name)} <small>×${it.count}</small></strong>
          <p>${escapeHtml(it.desc)}</p>
          <button type="button" class="btn btn-sm" data-use="${it.id}">${
            it.slot === 'weapon' || it.effect?.type === 'equip_weapon' ? '장착' : '사용'
          }</button>
        </div>
      </div>`
      )
      .join('');
    list.querySelectorAll('[data-use]').forEach((btn) => {
      btn.addEventListener('click', () => showUseItemModal(btn.dataset.use));
    });
  }
  showScreen('items');
}

function showShopModal(cityId) {
  const c = game.state.cities[cityId];
  const catalog = game.shopCatalog();
  const body = `
    <p class="hint">${CITIES[cityId].name} 금고 ${c.gold.toLocaleString()} · 희귀품은 몇 달마다 교체</p>
    <div class="shop-list">
      ${catalog
        .map(
          (it) => `
        <div class="item-card shop ${it.rare ? 'rare' : ''}">
          ${itemIconHtml(it)}
          <div class="item-body">
            <strong>${escapeHtml(it.name)}${it.rare ? ' · 희귀' : ''}</strong>
            <p>${escapeHtml(it.desc)}</p>
            <button type="button" class="btn btn-sm" data-buy="${it.id}">구입 ${it.price}</button>
          </div>
        </div>`
        )
        .join('')}
    </div>
  `;
  openModal('시장', body, [{ label: '닫기', primary: true }]);
  requestAnimationFrame(() => {
    $$('#modal-body [data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = game.buyItem(cityId, btn.dataset.buy);
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.buy();
          toast(`${r.item.name} 구입`, { silent: true });
          updateHud();
          renderMap();
          showShopModal(cityId);
        }
      });
    });
  });
}

function showUseItemModal(itemId) {
  const item = ITEMS[itemId];
  if (!item) return;
  const cities = game.playerCities();
  let gens = game.factionGenerals(game.state.playerFaction);
  const cityTypes = ['gold', 'food', 'troops', 'farm', 'commerce', 'defense'];
  const needsCity = cityTypes.includes(item.effect.type);
  const needsGen = !!item.needsGeneral;
  const isWeapon = item.slot === 'weapon' || item.effect.type === 'equip_weapon';

  if (isWeapon && item.exclusiveTo?.length) {
    gens = gens.filter((g) => item.exclusiveTo.includes(g.id));
  }

  let fields = `<div class="use-item-head">${itemIconHtml(item)}<p class="hint">${escapeHtml(item.desc)}</p></div>`;
  if (needsCity) {
    fields += `<label class="field">대상 성
      <select id="use-city">${cities
        .map((id) => `<option value="${id}">${CITIES[id].name}</option>`)
        .join('')}</select>
    </label>`;
  }
  if (needsGen) {
    const options =
      gens
        .map((g) => {
          const cur = g.weaponId ? ITEMS[g.weaponId]?.name : null;
          const mark = cur ? ` · 장착:${cur}` : '';
          return `<option value="${g.id}">${g.name} (${CITIES[g.city]?.name || '?'})${mark}</option>`;
        })
        .join('') || '<option value="">장착 가능 장수 없음</option>';
    fields += `<label class="field">${isWeapon ? '장착 장수' : '대상 장수'}
      <select id="use-gen">${options}</select>
    </label>`;
    if (isWeapon && !gens.length) {
      fields += `<p class="hint">이 무기는 전용 장수가 아군에 없습니다.</p>`;
    }
  }
  if (!needsCity && !needsGen) {
    fields += `<p class="hint">즉시 효과가 적용됩니다.</p>`;
  }

  openModal(isWeapon ? `${item.name} 장착` : `${item.name} 사용`, fields, [
    { label: '취소' },
    {
      label: isWeapon ? '장착' : '사용',
      primary: true,
      onClick: () => {
        if (isWeapon && !gens.length) {
          SFX.error();
          toast('장착할 장수가 없습니다.');
          return;
        }
        const r = game.useItem(itemId, {
          cityId: needsCity ? $('#use-city')?.value : cities[0] || null,
          generalId: needsGen ? $('#use-gen')?.value : null,
        });
        if (!r.ok) {
          SFX.error();
          toast(r.msg);
        } else {
          SFX.useItem();
          toast(r.msg, { silent: true });
          updateHud();
          renderItems();
        }
      },
    },
  ]);
}

function showGameOver(type) {
  const f = factionView(game.state.playerFaction);
  if (type === 'victory') {
    SFX.victory();
    openModal(
      '천하통일',
      `<p class="ending">${escapeHtml(livingRulerName(game.state.playerFaction) || f.ruler)}이(가) 대륙을 평정하였다.<br/>${game.dateLabel()}</p>
       <p class="hint">난이도 ${escapeHtml(game.difficulty().name)} · 난세가 끝나고, 새로운 역사가 시작된다.</p>`,
      [
        {
          label: '타이틀로',
          primary: true,
          onClick: () => showScreen('title'),
        },
      ]
    );
  } else {
    SFX.defeat();
    openModal(
      '패망',
      `<p class="ending">세력이 멸망하였다…<br/>중원은 다른 이의 것이 되었다.</p>
       <p class="hint">난이도 ${escapeHtml(game.difficulty().name)}</p>`,
      [
        {
          label: '타이틀로',
          primary: true,
          onClick: () => showScreen('title'),
        },
      ]
    );
  }
}

function endTurn() {
  openModal('다음 달로 넘기겠습니까?', '<p class="hint">수입·소모가 처리되고 타 세력이 행동합니다.</p>', [
    { label: '취소' },
    {
      label: '진행',
      primary: true,
      onClick: () => {
        const { aiReports, win, stories, births, affinityMsgs, lifeMsgs, marchMsgs, missionMsgs, allianceMsgs } =
          game.endTurn();
        SFX.turn();
        updateHud();
        renderMap();
        if (allianceMsgs?.length) toast(allianceMsgs[0], { silent: true });
        else if (missionMsgs?.length) toast(missionMsgs[0], { silent: true });
        else if (marchMsgs?.length) toast(marchMsgs[0], { silent: true });
        else if (lifeMsgs?.length) toast(lifeMsgs[0], { silent: true });
        else if (births?.length) toast(births[0], { silent: true });
        else if (affinityMsgs?.length) toast(affinityMsgs[0], { silent: true });
        else if (aiReports.length) toast(aiReports[0], { silent: true });
        else toast(`${game.dateLabel()}`, { silent: true });
        queueStories(stories);
        if (win) showGameOver(win);
      },
    },
  ]);
}

function initUI() {
  renderEras();
  renderDifficulties();
  renderFactions();
  syncMuteUI();

  const unlock = () => SFX.unlock();
  document.addEventListener('pointerdown', unlock, { once: true });

  $('#btn-mute')?.addEventListener('click', toggleMute);
  $('#btn-mute-hud')?.addEventListener('click', toggleMute);

  $('#btn-start').addEventListener('click', () => {
    SFX.click();
    showScreen('era');
  });
  $('#btn-lore').addEventListener('click', () => {
    SFX.unlock();
    renderLoreScreen();
  });
  $('#btn-prologue-go').addEventListener('click', beginCampaign);

  $$('.btn-back').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.nav();
      const t = btn.dataset.back;
      if (t === 'map') {
        renderMap();
        updateHud();
      }
      if (t === 'difficulty') renderDifficulties();
      if (t === 'faction') renderFactions();
      showScreen(t);
    });
  });

  $('#btn-generals').addEventListener('click', renderGenerals);
  $('#btn-diplomacy')?.addEventListener('click', showDiplomacyModal);
  $('#btn-alliance')?.addEventListener('click', showAllianceModal);
  $('#btn-items').addEventListener('click', renderItems);
  $('#btn-create-general').addEventListener('click', showCreateGeneralModal);
  $('#btn-relations').addEventListener('click', () => {
    SFX.click();
    showRelationsModal();
  });
  $('#btn-open-report').addEventListener('click', showReport);
  $('#btn-story-log').addEventListener('click', () => {
    SFX.click();
    showStoryLog();
  });
  $('#btn-end-turn').addEventListener('click', endTurn);
  $('#btn-battle-next').addEventListener('click', finishBattle);
  $('#btn-city-next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextId = nextOwnedCity(game.state.selectedCity);
    if (!nextId) return;
    SFX.click();
    openCity(nextId);
  });

  $('#modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') closeModal();
  });
}
