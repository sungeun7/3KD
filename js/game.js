/** 게임 로직: 턴, 전투, AI, 행동 */

var Game = class Game {
  constructor() {
    this.state = null;
  }

  start(factionId, eraId = 'three_kingdoms', difficultyId = 'normal') {
    this.state = createInitialState(factionId, eraId, difficultyId);
    this.refreshShopRare();
    Object.keys(FACTIONS).forEach((fid) => this.autoAssignGovernors(fid));
    return this.state;
  }

  difficulty() {
    return getDifficulty(this.state?.difficultyId);
  }

  factionInfo(fid = null) {
    const id = fid || this.state?.playerFaction;
    return resolveFaction(id, this.state?.eraId) || FACTIONS[id];
  }

  getCity(id) {
    return { ...CITIES[id], ...this.state.cities[id] };
  }

  getGeneral(id) {
    return this.state.generals.find((g) => g.id === id);
  }

  playerCities() {
    return Object.keys(this.state.cities).filter(
      (id) => this.state.cities[id].owner === this.state.playerFaction
    );
  }

  factionCities(fid) {
    return Object.keys(this.state.cities).filter((id) => this.state.cities[id].owner === fid);
  }

  playerResources() {
    const cities = this.playerCities();
    return cities.reduce(
      (acc, id) => {
        const c = this.state.cities[id];
        acc.gold += c.gold;
        acc.food += c.food;
        acc.troops += c.troops;
        return acc;
      },
      { gold: 0, food: 0, troops: 0 }
    );
  }

  generalsInCity(cityId) {
    const ids = this.state.cities[cityId].generalIds;
    return ids.map((id) => this.getGeneral(id)).filter((g) => this.isListed(g));
  }

  factionGenerals(fid) {
    return this.state.generals.filter((g) => g.faction === fid && this.isListed(g));
  }

  /** 재야로 만들며 이전 세력 기록 */
  setGeneralFree(g, fromFaction = null) {
    if (!g) return;
    const prev =
      fromFaction ||
      (g.faction && g.faction !== 'free' && FACTIONS[g.faction] ? g.faction : null);
    if (prev) g.formerFaction = prev;
    g.faction = 'free';
  }

  isCaptive(g) {
    return !!(g && g.captive && (g.faction === 'free' || !FACTIONS[g.faction]));
  }

  /** 전투·멸망으로 포로화 */
  markCaptive(g, fromFaction = null) {
    if (!g) return;
    this.setGeneralFree(g, fromFaction);
    g.captive = true;
    const start = AFFINITY.captiveStartLoyalty;
    g.loyalty = Math.min(g.loyalty || start, start);
  }

  /** 군주와 같은 세력·의형제·배우자 */
  rulerRelatedGenerals(ruler, domainFaction = null) {
    if (!ruler) return [];
    const domain = domainFaction || this.rulerDomainFaction(ruler);
    const oath = new Set(ruler.oathIds || []);
    return this.state.generals.filter((x) => {
      if (!x || !x.alive || x.dormant || x.id === ruler.id) return false;
      if (!this.isListed(x)) return false;
      if (x.faction === this.state.playerFaction) return false;
      if (oath.has(x.id)) return true;
      if (ruler.spouseId && x.id === ruler.spouseId) return true;
      if (
        domain &&
        (x.faction === domain || x.formerFaction === domain || x.originFaction === domain)
      ) {
        return true;
      }
      return false;
    });
  }

  /** 해당 장수가 어느 세력의 군주(이름)인지 */
  rulerDomainFaction(g) {
    if (!g) return null;
    const check = (fid) => {
      if (!fid || !FACTIONS[fid]) return false;
      return this.factionInfo(fid)?.ruler === g.name;
    };
    for (const fid of [g.faction, g.formerFaction, g.originFaction]) {
      if (check(fid)) return fid;
    }
    for (const fid of Object.keys(FACTIONS)) {
      if (check(fid)) return fid;
    }
    return null;
  }

  isRulerGeneral(g) {
    return !!this.rulerDomainFaction(g);
  }

  /** 군주 영입 시: 같은 세력·의형제·배우자 관심↑·영입보너스 */
  applyRulerRecruitBonus(ruler, domainFaction = null) {
    const related = this.rulerRelatedGenerals(ruler, domainFaction);
    related.forEach((x) => {
      this.adjustFavor(x, AFFINITY.rulerRecruitFavor);
      x.recruitBonus = (x.recruitBonus || 0) + AFFINITY.rulerRecruitChanceBonus;
      if (x.faction !== 'free' && FACTIONS[x.faction]) {
        this.adjustLoyalty(x, -6);
      }
    });
    return related.length;
  }

  /**
   * 군주가 다른 세력에 편입(포로·멸망)되면 본인·관련 장수의 관심↑.
   * 같은 달에 중복 적용하지 않음.
   */
  applyRulerAbsorbFavor(ruler, domainFaction = null) {
    if (!ruler) return 0;
    const stamp = this.state.year * 12 + this.state.month;
    if (ruler.rulerAbsorbAt === stamp) return 0;
    ruler.rulerAbsorbAt = stamp;
    this.adjustFavor(ruler, AFFINITY.rulerAbsorbSelfFavor);
    const related = this.rulerRelatedGenerals(ruler, domainFaction);
    related.forEach((x) => {
      this.adjustFavor(x, AFFINITY.rulerAbsorbFavor);
      x.recruitBonus = (x.recruitBonus || 0) + AFFINITY.rulerAbsorbChanceBonus;
      if (x.faction !== 'free' && FACTIONS[x.faction]) {
        this.adjustLoyalty(x, -8);
      }
    });
    return related.length;
  }

  dateLabel() {
    return `${this.state.year}년 ${MONTHS[this.state.month]}`;
  }

  addLog(msg) {
    this.state.log.unshift(msg);
    if (this.state.log.length > 40) this.state.log.pop();
  }

  getAge(general) {
    if (!general?.birthYear) return 30;
    return this.state.year - general.birthYear;
  }

  /** UI·목록에 표시할지 (사망·미등장·미성년 제외) */
  isListed(general) {
    if (!general || !general.alive || general.dormant) return false;
    if (this.getAge(general) < AGE_RULES.marchMinAge) return false;
    return true;
  }

  /** 출진·대장 가능 */
  isActive(general) {
    if (!this.isListed(general)) return false;
    if (general.traveling) return false;
    if (general.activeFrom != null && this.state.year < general.activeFrom) return false;
    return true;
  }

  isRetired(general) {
    return general && general.alive && this.getAge(general) >= AGE_RULES.retireAge;
  }

  activityLabel(general) {
    if (!general) return '';
    if (general.dormant || !general.alive) return '미등장';
    if (general.traveling) {
      const to = general.travelTo ? CITIES[general.travelTo]?.name : '?';
      const onMission = (this.state.missions || []).some((m) => m.agentId === general.id);
      return onMission ? `파견중→${to}` : `이동중→${to}`;
    }
    if (!this.isActive(general)) {
      const age = this.getAge(general);
      if (age < AGE_RULES.marchMinAge) return '미성년';
      if (general.activeFrom != null && this.state.year < general.activeFrom) return '미활동';
      return '비활동';
    }
    if (this.isRetired(general)) return '노장';
    return '활동';
  }

  activeGenerals(fid) {
    return this.factionGenerals(fid).filter((g) => this.isActive(g));
  }

  getRulerGeneral() {
    const fid = this.state.playerFaction;
    if (this.state.rulerGeneralId) {
      const g = this.getGeneral(this.state.rulerGeneralId);
      if (g?.alive && g.faction === fid) return g;
    }
    const name = this.state.rulerName || FACTIONS[fid]?.ruler;
    return this.factionGenerals(fid).find((g) => g.name === name) || null;
  }

  killGeneral(general, reason = '사망') {
    if (!general || !general.alive) return { ok: false, msgs: [] };
    const msgs = [];
    const wasPlayer = general.faction === this.state.playerFaction;
    const ruler = this.getRulerGeneral();
    const wasRuler = wasPlayer && ruler && ruler.id === general.id;

    general.alive = false;
    general.dormant = false;
    const city = this.state.cities[general.city];
    if (city) city.generalIds = city.generalIds.filter((id) => id !== general.id);

    if (general.traveling && this.state.marches?.length) {
      this.state.marches.forEach((m) => {
        m.generalIds = (m.generalIds || []).filter((id) => id !== general.id);
      });
    }
    if (this.state.missions?.length) {
      this.state.missions = this.state.missions.filter((m) => m.agentId !== general.id);
    }
    if (general.traveling) {
      general.traveling = false;
      general.travelTo = null;
      general.travelFrom = null;
    }

    if (general.spouseId) {
      const sp = this.getGeneral(general.spouseId);
      if (sp) sp.spouseId = null;
      general.spouseId = null;
    }
    (general.oathIds || []).forEach((oid) => {
      const o = this.getGeneral(oid);
      if (o) o.oathIds = (o.oathIds || []).filter((id) => id !== general.id);
    });
    general.oathIds = [];

    const msg = `${general.name}이(가) ${reason}하였다. (${this.getAge(general)}세)`;
    this.addLog(msg);
    msgs.push(msg);

    if (wasRuler) {
      const heirMsg = this.succeedRuler(general);
      if (heirMsg) msgs.push(heirMsg);
    }
    return { ok: true, msgs };
  }

  /** 참수: 아군 성에 있는 재야·포로(비아군) 처형 */
  executeGeneral(generalId) {
    const g = this.getGeneral(generalId);
    if (!g || !g.alive) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (g.faction === this.state.playerFaction) {
      return { ok: false, msg: '아군 장수는 참수할 수 없습니다.' };
    }
    const city = this.state.cities[g.city];
    if (!city || city.owner !== this.state.playerFaction) {
      return { ok: false, msg: '아군 성에 있는 장수만 참수할 수 있습니다.' };
    }
    const fInfo = FACTIONS[g.faction] ? this.factionInfo(g.faction) : null;
    if (fInfo?.ruler === g.name) {
      return { ok: false, msg: '적 군주는 참수할 수 없습니다. (포로로 잡아야 합니다)' };
    }

    const name = g.name;
    const r = this.killGeneral(g, '참수로 생을 마감');
    this.factionGenerals(this.state.playerFaction).forEach((x) => {
      if (x.cha >= 80) this.adjustLoyalty(x, -2);
      if (x.int >= 85) this.adjustFavor(x, -1);
    });
    const msg = `${name}을(를) 참수하였다.`;
    this.addLog(msg);
    return { ok: true, msg, msgs: r.msgs };
  }

  succeedRuler(deadRuler) {
    const fid = this.state.playerFaction;
    const heirs = (deadRuler.childIds || [])
      .map((id) => this.getGeneral(id))
      .filter((g) => g && g.alive && g.faction === fid && this.isActive(g))
      .sort((a, b) => b.lea + b.cha - (a.lea + a.cha));
    let heir = heirs[0];
    if (!heir) {
      heir = this.activeGenerals(fid).sort((a, b) => b.loyalty - a.loyalty || b.lea - a.lea)[0];
    }
    if (!heir) {
      this.state.gameOver = 'defeat';
      const msg = '군주가 죽고 뒤를 이을 장수가 없어 세력이 무너졌다…';
      this.addLog(msg);
      return msg;
    }
    this.state.rulerGeneralId = heir.id;
    this.state.rulerName = heir.name;
    heir.loyalty = 100;
    heir.favor = 100;
    const msg = `${heir.name}이(가) 뒤를 이어 군주가 되었다.`;
    this.addLog(msg);
    return msg;
  }

  /** 새해: 등장·사망·자연사 */
  processYearlyLife() {
    const msgs = [];
    const year = this.state.year;

    // 역사적 등장 (출생연도 도달)
    this.state.generals.forEach((g) => {
      if (!g.dormant || g.alive) return;
      if (year < g.birthYear) return;
      g.dormant = false;
      g.alive = true;
      const cityId =
        g.city ||
        (g.fatherId && this.getGeneral(g.fatherId)?.city) ||
        this.playerCities()[0] ||
        Object.keys(this.state.cities)[0];
      g.city = cityId;
      const city = this.state.cities[cityId];
      if (city && !city.generalIds.includes(g.id)) city.generalIds.push(g.id);
      // 부모가 플레이어 세력이면 소속 맞춤
      const father = g.fatherId ? this.getGeneral(g.fatherId) : null;
      if (father?.alive && father.faction !== 'free') {
        g.faction = father.faction;
      }
      const msg = `${year}년, ${g.name}이(가) 세상에 모습을 드러냈다. (${this.getAge(g)}세)`;
      this.addLog(msg);
      msgs.push(msg);
    });

    // 사망
    [...this.state.generals].forEach((g) => {
      if (!g.alive || g.dormant) return;
      const age = this.getAge(g);
      if (g.deathYear != null && year >= g.deathYear) {
        const r = this.killGeneral(g, `${year}년 세상을`);
        msgs.push(...r.msgs);
        return;
      }
      if (age >= AGE_RULES.naturalDeathAge && g.deathYear == null) {
        if (Math.random() < AGE_RULES.naturalDeathChance) {
          const r = this.killGeneral(g, '병으로 세상을');
          msgs.push(...r.msgs);
        }
      }
    });

    return msgs;
  }

  /** 후기 시대 연도 도달 시 신규 제후 기병 */
  processEraEmergence() {
    const stories = [];
    if (!this.state.emergedEras) this.state.emergedEras = [this.state.eraId];

    const eras = Object.values(ERAS).sort(
      (a, b) => a.year - b.year || (a.month || 0) - (b.month || 0)
    );

    for (const era of eras) {
      if (this.state.emergedEras.includes(era.id)) continue;
      if (era.year < (this.state.startYear || 0)) {
        this.state.emergedEras.push(era.id);
        continue;
      }
      if (era.year > this.state.year) continue;
      if (era.year === this.state.year && (era.month || 0) > this.state.month) continue;

      const result = this.emergeEraFactions(era);
      this.state.emergedEras.push(era.id);
      if (result.story) {
        this.state.storySeen.push(result.story.id);
        this.state.storyLog.push({
          id: result.story.id,
          title: result.story.title,
          at: this.dateLabel(),
        });
        stories.push(result.story);
      }
      if (result.log) this.addLog(result.log);
    }
    return stories;
  }

  emergeEraFactions(era) {
    const lines = [];
    const playable = era.playable || [];

    playable.forEach((fid) => {
      if (fid === this.state.playerFaction) return;
      if (this.factionCities(fid).length > 0) return;

      const info = resolveFaction(fid, era.id);
      if (!info) return;

      const ruler = this.state.generals.find((g) => g.name === info.ruler);
      if (!ruler || !ruler.alive || ruler.dormant) {
        lines.push(`${info.ruler}을(를) 찾을 수 없어 ${info.name} 기병이 무산되었다.`);
        return;
      }
      if (ruler.faction !== 'free') {
        const side =
          ruler.faction === this.state.playerFaction
            ? '아군'
            : this.factionInfo(ruler.faction)?.name || ruler.faction;
        lines.push(`${ruler.name}은(는) 이미 ${side} 휘하라 ${info.name} 깃발을 올리지 않았다.`);
        return;
      }

      const preferred = [...(info.startCities || [])];
      const claimed = [];
      preferred.forEach((cid) => {
        const c = this.state.cities[cid];
        if (c && c.owner === 'neutral') claimed.push(cid);
      });

      if (!claimed.length) {
        const capitalHint = preferred[0] || null;
        const neutrals = Object.keys(this.state.cities).filter(
          (id) => this.state.cities[id].owner === 'neutral'
        );
        if (!neutrals.length) {
          lines.push(`${info.ruler}이(가) 기병하려 했으나 비어 있는 성이 없었다.`);
          return;
        }
        neutrals.sort((a, b) => {
          if (!capitalHint) return 0;
          return this.pathDistance(capitalHint, a) - this.pathDistance(capitalHint, b);
        });
        claimed.push(neutrals[0]);
        lines.push(
          `${CITIES[preferred[0]]?.name || '본거지'}가 이미 점령되어 ${info.ruler}은(는) ${CITIES[claimed[0]].name}에서 기병하였다.`
        );
      }

      claimed.forEach((cid, i) => {
        const c = this.state.cities[cid];
        c.owner = fid;
        c.troops = Math.max(c.troops, 4500 + (i === 0 ? 3500 : 1500));
        c.gold = Math.max(c.gold, 1800 + (i === 0 ? 1200 : 400));
        c.food = Math.max(c.food, 2500 + (i === 0 ? 1500 : 600));
        c.actedThisMonth = false;
      });

      const capital = claimed[0];
      this.placeGeneralInFaction(ruler, fid, capital, 100);
      const joined = [ruler.name];

      const rosterIds = eraRosterIds(era, fid);
      rosterIds.forEach((gid) => {
        if (gid === ruler.id) return;
        const g = this.getGeneral(gid);
        if (!g || !g.alive || g.dormant) return;
        if (g.faction !== 'free') return;
        const home =
          (era.generalCity && era.generalCity[gid] && claimed.includes(era.generalCity[gid])
            ? era.generalCity[gid]
            : null) || capital;
        this.placeGeneralInFaction(g, fid, home, 85);
        joined.push(g.name);
      });

      const cityNames = claimed.map((id) => CITIES[id].name).join('·');
      lines.push(
        `${info.ruler}이(가) ${info.name}의 깃발을 세웠다! (${cityNames} · ${joined.join('·')})`
      );
    });

    if (!lines.length) {
      return {
        log: `[시대] ${era.name}의 기운이 감돌았으나 새로운 기병은 없었다.`,
        story: null,
      };
    }

    const story = {
      id: `era_rise_${era.id}`,
      title: era.name,
      text: [`${era.year}년 — ${era.blurb}`, ...lines],
    };
    return {
      log: `[시대] ${era.name}: ${lines[0]}`,
      story,
    };
  }

  placeGeneralInFaction(general, fid, cityId, loyalty = 85) {
    if (!general || !cityId || !this.state.cities[cityId]) return;
    const prev = general.city ? this.state.cities[general.city] : null;
    if (prev) prev.generalIds = prev.generalIds.filter((id) => id !== general.id);
    general.faction = fid;
    general.city = cityId;
    general.loyalty = loyalty;
    general.favor = Math.max(general.favor || 30, 40);
    general.captive = false;
    general.traveling = false;
    general.travelTo = null;
    general.travelFrom = null;
    if (!this.state.cities[cityId].generalIds.includes(general.id)) {
      this.state.cities[cityId].generalIds.push(general.id);
    }
  }

  /** 스토리 이벤트 검사 */
  checkStoryEvents() {
    const fired = [];
    const seen = new Set(this.state.storySeen || []);
    const yearOffset = this.state.year - (this.state.startYear || 184);
    const cityCount = this.playerCities().length;
    const owned = new Set(this.playerCities());

    for (const ev of STORY_EVENTS) {
      if (seen.has(ev.id)) continue;
      const w = ev.when || {};

      if (w.cities) {
        if (!w.cities.every((c) => owned.has(c))) continue;
      }
      if (w.minCities != null && cityCount < w.minCities) continue;
      if (w.year != null && this.state.year !== w.year) continue;
      if (w.yearOffset != null && yearOffset !== w.yearOffset) continue;
      if (w.month != null && this.state.month !== w.month) continue;

      // 절대연도 이벤트는 month 조건이 있으면 해당 월만
      // year만 있으면 그 해 1월(month 0)에만 — month 미지정이면 통과하지 않도록 year 단독은 month 0 요구
      if (w.year != null && w.month == null && this.state.month !== 0) continue;

      this.state.storySeen.push(ev.id);
      this.state.storyLog.push({ id: ev.id, title: ev.title, at: this.dateLabel() });
      this.addLog(`[스토리] ${ev.title}`);
      fired.push(ev);
    }
    return fired;
  }

  /** 신규 장수 생성 */
  createGeneral({ name, lea, war, int, pol, cha, cityId, gender = 'm' }) {
    const cfg = CREATE_GENERAL;
    const trimmed = (name || '').trim();
    if (!trimmed || trimmed.length > 8) {
      return { ok: false, msg: '이름은 1~8글자로 입력하세요.' };
    }
    if (this.state.generals.some((g) => g.name === trimmed)) {
      return { ok: false, msg: '같은 이름의 장수가 이미 있습니다.' };
    }

    const stats = { lea, war, int, pol, cha };
    for (const [k, v] of Object.entries(stats)) {
      const n = Number(v);
      if (!Number.isFinite(n) || n < cfg.statMin || n > cfg.statMax) {
        return { ok: false, msg: `능력치는 ${cfg.statMin}~${cfg.statMax} 사이여야 합니다.` };
      }
      stats[k] = Math.round(n);
    }

    const total = stats.lea + stats.war + stats.int + stats.pol + stats.cha;
    if (total > cfg.pointBudget) {
      return { ok: false, msg: `능력치 합이 ${cfg.pointBudget}을(를) 초과합니다. (현재 ${total})` };
    }

    const cities = this.playerCities();
    if (!cities.length) return { ok: false, msg: '배치할 아군 성이 없습니다.' };
    const target = cityId && cities.includes(cityId) ? cityId : cities[0];
    const c = this.state.cities[target];
    const cost = cfg.baseCost + Math.max(0, total - 250) * cfg.costPerPoint;
    if (c.gold < cost) {
      return { ok: false, msg: `${CITIES[target].name}에 금 ${cost}이 필요합니다.` };
    }

    const id = `custom_${Date.now().toString(36)}_${Math.floor(Math.random() * 1000)}`;
    const general = {
      id,
      name: trimmed,
      faction: this.state.playerFaction,
      ...stats,
      city: target,
      hp: 100,
      loyalty: 85,
      favor: 55,
      alive: true,
      dormant: false,
      birthYear: this.state.year - 28,
      deathYear: null,
      activeFrom: this.state.year - 12,
      custom: true,
      skillIds: [],
      weaponId: null,
      gender: gender === 'f' ? 'f' : 'm',
      oathIds: [],
      spouseId: null,
      fatherId: null,
      motherId: null,
      childIds: [],
      marriedMonths: 0,
      monthsSinceBirth: 99,
      captive: false,
    };

    c.gold -= cost;
    c.generalIds.push(id);
    this.state.generals.push(general);
    this.addLog(`${trimmed}을(를) 신규 장수로 등용하였다. (${CITIES[target].name}, 금 -${cost})`);
    return { ok: true, general, cost, cityId: target };
  }

  estimateCreateCost(lea, war, int, pol, cha) {
    const total = Number(lea) + Number(war) + Number(int) + Number(pol) + Number(cha);
    return CREATE_GENERAL.baseCost + Math.max(0, total - 250) * CREATE_GENERAL.costPerPoint;
  }

  richestPlayerCity() {
    const cities = this.playerCities();
    if (!cities.length) return null;
    return cities.reduce((best, id) =>
      this.state.cities[id].gold > this.state.cities[best].gold ? id : best
    );
  }

  payFromCity(amount) {
    const cityId = this.richestPlayerCity();
    if (!cityId) return { ok: false, msg: '아군 성이 없습니다.' };
    const c = this.state.cities[cityId];
    if (c.gold < amount) {
      return { ok: false, msg: `${CITIES[cityId].name}에 금 ${amount}이 필요합니다.` };
    }
    c.gold -= amount;
    return { ok: true, cityId, city: c };
  }

  monthStamp() {
    return (this.state.year || 0) * 12 + (this.state.month || 0);
  }

  ensureDiplomacy() {
    if (!this.state.alliances) this.state.alliances = [];
    if (!this.state.allianceOffers) this.state.allianceOffers = [];
    if (!this.state.allianceCooldown) this.state.allianceCooldown = {};
  }

  allianceKey(a, b) {
    return [a, b].sort().join('|');
  }

  livingFactions() {
    return Object.keys(FACTIONS).filter((fid) => this.factionCities(fid).length > 0);
  }

  alliesOf(fid) {
    this.ensureDiplomacy();
    return (this.state.alliances || [])
      .filter((x) => x.a === fid || x.b === fid)
      .map((x) => (x.a === fid ? x.b : x.a))
      .filter((id) => this.factionCities(id).length > 0);
  }

  areAllied(a, b) {
    if (!a || !b || a === b) return false;
    this.ensureDiplomacy();
    const key = this.allianceKey(a, b);
    return (this.state.alliances || []).some((x) => this.allianceKey(x.a, x.b) === key);
  }

  factionsNeighbor(a, b) {
    return this.factionCities(a).some((cid) =>
      (CITIES[cid]?.neighbors || []).some((n) => this.state.cities[n]?.owner === b)
    );
  }

  allianceOnCooldown(a, b) {
    this.ensureDiplomacy();
    const until = this.state.allianceCooldown[this.allianceKey(a, b)] || 0;
    return this.monthStamp() < until;
  }

  cooldownLeft(a, b) {
    this.ensureDiplomacy();
    return Math.max(0, (this.state.allianceCooldown[this.allianceKey(a, b)] || 0) - this.monthStamp());
  }

  setAllianceCooldown(a, b, months) {
    this.ensureDiplomacy();
    this.state.allianceCooldown[this.allianceKey(a, b)] = this.monthStamp() + months;
  }

  shiftFactionFavor(fid, delta) {
    this.state.generals.forEach((g) => {
      if (g.alive && g.faction === fid) this.adjustFavor(g, delta);
    });
  }

  clearFactionDiplomacy(fid) {
    this.ensureDiplomacy();
    this.state.alliances = this.state.alliances.filter((x) => x.a !== fid && x.b !== fid);
    this.state.allianceOffers = this.state.allianceOffers.filter((o) => o.from !== fid && o.to !== fid);
  }

  formAlliance(a, b) {
    if (!a || !b || a === b || this.areAllied(a, b)) return false;
    this.ensureDiplomacy();
    this.state.alliances.push({
      a,
      b,
      year: this.state.year,
      month: this.state.month,
    });
    this.state.allianceOffers = this.state.allianceOffers.filter(
      (o) =>
        !((o.from === a && o.to === b) || (o.from === b && o.to === a))
    );
    return true;
  }

  calcAllianceChance(targetFid) {
    const player = this.state.playerFaction;
    if (!targetFid || targetFid === player) return 0;
    const ruler = this.getRulerGeneral();
    const cha = ruler?.cha || 50;
    const myN = this.playerCities().length;
    const theirN = this.factionCities(targetFid).length;
    const total = Object.keys(this.state.cities).length || 1;
    let chance = ALLIANCE.acceptBase + (cha - 55) * 0.45 + (this.difficulty().allianceAccept || 0);
    if (this.factionsNeighbor(player, targetFid)) chance += 14;
    if (theirN < myN) chance += 8;
    if (theirN > myN * 1.5) chance -= 12;
    if (myN >= theirN * 2.5) chance -= 16;
    if (myN / total >= 0.35) chance -= 10;
    const theirRuler = this.findFactionRulerGeneral(targetFid);
    if (theirRuler) {
      chance += (theirRuler.favor || 20) / 5;
      chance -= Math.max(0, (theirRuler.cha || 50) - 70) * 0.25;
    }
    return Math.max(8, Math.min(82, Math.round(chance)));
  }

  canProposeAlliance(targetFid) {
    const player = this.state.playerFaction;
    if (!targetFid || !FACTIONS[targetFid] || targetFid === player) {
      return { ok: false, msg: '대상 세력이 없습니다.' };
    }
    if (!this.factionCities(targetFid).length) {
      return { ok: false, msg: '이미 멸망한 세력입니다.' };
    }
    if (this.areAllied(player, targetFid)) {
      return { ok: false, msg: '이미 동맹입니다.' };
    }
    if (this.alliesOf(player).length >= ALLIANCE.maxAllies) {
      return { ok: false, msg: `동맹은 최대 ${ALLIANCE.maxAllies}개국까지입니다.` };
    }
    if (this.alliesOf(targetFid).length >= ALLIANCE.maxAllies) {
      return { ok: false, msg: '상대는 이미 동맹이 가득합니다.' };
    }
    const wait = this.cooldownLeft(player, targetFid);
    if (wait > 0) {
      return { ok: false, msg: `맹약이 식지 않았습니다. (${wait}개월 후 재제의)` };
    }
    return { ok: true };
  }

  proposeAlliance(targetFid) {
    const gate = this.canProposeAlliance(targetFid);
    if (!gate.ok) return gate;
    const pay = this.payFromCity(ALLIANCE.proposeCost);
    if (!pay.ok) return pay;

    const chance = this.calcAllianceChance(targetFid);
    const fname = this.factionInfo(targetFid)?.name || targetFid;
    if (Math.random() * 100 > chance) {
      this.setAllianceCooldown(this.state.playerFaction, targetFid, ALLIANCE.failCooldownMonths);
      this.shiftFactionFavor(targetFid, -4);
      const msg = `${fname}이(가) 동맹을 거절하였다. (성공률 ${chance}% · 금 -${ALLIANCE.proposeCost})`;
      this.addLog(msg);
      return { ok: false, msg, chance };
    }

    this.formAlliance(this.state.playerFaction, targetFid);
    this.shiftFactionFavor(targetFid, ALLIANCE.formFavorBonus);
    const msg = `${fname}과(와) 동맹을 맺었다. (성공률 ${chance}% · 금 -${ALLIANCE.proposeCost})`;
    this.addLog(msg);
    return { ok: true, msg, chance };
  }

  breakAlliance(targetFid) {
    const player = this.state.playerFaction;
    if (!this.areAllied(player, targetFid)) {
      return { ok: false, msg: '동맹이 아닙니다.' };
    }
    this.ensureDiplomacy();
    this.state.alliances = this.state.alliances.filter(
      (x) => this.allianceKey(x.a, x.b) !== this.allianceKey(player, targetFid)
    );
    this.setAllianceCooldown(player, targetFid, ALLIANCE.cooldownMonths);
    this.shiftFactionFavor(targetFid, -ALLIANCE.breakFavorPenalty);
    const fname = this.factionInfo(targetFid)?.name || targetFid;
    const msg = `${fname}과의 동맹을 파기하였다. 상대의 마음이 식었다.`;
    this.addLog(msg);
    return { ok: true, msg };
  }

  pendingAllianceOffers() {
    this.ensureDiplomacy();
    const player = this.state.playerFaction;
    return (this.state.allianceOffers || []).filter(
      (o) => o.to === player && this.factionCities(o.from).length > 0
    );
  }

  acceptAllianceOffer(fromFid) {
    this.ensureDiplomacy();
    const player = this.state.playerFaction;
    const offer = (this.state.allianceOffers || []).find((o) => o.from === fromFid && o.to === player);
    if (!offer) return { ok: false, msg: '제의가 없습니다.' };
    if (this.areAllied(player, fromFid)) {
      this.state.allianceOffers = this.state.allianceOffers.filter((o) => o !== offer);
      return { ok: false, msg: '이미 동맹입니다.' };
    }
    if (this.alliesOf(player).length >= ALLIANCE.maxAllies) {
      return { ok: false, msg: `동맹은 최대 ${ALLIANCE.maxAllies}개국까지입니다.` };
    }
    if (this.alliesOf(fromFid).length >= ALLIANCE.maxAllies) {
      this.state.allianceOffers = this.state.allianceOffers.filter((o) => o !== offer);
      return { ok: false, msg: '상대는 이미 다른 맹약을 맺었습니다.' };
    }
    this.formAlliance(player, fromFid);
    this.shiftFactionFavor(fromFid, ALLIANCE.formFavorBonus);
    const fname = this.factionInfo(fromFid)?.name || fromFid;
    const msg = `${fname}의 동맹 제의를 받아들였다.`;
    this.addLog(msg);
    return { ok: true, msg };
  }

  rejectAllianceOffer(fromFid) {
    this.ensureDiplomacy();
    const player = this.state.playerFaction;
    const before = this.state.allianceOffers.length;
    this.state.allianceOffers = this.state.allianceOffers.filter(
      (o) => !(o.from === fromFid && o.to === player)
    );
    if (this.state.allianceOffers.length === before) {
      return { ok: false, msg: '제의가 없습니다.' };
    }
    this.setAllianceCooldown(player, fromFid, ALLIANCE.failCooldownMonths);
    this.shiftFactionFavor(fromFid, -6);
    const fname = this.factionInfo(fromFid)?.name || fromFid;
    const msg = `${fname}의 동맹 제의를 거절하였다.`;
    this.addLog(msg);
    return { ok: true, msg };
  }

  processAlliances() {
    this.ensureDiplomacy();
    const msgs = [];
    this.state.allianceOffers = this.state.allianceOffers
      .map((o) => ({ ...o, turnsLeft: (o.turnsLeft || 1) - 1 }))
      .filter((o) => {
        if (!this.factionCities(o.from).length || !this.factionCities(o.to).length) return false;
        if ((o.turnsLeft || 0) <= 0) {
          if (o.to === this.state.playerFaction) {
            const name = this.factionInfo(o.from)?.name || o.from;
            const msg = `${name}의 동맹 제의가 기한이 지나 소멸하였다.`;
            this.addLog(msg);
            msgs.push(msg);
          }
          return false;
        }
        return true;
      });
    this.state.alliances = this.state.alliances.filter(
      (x) => this.factionCities(x.a).length > 0 && this.factionCities(x.b).length > 0
    );
    return msgs;
  }

  maybeAiOfferAlliance(fid) {
    const player = this.state.playerFaction;
    if (fid === player) return null;
    if (!this.factionCities(fid).length || !this.playerCities().length) return null;
    if (this.areAllied(fid, player)) return null;
    if (this.alliesOf(fid).length >= ALLIANCE.maxAllies) return null;
    if (this.alliesOf(player).length >= ALLIANCE.maxAllies) return null;
    if (this.allianceOnCooldown(fid, player)) return null;
    if ((this.state.allianceOffers || []).some((o) => o.from === fid && o.to === player)) return null;

    const myN = this.factionCities(fid).length;
    const pN = this.playerCities().length;
    const neighbor = this.factionsNeighbor(fid, player);
    let p = neighbor ? 0.1 : 0.03;
    if (neighbor && myN <= pN) p = 0.16;
    if (pN >= 10 && neighbor) p = 0.2;
    if (myN >= pN * 2) p *= 0.35;
    p *= this.difficulty().aiAllianceOffer || 1;
    if (Math.random() > p) return null;

    this.ensureDiplomacy();
    this.state.allianceOffers.push({
      from: fid,
      to: player,
      turnsLeft: ALLIANCE.offerExpireMonths,
    });
    const msg = `${this.factionInfo(fid)?.name || fid}이(가) 동맹을 제의해 왔다.`;
    this.addLog(msg);
    return msg;
  }

  maybeAiAiAlliance(fid) {
    const player = this.state.playerFaction;
    if (fid === player) return null;
    if (this.alliesOf(fid).length >= ALLIANCE.maxAllies) return null;
    const pN = this.playerCities().length;
    const candidates = this.livingFactions().filter(
      (other) =>
        other !== fid &&
        other !== player &&
        !this.areAllied(fid, other) &&
        this.alliesOf(other).length < ALLIANCE.maxAllies &&
        !this.allianceOnCooldown(fid, other) &&
        this.factionsNeighbor(fid, other)
    );
    if (!candidates.length) return null;
    const p = (pN >= 8 ? 0.12 : 0.045) * (this.difficulty().aiAiAlliance || 1);
    if (Math.random() > p) return null;
    const other = candidates[Math.floor(Math.random() * candidates.length)];
    this.formAlliance(fid, other);
    const msg = `${this.factionInfo(fid)?.name || fid}과(와) ${this.factionInfo(other)?.name || other}이(가) 동맹을 맺었다.`;
    this.addLog(msg);
    return msg;
  }

  isFemale(general) {
    return general?.gender === 'f';
  }

  genderLabel(general) {
    return this.isFemale(general) ? '여' : '남';
  }

  oathGroup(generalId) {
    const g = this.getGeneral(generalId);
    if (!g) return [];
    return [...new Set([g.id, ...(g.oathIds || [])])];
  }

  relationLabel(general) {
    if (!general) return { oath: '', spouse: '', parents: '', children: '' };
    const named = (g) => (this.isListed(g) ? g.name : null);
    const oathNames = (general.oathIds || [])
      .map((id) => named(this.getGeneral(id)))
      .filter(Boolean);
    const spouse = general.spouseId ? this.getGeneral(general.spouseId) : null;
    const father = general.fatherId ? this.getGeneral(general.fatherId) : null;
    const mother = general.motherId ? this.getGeneral(general.motherId) : null;
    const parentBits = [father && named(father) && `부 ${father.name}`, mother && named(mother) && `모 ${mother.name}`].filter(
      Boolean
    );
    const childNames = (general.childIds || [])
      .map((id) => named(this.getGeneral(id)))
      .filter(Boolean);
    return {
      oath: oathNames.length ? oathNames.join('·') : '',
      spouse: named(spouse) || '',
      parents: parentBits.join(' · '),
      children: childNames.length ? childNames.join('·') : '',
    };
  }

  marriagePairKey(aId, bId) {
    return [aId, bId].sort().join('|');
  }

  coupleChildren(a, b) {
    return [...new Set([...(a.childIds || []), ...(b.childIds || [])])];
  }

  registerChild(father, mother, childId) {
    if (!father.childIds) father.childIds = [];
    if (!mother.childIds) mother.childIds = [];
    if (!father.childIds.includes(childId)) father.childIds.push(childId);
    if (!mother.childIds.includes(childId)) mother.childIds.push(childId);
  }

  inheritStat(a, b) {
    const avg = (a + b) / 2;
    const jitter = Math.floor(Math.random() * 21) - 10;
    return Math.max(
      RELATION.childStatMin,
      Math.min(RELATION.childStatMax, Math.round(avg + jitter))
    );
  }

  spawnOffspring({
    id,
    name,
    gender,
    lea,
    war,
    int,
    pol,
    cha,
    father,
    mother,
    historical = false,
  }) {
    const faction = father.faction;
    const cityId = father.city || mother.city || this.playerCities()[0];
    const city = this.state.cities[cityId];
    if (!city) return null;

    const child = {
      id,
      name,
      faction,
      lea,
      war,
      int,
      pol,
      cha,
      city: cityId,
      hp: 100,
      loyalty: 88,
      favor: Math.min(
        100,
        Math.floor(((father.favor || 50) + (mother.favor || 50)) / 2) + 10
      ),
      alive: true,
      dormant: false,
      birthYear: this.state.year,
      deathYear: null,
      activeFrom: this.state.year + AGE_RULES.marchMinAge,
      custom: !historical,
      offspring: true,
      historicalBirth: !!historical,
      skillIds: [],
      weaponId: null,
      gender: gender === 'f' ? 'f' : 'm',
      oathIds: [],
      spouseId: null,
      fatherId: father.id,
      motherId: mother.id,
      childIds: [],
      marriedMonths: 0,
      monthsSinceBirth: 99,
    };

    this.state.generals.push(child);
    if (!city.generalIds.includes(id)) city.generalIds.push(id);
    this.registerChild(father, mother, id);
    father.monthsSinceBirth = 0;
    mother.monthsSinceBirth = 0;
    return child;
  }

  nextHistoricalBirth(father, mother) {
    const key = this.marriagePairKey(father.id, mother.id);
    const list = HISTORICAL_BIRTHS[key];
    if (!list) return { mode: 'random' };
    const born = new Set(this.coupleChildren(father, mother));
    const next = list.find((t) => !born.has(t.id) && !this.getGeneral(t.id));
    if (next) return { mode: 'historical', template: next };
    return { mode: 'done' };
  }

  makeRandomChildName(father, gender, usedNames) {
    const surname = (father.name || '한').charAt(0);
    const pool = CHILD_NAME_PARTS[gender === 'f' ? 'f' : 'm'];
    for (let i = 0; i < 24; i += 1) {
      const given = pool[Math.floor(Math.random() * pool.length)];
      const name = `${surname}${given}`;
      if (!usedNames.has(name) && !this.state.generals.some((g) => g.name === name)) return name;
    }
    return `${surname}${pool[0]}${Math.floor(Math.random() * 90 + 10)}`;
  }

  birthChild(a, b) {
    const father = this.isFemale(a) ? b : a;
    const mother = this.isFemale(a) ? a : b;
    if (this.coupleChildren(father, mother).length >= RELATION.maxChildren) return null;

    const plan = this.nextHistoricalBirth(father, mother);
    if (plan.mode === 'done') return null;

    if (plan.mode === 'historical') {
      const t = plan.template;
      return this.spawnOffspring({
        id: t.id,
        name: t.name,
        gender: t.gender,
        lea: t.lea,
        war: t.war,
        int: t.int,
        pol: t.pol,
        cha: t.cha,
        father,
        mother,
        historical: true,
      });
    }

    const gender = Math.random() < 0.48 ? 'f' : 'm';
    const used = new Set(this.state.generals.map((g) => g.name));
    const name = this.makeRandomChildName(father, gender, used);
    const id = `child_${Date.now().toString(36)}_${Math.floor(Math.random() * 1000)}`;
    return this.spawnOffspring({
      id,
      name,
      gender,
      lea: this.inheritStat(father.lea, mother.lea),
      war: this.inheritStat(father.war, mother.war),
      int: this.inheritStat(father.int, mother.int),
      pol: this.inheritStat(father.pol, mother.pol),
      cha: this.inheritStat(father.cha, mother.cha),
      father,
      mother,
      historical: false,
    });
  }

  processBirths() {
    const msgs = [];
    const seen = new Set();
    for (const g of this.state.generals) {
      if (!g.alive || !g.spouseId) continue;
      const key = this.marriagePairKey(g.id, g.spouseId);
      if (seen.has(key)) continue;
      seen.add(key);

      const spouse = this.getGeneral(g.spouseId);
      if (!spouse?.alive) continue;
      if (g.faction !== spouse.faction) continue;
      if (g.faction === 'free' || g.faction === 'neutral') continue;

      const months = Math.min(g.marriedMonths || 0, spouse.marriedMonths || 0) + 1;
      g.marriedMonths = months;
      spouse.marriedMonths = months;

      g.monthsSinceBirth = (g.monthsSinceBirth ?? 99) + 1;
      spouse.monthsSinceBirth = g.monthsSinceBirth;

      if (months < RELATION.birthMonthsMin) continue;
      if ((g.monthsSinceBirth ?? 99) < RELATION.birthCooldown) continue;
      if (this.coupleChildren(g, spouse).length >= RELATION.maxChildren) continue;
      if (Math.random() > RELATION.birthChance) continue;

      const child = this.birthChild(g, spouse);
      if (!child) continue;
      const kind = child.historicalBirth ? '적자' : '자손';
      const msg = `${g.name}·${spouse.name}의 ${kind} ${child.name}이(가) 태어났다! (통${child.lea} 무${child.war} 지${child.int})`;
      this.addLog(msg);
      msgs.push(msg);
    }
    return msgs;
  }

  /** 같은 팀 인연 전투 보정 */
  teamBondMult(team) {
    const officers = this.teamOfficerIds(team)
      .map((id) => this.getGeneral(id))
      .filter((g) => g && g.alive);
    if (officers.length < 2) return { mult: 1, notes: [] };
    const notes = [];
    let mult = 1;
    const ids = new Set(officers.map((g) => g.id));

    let oathHits = 0;
    const seenPair = new Set();
    officers.forEach((g) => {
      (g.oathIds || []).forEach((oid) => {
        if (!ids.has(oid)) return;
        const key = [g.id, oid].sort().join('|');
        if (seenPair.has(key)) return;
        seenPair.add(key);
        oathHits += 1;
      });
    });
    if (oathHits > 0) {
      mult *= RELATION.oathPowerMult;
      notes.push('의형제 합전');
    }

    let hasTrio = false;
    officers.forEach((g) => {
      const onTeam = this.oathGroup(g.id).filter((id) => ids.has(id));
      if (onTeam.length >= 3) hasTrio = true;
    });
    if (hasTrio) {
      mult *= RELATION.oathTrioBonus;
      notes.push('도원결의');
    }

    let marriageHits = 0;
    officers.forEach((g) => {
      if (g.spouseId && ids.has(g.spouseId)) marriageHits += 1;
    });
    if (marriageHits >= 2) {
      mult *= RELATION.marriagePowerMult;
      notes.push('부부 합전');
    }

    return { mult, notes };
  }

  clampAffinity(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  adjustLoyalty(general, delta) {
    if (!general) return 0;
    general.loyalty = this.clampAffinity((general.loyalty || 70) + delta);
    return general.loyalty;
  }

  adjustFavor(general, delta) {
    if (!general) return 0;
    general.favor = this.clampAffinity((general.favor ?? 30) + delta);
    return general.favor;
  }

  /** 선물 가능 아이템 (보유분) */
  giftableInventory() {
    return this.inventoryList().filter((it) => it.giftable && it.gift);
  }

  giftEffectOf(itemId) {
    if (!itemId) {
      return { loyalty: AFFINITY.giftLoyalty, favor: AFFINITY.giftFavor, label: '금' };
    }
    const item = ITEMS[itemId];
    if (!item?.giftable || !item.gift) return null;
    return {
      loyalty: item.gift.loyalty || 0,
      favor: item.gift.favor || 0,
      label: item.name,
    };
  }

  /**
   * 선물: 금 또는 아이템. 아이템마다 충성·관심 수치가 다름.
   * @param {string} generalId
   * @param {string|{cityId?:string,itemId?:string|null}|null} cityOrOpts
   */
  giftGeneral(generalId, cityOrOpts = null) {
    const g = this.getGeneral(generalId);
    if (!g || !g.alive) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (!this.isListed(g)) return { ok: false, msg: '미성년·미등장 장수에게는 선물할 수 없습니다.' };

    let cityId = null;
    let itemId = null;
    if (typeof cityOrOpts === 'string') cityId = cityOrOpts;
    else if (cityOrOpts && typeof cityOrOpts === 'object') {
      cityId = cityOrOpts.cityId ?? null;
      itemId = cityOrOpts.itemId ?? null;
    }

    const effect = this.giftEffectOf(itemId);
    if (!effect) return { ok: false, msg: '선물할 수 없는 아이템입니다.' };

    if (itemId) {
      if ((this.state.inventory?.[itemId] || 0) < 1) {
        return { ok: false, msg: `${effect.label}을(를) 보유하고 있지 않습니다.` };
      }
    } else {
      const payCity =
        cityId && this.state.cities[cityId]?.owner === this.state.playerFaction
          ? cityId
          : g.city && this.state.cities[g.city]?.owner === this.state.playerFaction
            ? g.city
            : this.richestPlayerCity();
      if (!payCity) return { ok: false, msg: '아군 성이 없습니다.' };
      const c = this.state.cities[payCity];
      if (c.gold < AFFINITY.giftCost) {
        return { ok: false, msg: `${CITIES[payCity].name}에 금 ${AFFINITY.giftCost}이 필요합니다.` };
      }
      c.gold -= AFFINITY.giftCost;
      cityId = payCity;
    }

    const loyaltyBase = effect.loyalty;
    const favorBase = effect.favor;
    this.adjustFavor(g, favorBase);
    let loyaltyApplied = 0;
    if (g.faction === this.state.playerFaction) {
      loyaltyApplied = loyaltyBase;
      this.adjustLoyalty(g, loyaltyApplied);
    } else if (g.faction === 'free' || !FACTIONS[g.faction]) {
      loyaltyApplied = Math.floor(loyaltyBase / 2);
      this.adjustLoyalty(g, loyaltyApplied);
    } else {
      // 적장: 관심↑ · 적의 충성 소폭↓ (회유)
      loyaltyApplied = -Math.max(1, Math.floor(loyaltyBase / 3));
      this.adjustLoyalty(g, loyaltyApplied);
    }

    if (itemId) this.removeItem(itemId, 1);

    const costNote = itemId ? `${effect.label} -1` : `금 -${AFFINITY.giftCost}`;
    const msg = `${g.name}에게 ${effect.label}을(를) 선물했다. (관심 ${g.favor} · 충성 ${g.loyalty} · 충${loyaltyApplied >= 0 ? '+' : ''}${loyaltyApplied} · ${costNote})`;
    this.addLog(msg);
    return { ok: true, msg, general: g, effect };
  }

  processAffinity() {
    const msgs = [];
    const fid = this.state.playerFaction;
    const ruler = this.getRulerGeneral();

    this.state.generals.forEach((g) => {
      if (!g.alive) return;

      if (g.faction === fid) {
        const city = this.state.cities[g.city];
        if (city && city.food < city.troops * 0.05) {
          this.adjustLoyalty(g, -AFFINITY.famineLoyalty);
        }
        // 관심은 서서히 식음 (군주 제외)
        if (!ruler || g.id !== ruler.id) {
          this.adjustFavor(g, -AFFINITY.monthlyFavorDecay);
        }
        if (g.spouseId) {
          const sp = this.getGeneral(g.spouseId);
          if (sp?.alive && sp.faction === fid) {
            this.adjustFavor(g, AFFINITY.bondFavorBonus);
            this.adjustLoyalty(g, AFFINITY.bondLoyaltyBonus);
          }
        }
        if (ruler && (g.oathIds || []).includes(ruler.id)) {
          this.adjustLoyalty(g, AFFINITY.bondLoyaltyBonus);
          this.adjustFavor(g, 1);
        }
      } else if (g.faction === 'free') {
        if (g.captive) {
          const floor = AFFINITY.captiveLoyaltyMin;
          if ((g.loyalty || 50) > floor) {
            g.loyalty = Math.max(floor, (g.loyalty || 50) - AFFINITY.captiveLoyaltyDecay);
          }
        }
        // 방치된 재야·포로 관심 소폭 하락
        if ((g.favor || 0) > 10) this.adjustFavor(g, -1);
      }
    });

    // 저충성 이탈
    this.factionGenerals(fid).forEach((g) => {
      if (ruler && g.id === ruler.id) return;
      if ((g.loyalty || 100) > AFFINITY.desertLoyalty) return;
      if (Math.random() > AFFINITY.desertChance) return;
      const city = this.state.cities[g.city];
      if (city) city.generalIds = city.generalIds.filter((id) => id !== g.id);
      this.setGeneralFree(g);
      g.captive = false;
      g.loyalty = 40;
      this.adjustFavor(g, -15);
      if (city && !city.generalIds.includes(g.id)) city.generalIds.push(g.id);
      const msg = `${g.name}이(가) 충성이 낮아 재야로 떠났다! (충${g.loyalty})`;
      this.addLog(msg);
      msgs.push(msg);
    });

    return msgs;
  }

  formBrotherhood(aId, bId) {
    const a = this.getGeneral(aId);
    const b = this.getGeneral(bId);
    if (!a || !b || !a.alive || !b.alive) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (aId === bId) return { ok: false, msg: '같은 장수끼리 결의할 수 없습니다.' };
    if (a.faction !== this.state.playerFaction || b.faction !== this.state.playerFaction) {
      return { ok: false, msg: '아군 장수만 가능합니다.' };
    }
    if ((a.oathIds || []).includes(bId)) {
      return { ok: false, msg: '이미 의형제입니다.' };
    }

    const groupA = this.oathGroup(aId);
    const groupB = this.oathGroup(bId);
    const merged = [...new Set([...groupA, ...groupB])];
    if (merged.length > RELATION.maxOathSize) {
      return {
        ok: false,
        msg: `의형제는 최대 ${RELATION.maxOathSize}명까지입니다.`,
      };
    }

    const pay = this.payFromCity(RELATION.brotherhoodCost);
    if (!pay.ok) return pay;

    merged.forEach((id) => {
      const g = this.getGeneral(id);
      if (!g) return;
      g.oathIds = merged.filter((x) => x !== id);
      this.adjustLoyalty(g, RELATION.brotherhoodLoyalty);
      this.adjustFavor(g, 10);
    });

    const names = merged.map((id) => this.getGeneral(id)?.name).filter(Boolean).join('·');
    const msg = `${names}이(가) 의형제를 맺었다! (금 -${RELATION.brotherhoodCost}, ${CITIES[pay.cityId].name})`;
    this.addLog(msg);
    return { ok: true, msg, members: merged };
  }

  formMarriage(aId, bId) {
    const a = this.getGeneral(aId);
    const b = this.getGeneral(bId);
    if (!a || !b || !a.alive || !b.alive) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (aId === bId) return { ok: false, msg: '같은 장수끼리 혼인할 수 없습니다.' };
    if (a.faction !== this.state.playerFaction || b.faction !== this.state.playerFaction) {
      return { ok: false, msg: '아군 장수만 가능합니다.' };
    }
    if (a.spouseId || b.spouseId) {
      return { ok: false, msg: '이미 배우자가 있는 장수가 있습니다.' };
    }
    if (this.isFemale(a) === this.isFemale(b)) {
      return { ok: false, msg: '혼인은 남녀 간에만 가능합니다.' };
    }
    if ((a.favor || 0) < AFFINITY.marryFavorMin || (b.favor || 0) < AFFINITY.marryFavorMin) {
      return {
        ok: false,
        msg: `관심이 부족합니다. (양쪽 ${AFFINITY.marryFavorMin} 이상 필요 · 현재 ${a.name} ${a.favor ?? 0} / ${b.name} ${b.favor ?? 0})`,
      };
    }

    const pay = this.payFromCity(RELATION.marriageCost);
    if (!pay.ok) return pay;

    a.spouseId = bId;
    b.spouseId = aId;
    a.marriedMonths = 0;
    b.marriedMonths = 0;
    a.monthsSinceBirth = 99;
    b.monthsSinceBirth = 99;
    this.adjustLoyalty(a, RELATION.marriageLoyalty);
    this.adjustLoyalty(b, RELATION.marriageLoyalty);
    this.adjustFavor(a, 12);
    this.adjustFavor(b, 12);

    const msg = `${a.name}과(와) ${b.name}이(가) 혼인하였다! (금 -${RELATION.marriageCost}, ${CITIES[pay.cityId].name})`;
    this.addLog(msg);
    return { ok: true, msg };
  }

  /** —— 아이템 —— */
  inventoryList() {
    const inv = this.state.inventory || {};
    return Object.entries(inv)
      .filter(([, n]) => n > 0)
      .map(([id, count]) => ({ ...ITEMS[id], count }))
      .filter((x) => x.id);
  }

  addItem(itemId, qty = 1) {
    if (!ITEMS[itemId]) return;
    if (!this.state.inventory) this.state.inventory = {};
    this.state.inventory[itemId] = (this.state.inventory[itemId] || 0) + qty;
  }

  removeItem(itemId, qty = 1) {
    const n = this.state.inventory?.[itemId] || 0;
    if (n < qty) return false;
    this.state.inventory[itemId] = n - qty;
    if (this.state.inventory[itemId] <= 0) delete this.state.inventory[itemId];
    return true;
  }

  shopCatalog() {
    const list = SHOP_COMMON.map((id) => ITEMS[id]);
    if (this.state.shopRare && ITEMS[this.state.shopRare]) {
      list.push(ITEMS[this.state.shopRare]);
    }
    return list;
  }

  refreshShopRare() {
    const rares = Object.values(ITEMS).filter((i) => i.rare).map((i) => i.id);
    this.state.shopRare = rares[Math.floor(Math.random() * rares.length)] || null;
  }

  buyItem(cityId, itemId) {
    const item = ITEMS[itemId];
    if (!item) return { ok: false, msg: '없는 물품입니다.' };
    const c = this.state.cities[cityId];
    if (!c || c.owner !== this.state.playerFaction) {
      return { ok: false, msg: '아군 성에서만 구매할 수 있습니다.' };
    }
    const inShop = this.shopCatalog().some((i) => i.id === itemId);
    if (!inShop) return { ok: false, msg: '이번 달 시장에 없습니다.' };
    if (c.gold < item.price) return { ok: false, msg: `금 ${item.price}이 필요합니다.` };
    c.gold -= item.price;
    this.addItem(itemId, 1);
    this.addLog(`${CITIES[cityId].name} 시장에서 ${item.name}을(를) 구입. (-${item.price})`);
    return { ok: true, item };
  }

  useItem(itemId, { cityId = null, generalId = null } = {}) {
    const item = ITEMS[itemId];
    if (!item) return { ok: false, msg: '없는 아이템입니다.' };
    if ((this.state.inventory?.[itemId] || 0) < 1) {
      return { ok: false, msg: '보유 수량이 없습니다.' };
    }
    if (item.needsGeneral && !generalId) {
      return { ok: false, msg: '대상 장수를 선택하세요.' };
    }

    const effect = item.effect;
    const cityTypes = ['gold', 'food', 'troops', 'farm', 'commerce', 'defense'];
    if (cityTypes.includes(effect.type)) {
      if (!cityId || this.state.cities[cityId]?.owner !== this.state.playerFaction) {
        return { ok: false, msg: '아군 성을 선택하세요.' };
      }
    }

    let msg = '';
    const c = cityId ? this.state.cities[cityId] : null;
    const g = generalId ? this.getGeneral(generalId) : null;

    if (item.needsGeneral) {
      if (!g || !g.alive || g.faction !== this.state.playerFaction) {
        return { ok: false, msg: '아군 장수만 가능합니다.' };
      }
    }

    switch (effect.type) {
      case 'gold':
        c.gold += effect.amount;
        msg = `${CITIES[cityId].name}에 금 ${effect.amount} 보급.`;
        break;
      case 'food':
        c.food += effect.amount;
        msg = `${CITIES[cityId].name}에 병량 ${effect.amount} 보급.`;
        break;
      case 'troops':
        c.troops += effect.amount;
        msg = `${CITIES[cityId].name} 병력 +${effect.amount}.`;
        break;
      case 'farm':
        c.farm = Math.min(100, c.farm + effect.amount);
        msg = `${CITIES[cityId].name} 농업 ${c.farm}.`;
        break;
      case 'commerce':
        c.commerce = Math.min(100, c.commerce + effect.amount);
        msg = `${CITIES[cityId].name} 상업 ${c.commerce}.`;
        break;
      case 'defense':
        c.defense = Math.min(100, c.defense + effect.amount);
        msg = `${CITIES[cityId].name} 방비 ${c.defense}.`;
        break;
      case 'loyalty':
        this.adjustLoyalty(g, effect.amount);
        if (effect.favor) this.adjustFavor(g, effect.favor);
        msg = `${g.name} 충성 ${g.loyalty}${effect.favor ? ` · 관심 ${g.favor}` : ''}.`;
        break;
      case 'favor':
        this.adjustFavor(g, effect.amount);
        if (effect.loyalty) this.adjustLoyalty(g, effect.loyalty);
        msg = `${g.name} 관심 ${g.favor}${effect.loyalty ? ` · 충성 ${g.loyalty}` : ''}.`;
        break;
      case 'loyalty_all':
        this.factionGenerals(this.state.playerFaction).forEach((x) => {
          this.adjustLoyalty(x, effect.amount);
          if (effect.favor) this.adjustFavor(x, effect.favor);
        });
        msg = `아군 장수 충성 +${effect.amount}.`;
        break;
      case 'stat': {
        const prev = g[effect.stat];
        g[effect.stat] = Math.min(100, prev + effect.amount);
        const labels = { lea: '통솔', war: '무력', int: '지력', pol: '정치', cha: '매력' };
        msg = `${g.name} ${labels[effect.stat]} ${prev}→${g[effect.stat]}.`;
        break;
      }
      case 'stats':
        Object.entries(effect.stats).forEach(([stat, amt]) => {
          g[stat] = Math.min(100, g[stat] + amt);
        });
        msg = `${g.name}의 능력이 향상되었다.`;
        break;
      case 'battle_buff':
        this.state.battleBuff = { mult: effect.mult, name: item.name };
        msg = `다음 공격에 ${item.name} 효과 적용 (전력 ×${effect.mult}).`;
        break;
      case 'troop_cap_buff':
        this.state.troopCapBuff = { amount: effect.amount, name: item.name };
        msg = `다음 전투 팀당 병력 상한 +${effect.amount.toLocaleString()} (${item.name}).`;
        break;
      case 'equip_weapon': {
        const eq = this.equipWeapon(generalId, itemId, { consumeInventory: false, log: false });
        if (!eq.ok) return eq;
        msg = eq.msg;
        break;
      }
      default:
        return { ok: false, msg: '사용할 수 없는 효과입니다.' };
    }

    this.removeItem(itemId, 1);
    this.addLog(`${item.name} 사용: ${msg}`);
    return { ok: true, msg, item };
  }

  equipWeapon(generalId, itemId, { consumeInventory = true, log = true } = {}) {
    const item = ITEMS[itemId];
    const g = this.getGeneral(generalId);
    if (!item || item.slot !== 'weapon') return { ok: false, msg: '무기가 아닙니다.' };
    if (!g || !g.alive || g.faction !== this.state.playerFaction) {
      return { ok: false, msg: '아군 장수만 가능합니다.' };
    }
    if (item.exclusiveTo?.length && !item.exclusiveTo.includes(g.id)) {
      return { ok: false, msg: `${item.name}은(는) 전용 무기입니다.` };
    }
    if (consumeInventory && (this.state.inventory?.[itemId] || 0) < 1) {
      return { ok: false, msg: '보유 수량이 없습니다.' };
    }
    if (g.weaponId) {
      this.addItem(g.weaponId, 1);
    }
    if (consumeInventory) this.removeItem(itemId, 1);
    g.weaponId = itemId;
    const msg = `${g.name}에게 ${item.name}을(를) 장착.`;
    if (log) this.addLog(msg);
    return { ok: true, msg, item };
  }

  unequipWeapon(generalId) {
    const g = this.getGeneral(generalId);
    if (!g || !g.weaponId) return { ok: false, msg: '장착 무기가 없습니다.' };
    if (g.faction !== this.state.playerFaction) return { ok: false, msg: '아군만 가능합니다.' };
    const wid = g.weaponId;
    this.addItem(wid, 1);
    g.weaponId = null;
    const msg = `${g.name}의 ${ITEMS[wid]?.name || '무기'}을(를) 해제.`;
    this.addLog(msg);
    return { ok: true, msg };
  }

  weaponBonus(general) {
    if (!general?.weaponId) return { war: 0, lea: 0, int: 0, skillBonus: 0, name: null };
    const item = ITEMS[general.weaponId];
    if (!item?.effect || item.effect.type !== 'equip_weapon') {
      return { war: 0, lea: 0, int: 0, skillBonus: 0, name: null };
    }
    const e = item.effect;
    return {
      war: e.war || 0,
      lea: e.lea || 0,
      int: e.int || 0,
      skillBonus: e.skillBonus || 0,
      name: item.name,
    };
  }

  generalCombatStats(general) {
    if (!general) return { lea: 30, war: 30, int: 30, skillBonus: 0 };
    const w = this.weaponBonus(general);
    return {
      lea: general.lea + w.lea,
      war: general.war + w.war,
      int: general.int + w.int,
      skillBonus: w.skillBonus,
      weaponName: w.name,
    };
  }

  teamOfficerIds(team) {
    const ids = [team.commanderId, ...this.normalizeViceIds(team.commanderId, team.viceIds || team.viceId)];
    (team.generalIds || []).forEach((id) => {
      if (!ids.includes(id)) ids.push(id);
    });
    return ids.filter(Boolean);
  }

  /** 팀 스킬 발동 시도 */
  tryTeamSkills(team, trigger, { aspect = null } = {}) {
    const lines = [];
    const events = [];
    let dmgMult = 1;
    const officers = this.teamOfficerIds(team)
      .map((id) => this.getGeneral(id))
      .filter((g) => g && g.alive);

    for (const g of officers) {
      const stats = this.generalCombatStats(g);
      for (const sid of g.skillIds || []) {
        const skill = SKILLS[sid];
        if (!skill || skill.trigger !== trigger) continue;
        if (skill.aspects && aspect && !skill.aspects.includes(aspect)) continue;
        const statVal = stats[skill.stat] || 50;
        let chance = skill.chance + (statVal - 70) * 0.004 + (stats.skillBonus || 0);
        chance = Math.max(0.08, Math.min(0.72, chance));
        if (Math.random() > chance) continue;
        dmgMult = Math.max(dmgMult, skill.dmgMult);
        const ev = {
          skillId: sid,
          skillName: skill.name,
          icon: skill.icon,
          generalId: g.id,
          generalName: g.name,
          trigger,
        };
        events.push(ev);
        lines.push(
          `【${skill.name}】${g.name}${stats.weaponName ? `(${stats.weaponName})` : ''} — ${skill.name} 발동!`
        );
      }
    }
    return { dmgMult, lines, events };
  }

  grantLoot(cityId) {
    if (Math.random() > 0.72) return null;
    const pool = LOOT_POOL.filter((id) => {
      const it = ITEMS[id];
      if (it.rare) return Math.random() < 0.22;
      return true;
    });
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return null;
    this.addItem(pick, 1);
    const item = ITEMS[pick];
    this.addLog(`${CITIES[cityId].name}에서 ${item.name}을(를) 노획!`);
    return item;
  }

  /** 군주(이름) 찾기 — 세력 소속·재야·포로 포함 */
  findFactionRulerGeneral(factionId) {
    if (!factionId || !FACTIONS[factionId]) return null;
    const rulerName = this.factionInfo(factionId)?.ruler;
    if (!rulerName) return null;
    const pool = this.state.generals.filter((g) => g.alive && g.name === rulerName);
    return (
      pool.find((g) => g.faction === factionId) ||
      pool.find((g) => g.formerFaction === factionId || g.originFaction === factionId) ||
      pool[0] ||
      null
    );
  }

  /** 군주가 가진 장착 아이템을 플레이어 인벤으로 흡수 */
  seizeRulerItems(factionId) {
    const ruler = this.findFactionRulerGeneral(factionId);
    if (!ruler || ruler.faction === this.state.playerFaction) return [];
    const seized = [];
    if (ruler.weaponId && ITEMS[ruler.weaponId]) {
      const id = ruler.weaponId;
      this.addItem(id, 1);
      seized.push(ITEMS[id]);
      ruler.weaponId = null;
    }
    return seized;
  }

  /**
   * 세력 성이 모두 사라지면 멸망 처리.
   * 플레이어가 멸망시킨 경우 군주 아이템 흡수.
   */
  handleFactionCollapse(factionId, { absorbItems = true } = {}) {
    if (!factionId || !FACTIONS[factionId] || factionId === 'neutral' || factionId === 'free') {
      return null;
    }
    if (factionId === this.state.playerFaction) return null;
    if (this.factionCities(factionId).length > 0) return null;

    const fname = this.factionInfo(factionId)?.name || factionId;
    const seized =
      absorbItems && factionId !== this.state.playerFaction ? this.seizeRulerItems(factionId) : [];
    const ruler = this.findFactionRulerGeneral(factionId);
    let relatedN = 0;
    if (absorbItems && ruler) {
      relatedN = this.applyRulerAbsorbFavor(ruler, factionId);
    }

    this.state.generals.forEach((g) => {
      if (g.faction !== factionId) return;
      this.setGeneralFree(g, factionId);
      const city = this.state.cities[g.city];
      if (city && city.owner && city.owner !== 'neutral' && city.owner !== factionId) {
        g.captive = true;
        g.loyalty = Math.min(g.loyalty || AFFINITY.captiveStartLoyalty, AFFINITY.captiveStartLoyalty);
      }
    });

    let msg = `${fname} 세력이 멸망하였다!`;
    if (seized.length) {
      msg += ` 군주의 ${seized.map((i) => i.name).join('·')}을(를) 흡수하였다.`;
    }
    if (relatedN > 0) {
      msg += ` 관련 장수 ${relatedN}명이 ${fname} 군주 편입에 마음을 기울였다.`;
    }
    this.clearFactionDiplomacy(factionId);
    this.addLog(msg);
    return { msg, seized, factionId, relatedN };
  }

  /** 인접 여부 */
  isNeighbor(a, b) {
    return CITIES[a].neighbors.includes(b);
  }

  /** 도로 최단 거리 (홉). 불가 시 Infinity */
  pathDistance(fromId, toId) {
    if (!fromId || !toId || !CITIES[fromId] || !CITIES[toId]) return Infinity;
    if (fromId === toId) return 0;
    const dist = { [fromId]: 0 };
    const q = [fromId];
    for (let i = 0; i < q.length; i += 1) {
      const cur = q[i];
      for (const n of CITIES[cur].neighbors || []) {
        if (dist[n] != null) continue;
        dist[n] = dist[cur] + 1;
        if (n === toId) return dist[n];
        q.push(n);
      }
    }
    return Infinity;
  }

  /** 이동 소요 개월 (거리 = 턴) */
  travelMonths(fromId, toId) {
    const hops = this.pathDistance(fromId, toId);
    if (!Number.isFinite(hops) || hops <= 0) return 0;
    return hops * (TRAVEL.monthsPerHop || 1);
  }

  listMarches() {
    return this.state.marches || [];
  }

  /** 개발: 농업 */
  developFarm(cityId) {
    const gate = this.assertCityCanAct(cityId);
    if (!gate.ok) return gate;
    const c = this.state.cities[cityId];
    const cost = 400 + c.farm * 5;
    if (c.gold < cost) return { ok: false, msg: '금이 부족합니다.' };
    if (c.farm >= 100) return { ok: false, msg: '농업이 이미 최대입니다.' };
    const fx = this.governorEffects(cityId);
    const base = 5 + Math.floor(Math.random() * 4);
    const gain = Math.max(1, Math.round(base * fx.develop));
    c.gold -= cost;
    c.farm = Math.min(100, c.farm + gain);
    this.markCityActed(cityId);
    const govNote = fx.governor ? ` · 성주 ${fx.governor.name}` : '';
    this.addLog(`${CITIES[cityId].name}: 농업을 개발하였다. (+${gain}${govNote} → 농업 ${c.farm})`);
    return { ok: true, gain };
  }

  developCommerce(cityId) {
    const gate = this.assertCityCanAct(cityId);
    if (!gate.ok) return gate;
    const c = this.state.cities[cityId];
    const cost = 400 + c.commerce * 5;
    if (c.gold < cost) return { ok: false, msg: '금이 부족합니다.' };
    if (c.commerce >= 100) return { ok: false, msg: '상업이 이미 최대입니다.' };
    const fx = this.governorEffects(cityId);
    const base = 5 + Math.floor(Math.random() * 4);
    const gain = Math.max(1, Math.round(base * fx.develop));
    c.gold -= cost;
    c.commerce = Math.min(100, c.commerce + gain);
    this.markCityActed(cityId);
    const govNote = fx.governor ? ` · 성주 ${fx.governor.name}` : '';
    this.addLog(`${CITIES[cityId].name}: 상업을 진흥하였다. (+${gain}${govNote} → 상업 ${c.commerce})`);
    return { ok: true, gain };
  }

  fortify(cityId) {
    const gate = this.assertCityCanAct(cityId);
    if (!gate.ok) return gate;
    const c = this.state.cities[cityId];
    const cost = 500 + c.defense * 6;
    if (c.gold < cost) return { ok: false, msg: '금이 부족합니다.' };
    if (c.defense >= 100) return { ok: false, msg: '방비가 이미 최대입니다.' };
    const fx = this.governorEffects(cityId);
    const base = 4 + Math.floor(Math.random() * 4);
    const gain = Math.max(1, Math.round(base * fx.fortify));
    c.gold -= cost;
    c.defense = Math.min(100, c.defense + gain);
    this.markCityActed(cityId);
    const govNote = fx.governor ? ` · 성주 ${fx.governor.name}` : '';
    this.addLog(`${CITIES[cityId].name}: 성벽을 보강하였다. (+${gain}${govNote} → 방비 ${c.defense})`);
    return { ok: true, gain };
  }

  conscript(cityId) {
    const gate = this.assertCityCanAct(cityId);
    if (!gate.ok) return gate;
    const c = this.state.cities[cityId];
    const costGold = 300;
    const costFood = 500;
    if (c.gold < costGold || c.food < costFood) return { ok: false, msg: '금 또는 병량이 부족합니다.' };
    const gens = this.generalsInCity(cityId).filter((g) => g.faction === this.state.playerFaction);
    const gov = this.getGovernor(cityId);
    const lea =
      gov != null
        ? Math.floor(((gov.lea || 40) + (gov.pol || 40)) / 2)
        : gens.length
          ? Math.max(...gens.map((g) => g.lea))
          : 40;
    const fx = this.governorEffects(cityId);
    const base = 800 + Math.floor(lea * 12) + Math.floor(Math.random() * 400);
    const gained = Math.max(100, Math.floor(base * fx.conscript * this.difficulty().playerConscript));
    c.gold -= costGold;
    c.food -= costFood;
    c.troops += gained;
    this.markCityActed(cityId);
    const govNote = gov ? ` · 성주 ${gov.name}` : '';
    this.addLog(`${CITIES[cityId].name}: 병사 ${gained}명을 모집하였다.${govNote}`);
    return { ok: true, gained };
  }

  assertCityCanAct(cityId) {
    const c = this.state.cities[cityId];
    if (!c || c.owner !== this.state.playerFaction) return { ok: false, msg: '아군 성이 아닙니다.' };
    if (c.actedThisMonth) return { ok: false, msg: '이번 달 이 성의 활동을 이미 마쳤습니다.' };
    return { ok: true };
  }

  markCityActed(cityId) {
    const c = this.state.cities[cityId];
    if (c) c.actedThisMonth = true;
  }

  clearCityActions() {
    Object.values(this.state.cities).forEach((c) => {
      c.actedThisMonth = false;
    });
  }

  /** 성주 (유효하지 않으면 자동 해제) */
  getGovernor(cityId) {
    const c = this.state.cities[cityId];
    if (!c?.governorId) return null;
    const g = this.getGeneral(c.governorId);
    if (
      !g ||
      !g.alive ||
      g.dormant ||
      g.city !== cityId ||
      g.faction !== c.owner ||
      g.traveling
    ) {
      c.governorId = null;
      return null;
    }
    return g;
  }

  governorEffects(cityId) {
    const g = this.getGovernor(cityId);
    if (!g) {
      return { develop: 1, harvest: 1, fortify: 1, conscript: 1, governor: null };
    }
    // 수확·복구·내정: 지력+정치 합계
    const civil = (g.int || 40) + (g.pol || 40);
    const civilMult =
      1 + Math.max(0, civil - GOVERNOR.civilBase) * GOVERNOR.civilScale;
    // 모병: 통솔+정치 합계
    const recruit = (g.lea || 40) + (g.pol || 40);
    const recruitMult =
      1 + Math.max(0, recruit - GOVERNOR.recruitBase) * GOVERNOR.recruitScale;
    return {
      develop: civilMult,
      harvest: civilMult,
      fortify: civilMult,
      conscript: recruitMult,
      governor: g,
      civil,
      recruit,
    };
  }

  governorBonusLabel(cityId) {
    const e = this.governorEffects(cityId);
    if (!e.governor) return null;
    return {
      name: e.governor.name,
      int: e.governor.int,
      pol: e.governor.pol,
      lea: e.governor.lea,
      civil: e.civil,
      recruit: e.recruit,
      developPct: Math.round((e.develop - 1) * 100),
      conscriptPct: Math.round((e.conscript - 1) * 100),
    };
  }

  /** 성주 임명 (해당 성 주둔 아군만) */
  setGovernor(cityId, generalId) {
    const c = this.state.cities[cityId];
    if (!c || c.owner !== this.state.playerFaction) {
      return { ok: false, msg: '아군 성이 아닙니다.' };
    }
    if (!generalId) {
      c.governorId = null;
      const msg = `${CITIES[cityId].name}: 성주를 해임하였다.`;
      this.addLog(msg);
      return { ok: true, msg };
    }
    const g = this.getGeneral(generalId);
    if (!g || !g.alive || g.dormant) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (g.faction !== this.state.playerFaction) return { ok: false, msg: '아군 장수만 가능합니다.' };
    if (g.city !== cityId) {
      return { ok: false, msg: '해당 성에 주둔한 장수만 성주가 될 수 있습니다.' };
    }
    if (g.traveling) return { ok: false, msg: '이동 중인 장수는 성주가 될 수 없습니다.' };

    Object.values(this.state.cities).forEach((other) => {
      if (other.governorId === generalId) other.governorId = null;
    });
    c.governorId = generalId;
    const msg = `${CITIES[cityId].name} 성주로 ${g.name}을(를) 임명. (지${g.int}·정${g.pol}·통${g.lea})`;
    this.addLog(msg);
    return { ok: true, msg, general: g };
  }

  /** 성주 미지정 성에 적합한 장수 자동 임명 */
  autoAssignGovernors(factionId) {
    this.factionCities(factionId).forEach((cid) => {
      if (this.getGovernor(cid)) return;
      const gens = this.generalsInCity(cid).filter(
        (g) => g.faction === factionId && this.isActive(g) && !g.traveling
      );
      if (!gens.length) return;
      gens.sort((a, b) => {
        const score = (x) =>
          ((x.int || 40) + (x.pol || 40)) * 0.45 + ((x.lea || 40) + (x.pol || 40)) * 0.55;
        return score(b) - score(a);
      });
      this.state.cities[cid].governorId = gens[0].id;
    });
  }

  validateAllGovernors() {
    Object.keys(this.state.cities).forEach((id) => this.getGovernor(id));
  }

  /** 맵 표시용: idle | broke | spent */
  cityMapStatus(cityId) {
    const c = this.state.cities[cityId];
    if (!c || c.owner !== this.state.playerFaction) return 'idle';
    if ((c.gold | 0) <= 0) return 'broke';
    if (c.actedThisMonth) return 'spent';
    return 'idle';
  }

  recruitCost(g) {
    const isFree = g.faction === 'free' || g.faction === 'neutral' || !FACTIONS[g.faction];
    const raw = isFree
      ? AFFINITY.recruitFreeBaseCost +
        g.war * 3 +
        g.int * 2 +
        Math.floor((g.loyalty || 50) * 1.2)
      : AFFINITY.recruitBaseCost +
        g.war * 8 +
        g.int * 5 +
        400 +
        Math.floor((g.loyalty || 50) * 6);
    return Math.max(50, Math.round(raw * this.difficulty().recruitCost));
  }

  calcRecruitChance(g, cha) {
    if (!g) return 0;
    const isFree = g.faction === 'free' || g.faction === 'neutral' || !FACTIONS[g.faction];
    let chance =
      12 +
      (cha - 45) * 0.65 +
      (g.favor || 20) / AFFINITY.recruitFavorDiv +
      (g.recruitBonus || 0);
    if (isFree) {
      chance += 12;
      chance += (60 - Math.min(60, g.loyalty || 50)) * 0.35;
      if (g.captive) chance += 8;
    } else {
      chance += (100 - (g.loyalty || 70)) * 0.4;
      chance -= 10;
      chance -= Math.max(0, (g.cha || 50) - 60) * 0.2;
    }
    chance += this.difficulty().recruitChance || 0;
    return Math.max(5, Math.min(92, Math.round(chance)));
  }

  canAttemptRecruit(g) {
    if (!g || !g.alive || g.dormant) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (!this.isListed(g)) return { ok: false, msg: '미성년 장수는 영입할 수 없습니다.' };
    if (g.faction === this.state.playerFaction) return { ok: false, msg: '이미 아군입니다.' };
    const isFree = g.faction === 'free' || g.faction === 'neutral' || !FACTIONS[g.faction];
    if (!isFree) {
      const fInfo = this.factionInfo(g.faction);
      if (fInfo?.ruler === g.name) {
        return {
          ok: false,
          msg: `${fInfo.name}의 군주는 직접 영입할 수 없습니다. 포로로 잡거나 유언비어로 충성을 흔드세요.`,
        };
      }
    }
    return { ok: true };
  }

  /** 영입 성공 시 소속·배치 처리 */
  applyRecruitSuccess(g, cha, payId) {
    const isFree = g.faction === 'free' || g.faction === 'neutral' || !FACTIONS[g.faction];
    const isEnemy = !isFree;
    const wasCaptive = !!g.captive;
    const wasRuler = this.isRulerGeneral(g);
    const domain = this.rulerDomainFaction(g);
    if (g.faction && g.faction !== 'free' && FACTIONS[g.faction]) {
      g.formerFaction = g.faction;
    }
    const fromCity = this.state.cities[g.city];
    if (fromCity) fromCity.generalIds = fromCity.generalIds.filter((id) => id !== g.id);
    const c = this.state.cities[payId];
    g.faction = this.state.playerFaction;
    g.city = payId;
    g.captive = false;
    if (c && !c.generalIds.includes(g.id)) c.generalIds.push(g.id);
    g.loyalty = Math.min(100, 50 + Math.floor((g.favor || 30) / 3) + Math.floor(cha / 10));
    this.adjustFavor(g, 12);
    g.recruitBonus = 0;
    let relatedN = 0;
    if (wasRuler) relatedN = this.applyRulerRecruitBonus(g, domain);
    const tag = isEnemy ? '적장 영입' : wasRuler ? '군주 영입' : wasCaptive ? '포로 영입' : '재야 영입';
    return { tag, relatedN, wasRuler, isEnemy, wasCaptive };
  }

  recruit(generalId, payCityId = null) {
    const g = this.getGeneral(generalId);
    const gate = this.canAttemptRecruit(g);
    if (!gate.ok) return gate;

    const payId =
      payCityId && this.state.cities[payCityId]?.owner === this.state.playerFaction
        ? payCityId
        : this.richestPlayerCity();
    if (!payId) return { ok: false, msg: '아군 성이 없습니다.' };
    const c = this.state.cities[payId];

    const agents = this.activeGenerals(this.state.playerFaction);
    const cha = agents.length ? Math.max(...agents.map((x) => x.cha)) : 50;
    const cost = this.recruitCost(g);
    if (c.gold < cost) {
      return { ok: false, msg: `${CITIES[payId].name}에 금 ${cost}이 필요합니다.` };
    }

    const chance = this.calcRecruitChance(g, cha);
    c.gold -= cost;
    const isEnemy = !(g.faction === 'free' || g.faction === 'neutral' || !FACTIONS[g.faction]);
    if (Math.random() * 100 > chance) {
      this.adjustFavor(g, 4);
      if (isEnemy) this.adjustLoyalty(g, -3);
      else this.adjustLoyalty(g, 4);
      const msg = `${g.name} 영입 실패. (성공률 ${chance}% · 매력 ${cha} · 관심 ${g.favor} · 충성 ${g.loyalty})`;
      this.addLog(msg);
      return { ok: false, msg };
    }

    const { tag, relatedN } = this.applyRecruitSuccess(g, cha, payId);
    let msg = `${tag}! ${g.name}이(가) ${CITIES[payId].name}에 합류. (성공률 ${chance}% · 매력 ${cha})`;
    if (relatedN > 0) {
      msg += ` · 관련 장수 ${relatedN}명 관심+${AFFINITY.rulerRecruitFavor}·영입+${AFFINITY.rulerRecruitChanceBonus}%`;
    }
    this.addLog(msg);
    return { ok: true, msg, general: g, cost, chance, relatedN };
  }

  listMissions() {
    return this.state.missions || [];
  }

  /** 파견 영입 예상 소요(개월)·성공률 */
  recruitDispatchPreview(targetId, agentId) {
    const target = this.getGeneral(targetId);
    const agent = this.getGeneral(agentId);
    if (!target || !agent) return null;
    const fromId = agent.city;
    const toId = target.city;
    if (!fromId || !toId || !CITIES[fromId] || !CITIES[toId]) return null;
    const hops = this.pathDistance(fromId, toId);
    if (!Number.isFinite(hops)) return null;
    const oneWay = Math.max(0, hops * (TRAVEL.monthsPerHop || 1));
    const months =
      oneWay <= 0
        ? 0
        : AFFINITY.recruitDispatchRoundTrip
          ? oneWay * 2
          : oneWay;
    return {
      fromId,
      toId,
      hops,
      months,
      chance: this.calcRecruitChance(target, agent.cha || 50),
      cost: this.recruitCost(target),
      cha: agent.cha || 50,
    };
  }

  /**
   * 장수 파견 영입: 파견장 매력으로 확률, 거리(왕복)만큼 턴 소모.
   * 같은 성이면 즉시 시도.
   */
  startRecruitDispatch(targetId, agentId, payCityId = null) {
    const target = this.getGeneral(targetId);
    const gate = this.canAttemptRecruit(target);
    if (!gate.ok) return gate;

    const agent = this.getGeneral(agentId);
    if (!agent || !agent.alive || agent.dormant) {
      return { ok: false, msg: '파견할 장수를 찾을 수 없습니다.' };
    }
    if (agent.faction !== this.state.playerFaction) {
      return { ok: false, msg: '아군 장수만 파견할 수 있습니다.' };
    }
    if (agent.traveling) return { ok: false, msg: `${agent.name}은(는) 이미 출타 중입니다.` };
    if (!this.isActive(agent)) return { ok: false, msg: `${agent.name}은(는) 파견할 수 없습니다.` };
    if (agent.id === target.id) return { ok: false, msg: '자기 자신을 영입할 수 없습니다.' };

    const fromId = agent.city;
    const toId = target.city;
    if (!fromId || !this.state.cities[fromId] || this.state.cities[fromId].owner !== this.state.playerFaction) {
      return { ok: false, msg: '파견 출발 성이 없습니다.' };
    }
    if (!toId || !CITIES[toId]) return { ok: false, msg: '대상 장수의 위치를 알 수 없습니다.' };

    const preview = this.recruitDispatchPreview(targetId, agentId);
    if (!preview) return { ok: false, msg: '파견 경로를 찾을 수 없습니다.' };

    const payId =
      payCityId && this.state.cities[payCityId]?.owner === this.state.playerFaction
        ? payCityId
        : fromId;
    const payCity = this.state.cities[payId];
    if (payCity.gold < preview.cost) {
      return { ok: false, msg: `${CITIES[payId].name}에 금 ${preview.cost}이 필요합니다.` };
    }

    // 같은 성·거리 0: 즉시 영입 (파견장 매력)
    if (preview.months <= 0) {
      payCity.gold -= preview.cost;
      return this.resolveRecruitAttempt(target, agent.cha || 50, payId, {
        agentName: agent.name,
        dispatch: false,
      });
    }

    payCity.gold -= preview.cost;
    const from = this.state.cities[fromId];
    from.generalIds = from.generalIds.filter((id) => id !== agent.id);
    agent.traveling = true;
    agent.travelFrom = fromId;
    agent.travelTo = toId;
    agent.city = null;

    if (!this.state.missions) this.state.missions = [];
    this.state.missionSeq = (this.state.missionSeq || 0) + 1;
    const mission = {
      id: `mission_${this.state.missionSeq}`,
      type: 'recruit',
      agentId: agent.id,
      targetId: target.id,
      fromId,
      toId,
      payCityId: payId,
      turnsLeft: preview.months,
      totalTurns: preview.months,
      cha: agent.cha || 50,
      cost: preview.cost,
    };
    this.state.missions.push(mission);

    const msg = `${agent.name} 파견 영입: ${CITIES[fromId].name} → ${CITIES[toId].name}의 ${target.name} (예상 ${preview.chance}% · ${preview.months}개월 · 금 ${preview.cost})`;
    this.addLog(msg);
    return { ok: true, msg, mission, months: preview.months, chance: preview.chance };
  }

  resolveRecruitAttempt(g, cha, payId, { agentName = null, dispatch = false } = {}) {
    const chance = this.calcRecruitChance(g, cha);
    const isEnemy = !(g.faction === 'free' || g.faction === 'neutral' || !FACTIONS[g.faction]);
    if (Math.random() * 100 > chance) {
      this.adjustFavor(g, 4);
      if (isEnemy) this.adjustLoyalty(g, -3);
      else this.adjustLoyalty(g, 4);
      const who = agentName ? `${agentName}의 설득` : '영입';
      const msg = `${who} 실패 — ${g.name}. (성공률 ${chance}% · 매력 ${cha})`;
      this.addLog(msg);
      return { ok: false, msg, chance };
    }
    const { tag, relatedN } = this.applyRecruitSuccess(g, cha, payId);
    const prefix = dispatch && agentName ? `${agentName} 파견 ` : '';
    let msg = `${prefix}${tag}! ${g.name}이(가) ${CITIES[payId].name}에 합류. (성공률 ${chance}% · 매력 ${cha})`;
    if (relatedN > 0) {
      msg += ` · 관련 장수 ${relatedN}명 관심·영입율↑`;
    }
    this.addLog(msg);
    return { ok: true, msg, chance, relatedN, general: g };
  }

  returnMissionAgent(mission) {
    const agent = this.getGeneral(mission.agentId);
    if (!agent || !agent.alive) return;
    let home = mission.fromId;
    if (!home || this.state.cities[home]?.owner !== this.state.playerFaction) {
      home =
        this.playerCities().sort(
          (a, b) => this.pathDistance(mission.toId || a, a) - this.pathDistance(mission.toId || b, b)
        )[0] || null;
    }
    agent.traveling = false;
    agent.travelTo = null;
    agent.travelFrom = null;
    if (!home) {
      this.setGeneralFree(agent);
      agent.loyalty = 40;
      return;
    }
    agent.city = home;
    const c = this.state.cities[home];
    if (c && !c.generalIds.includes(agent.id)) c.generalIds.push(agent.id);
  }

  resolveRecruitMission(mission) {
    const agent = this.getGeneral(mission.agentId);
    this.returnMissionAgent(mission);

    const target = this.getGeneral(mission.targetId);
    if (!agent?.alive) {
      const msg = `파견 영입이 무산되었다. (파견장 부재)`;
      this.addLog(msg);
      return msg;
    }
    if (!target || !target.alive || target.dormant) {
      const msg = `${agent.name}이(가) 돌아왔으나 영입 대상이 이미 없다.`;
      this.addLog(msg);
      return msg;
    }
    if (target.faction === this.state.playerFaction) {
      const msg = `${agent.name}이(가) 돌아왔으나 ${target.name}은(는) 이미 아군이다.`;
      this.addLog(msg);
      return msg;
    }
    const gate = this.canAttemptRecruit(target);
    if (!gate.ok) {
      const msg = `${agent.name}의 파견 영입 불가: ${gate.msg}`;
      this.addLog(msg);
      return msg;
    }

    let payId = mission.payCityId;
    if (!payId || this.state.cities[payId]?.owner !== this.state.playerFaction) {
      payId = mission.fromId;
    }
    if (!payId || this.state.cities[payId]?.owner !== this.state.playerFaction) {
      payId = this.richestPlayerCity();
    }
    if (!payId) {
      const msg = `${agent.name}이(가) 설득에 성공했으나 합류할 아군 성이 없다.`;
      this.addLog(msg);
      return msg;
    }

    const r = this.resolveRecruitAttempt(target, mission.cha || agent.cha || 50, payId, {
      agentName: agent.name,
      dispatch: true,
    });
    return r.msg;
  }

  processMissions() {
    const msgs = [];
    if (!this.state.missions?.length) return msgs;
    const remain = [];
    this.state.missions.forEach((m) => {
      m.turnsLeft -= 1;
      if (m.turnsLeft <= 0) {
        if (m.type === 'recruit') {
          const msg = this.resolveRecruitMission(m);
          if (msg) msgs.push(msg);
        }
      } else {
        remain.push(m);
      }
    });
    this.state.missions = remain;
    return msgs;
  }

  /** 유언비어: 지력이 높을수록 성공, 대상 충성 하락 */
  spreadRumor(generalId, agentId = null) {
    const g = this.getGeneral(generalId);
    if (!g || !g.alive || g.dormant) return { ok: false, msg: '장수를 찾을 수 없습니다.' };
    if (!this.isListed(g)) return { ok: false, msg: '미성년 장수는 대상이 될 수 없습니다.' };
    if (g.faction === this.state.playerFaction) {
      return { ok: false, msg: '아군에게는 유언비어를 쓸 수 없습니다.' };
    }
    if (g.faction && FACTIONS[g.faction] && this.areAllied(this.state.playerFaction, g.faction)) {
      return { ok: false, msg: '동맹 세력에게 유언비어를 퍼뜨릴 수 없습니다.' };
    }

    const pay = this.payFromCity(AFFINITY.rumorCost);
    if (!pay.ok) return pay;

    let agent = agentId ? this.getGeneral(agentId) : null;
    if (!agent || !this.isActive(agent) || agent.faction !== this.state.playerFaction) {
      const pool = this.activeGenerals(this.state.playerFaction);
      agent = pool.sort((a, b) => b.int - a.int)[0] || null;
    }
    const intel = agent?.int ?? 40;
    const targetInt = g.int || 40;
    const loyalty = g.loyalty || 70;

    // 지력↑ 성공↑, 상대 지력·충성↑ 저항
    let chance =
      22 +
      (intel - 50) * 0.7 -
      (targetInt - 50) * 0.25 -
      (loyalty - 50) * 0.2;
    if (g.faction === 'free') chance += 8;
    chance = Math.max(8, Math.min(85, Math.round(chance)));

    if (Math.random() * 100 > chance) {
      this.adjustFavor(g, -2);
      const msg = `${agent?.name || '아군'}의 유언비어가 먹히지 않았다. (${g.name} · 성공률 ${chance}% · 지${intel})`;
      this.addLog(msg);
      return { ok: false, msg, chance };
    }

    const drop =
      AFFINITY.rumorLoyaltyMin +
      Math.floor(Math.random() * (AFFINITY.rumorLoyaltyMax - AFFINITY.rumorLoyaltyMin + 1)) +
      Math.floor(Math.max(0, intel - 70) / 5);
    this.adjustLoyalty(g, -drop);
    this.adjustFavor(g, AFFINITY.rumorFavorGain);
    const msg = `유언비어 성공! ${g.name}의 충성이 ${drop} 떨어져 ${g.loyalty}이(가) 되었다. (${agent?.name || '아군'} 지${intel} · ${chance}%)`;
    this.addLog(msg);
    return { ok: true, msg, chance, drop, general: g };
  }

  /** 영입·유언비어 대상 목록 */
  diplomacyTargets() {
    return this.state.generals
      .filter((g) => this.isListed(g) && g.faction !== this.state.playerFaction)
      .sort((a, b) => (a.faction === 'free' ? 0 : 1) - (b.faction === 'free' ? 0 : 1) || b.war - a.war);
  }

  recruitChancePreview(generalId, agentId = null) {
    const g = this.getGeneral(generalId);
    if (!g) return 0;
    let cha = 50;
    if (agentId) {
      const agent = this.getGeneral(agentId);
      cha = agent?.cha ?? 50;
    } else {
      const agents = this.activeGenerals(this.state.playerFaction);
      cha = agents.length ? Math.max(...agents.map((x) => x.cha)) : 50;
    }
    return this.calcRecruitChance(g, cha);
  }

  rumorChancePreview(generalId, agentId = null) {
    const g = this.getGeneral(generalId);
    if (!g) return 0;
    let agent = agentId ? this.getGeneral(agentId) : null;
    if (!agent || agent.faction !== this.state.playerFaction) {
      const pool = this.activeGenerals(this.state.playerFaction);
      agent = pool.sort((a, b) => b.int - a.int)[0];
    }
    const intel = agent?.int ?? 40;
    let chance =
      22 + (intel - 50) * 0.7 - ((g.int || 40) - 50) * 0.25 - ((g.loyalty || 70) - 50) * 0.2;
    if (g.faction === 'free' || !FACTIONS[g.faction]) chance += 8;
    return Math.max(8, Math.min(85, Math.round(chance)));
  }

  /** 병력·장수·금·병량 이동 (아군 전 성, 거리=턴) / 인접 공격 */
  moveArmy(fromId, toId, troops, generalIds, { gold = 0, food = 0 } = {}) {
    const from = this.state.cities[fromId];
    const to = this.state.cities[toId];
    if (!from || !to) return { ok: false, msg: '성을 찾을 수 없습니다.' };
    if (from.owner !== this.state.playerFaction) return { ok: false, msg: '출발지가 아군이 아닙니다.' };
    if (fromId === toId) return { ok: false, msg: '같은 성으로는 이동할 수 없습니다.' };

    const sendTroops = Math.max(0, Math.floor(Number(troops) || 0));
    const sendGold = Math.max(0, Math.floor(Number(gold) || 0));
    const sendFood = Math.max(0, Math.floor(Number(food) || 0));
    const gids = [...(generalIds || [])];

    // 공격: 인접만, 즉시
    if (to.owner !== this.state.playerFaction) {
      if (to.owner && this.areAllied(this.state.playerFaction, to.owner)) {
        return {
          ok: false,
          msg: `${this.factionInfo(to.owner)?.name || '동맹'}과(와) 동맹 중이므로 공격할 수 없습니다.`,
        };
      }
      if (!this.isNeighbor(fromId, toId)) {
        return { ok: false, msg: '공격은 인접한 성만 가능합니다. (장수 이동은 아군 성이면 어디든 가능)' };
      }
      if (sendTroops < 500) return { ok: false, msg: '공격에는 최소 500명이 필요합니다.' };
      if (from.troops - sendTroops < 500) return { ok: false, msg: '성 수비 병력 500명 이상 남겨야 합니다.' };
      for (const gid of gids) {
        const g = this.getGeneral(gid);
        if (!this.isActive(g)) {
          return { ok: false, msg: `${g?.name || '장수'}은(는) 출진할 수 없습니다. (${this.activityLabel(g)})` };
        }
      }
      return this.attackCity(fromId, toId, sendTroops, gids);
    }

    // 아군 이동: 어디든 가능, 거리만큼 턴
    if (!gids.length && sendTroops < 1 && sendGold < 1 && sendFood < 1) {
      return { ok: false, msg: '장수·병력·금·병량 중 하나 이상 보내야 합니다.' };
    }
    if (sendTroops > 0) {
      if (sendTroops < 500) return { ok: false, msg: '병력을 보낼 때는 최소 500명이 필요합니다.' };
      if (from.troops - sendTroops < 500) return { ok: false, msg: '성 수비 병력 500명 이상 남겨야 합니다.' };
    }
    if (sendGold > from.gold) return { ok: false, msg: `금이 부족합니다. (보유 ${from.gold})` };
    if (sendFood > from.food) return { ok: false, msg: `병량이 부족합니다. (보유 ${from.food})` };

    for (const gid of gids) {
      const g = this.getGeneral(gid);
      if (!g || !g.alive || g.faction !== this.state.playerFaction) {
        return { ok: false, msg: '아군 장수만 이동할 수 있습니다.' };
      }
      if (g.traveling) return { ok: false, msg: `${g.name}은(는) 이미 이동 중입니다.` };
      if (g.dormant) return { ok: false, msg: `${g.name}은(는) 아직 등장하지 않았습니다.` };
      const age = this.getAge(g);
      if (age < AGE_RULES.marchMinAge) {
        return { ok: false, msg: `${g.name}은(는) 이동할 수 없습니다. (미성년)` };
      }
      if (g.activeFrom != null && this.state.year < g.activeFrom) {
        return { ok: false, msg: `${g.name}은(는) 아직 활동할 수 없습니다.` };
      }
    }

    const months = this.travelMonths(fromId, toId);
    if (!Number.isFinite(months) || months < 1) {
      return { ok: false, msg: '이동 경로를 찾을 수 없습니다.' };
    }

    from.troops -= sendTroops;
    from.gold -= sendGold;
    from.food -= sendFood;
    gids.forEach((gid) => {
      from.generalIds = from.generalIds.filter((id) => id !== gid);
      const g = this.getGeneral(gid);
      if (g) {
        g.traveling = true;
        g.travelTo = toId;
        g.travelFrom = fromId;
        g.city = null;
      }
    });

    if (!this.state.marches) this.state.marches = [];
    this.state.marchSeq = (this.state.marchSeq || 0) + 1;
    const march = {
      id: `march_${this.state.marchSeq}`,
      fromId,
      toId,
      troops: sendTroops,
      gold: sendGold,
      food: sendFood,
      generalIds: gids,
      turnsLeft: months,
      totalTurns: months,
    };
    this.state.marches.push(march);

    const bits = [];
    if (gids.length) {
      bits.push(`장수 ${gids.map((id) => this.getGeneral(id)?.name).filter(Boolean).join('·')}`);
    }
    if (sendTroops) bits.push(`병력 ${sendTroops.toLocaleString()}`);
    if (sendGold) bits.push(`금 ${sendGold.toLocaleString()}`);
    if (sendFood) bits.push(`병량 ${sendFood.toLocaleString()}`);
    const msg = `${CITIES[fromId].name} → ${CITIES[toId].name}: ${bits.join(' · ')} 출발 (${months}개월 후 도착, 거리 ${months})`;
    this.addLog(msg);
    return {
      ok: true,
      type: 'travel',
      months,
      gold: sendGold,
      food: sendFood,
      troops: sendTroops,
      msg,
      march,
    };
  }

  /** 행군 도착 처리 */
  arriveMarch(march) {
    if (!march) return null;
    let toId = march.toId;
    let to = this.state.cities[toId];
    const msgs = [];

    if (!to || to.owner !== this.state.playerFaction) {
      const owned = this.playerCities();
      const fallback =
        owned.find((id) => id === march.fromId) ||
        owned.sort(
          (a, b) => this.pathDistance(march.toId, a) - this.pathDistance(march.toId, b)
        )[0] ||
        null;
      if (!fallback) {
        // 아군 성 없음: 병력 소멸, 장수 재야
        (march.generalIds || []).forEach((gid) => {
          const g = this.getGeneral(gid);
          if (!g) return;
          g.traveling = false;
          g.travelTo = null;
          g.travelFrom = null;
          this.setGeneralFree(g);
          g.loyalty = 40;
          const neut = Object.keys(this.state.cities).find((id) => this.state.cities[id].owner === 'neutral');
          g.city = neut || Object.keys(this.state.cities)[0];
          if (g.city && this.state.cities[g.city]) {
            this.state.cities[g.city].generalIds.push(g.id);
          }
        });
        const msg = `행군이 목적지를 잃었고 돌아갈 아군 성도 없어 해산되었다.`;
        this.addLog(msg);
        return msg;
      }
      toId = fallback;
      to = this.state.cities[toId];
      msgs.push(`목적지 상실 → ${CITIES[toId].name}으로 회군.`);
    }

    to.troops += march.troops || 0;
    to.gold += march.gold || 0;
    to.food += march.food || 0;
    (march.generalIds || []).forEach((gid) => {
      const g = this.getGeneral(gid);
      if (!g || !g.alive) return;
      g.traveling = false;
      g.travelTo = null;
      g.travelFrom = null;
      g.city = toId;
      if (!to.generalIds.includes(gid)) to.generalIds.push(gid);
    });

    const bits = [];
    if (march.generalIds?.length) {
      bits.push(
        march.generalIds
          .map((id) => this.getGeneral(id)?.name)
          .filter(Boolean)
          .join('·')
      );
    }
    if (march.troops) bits.push(`병 ${march.troops.toLocaleString()}`);
    if (march.gold) bits.push(`금 ${march.gold.toLocaleString()}`);
    if (march.food) bits.push(`량 ${march.food.toLocaleString()}`);
    const msg = `${CITIES[toId].name}에 도착: ${bits.join(' · ') || '공행군'}${msgs.length ? ` (${msgs.join(' ')})` : ''}`;
    this.addLog(msg);
    return msg;
  }

  processMarches() {
    const msgs = [];
    if (!this.state.marches?.length) return msgs;
    const remain = [];
    this.state.marches.forEach((m) => {
      m.turnsLeft -= 1;
      if (m.turnsLeft <= 0) {
        const msg = this.arriveMarch(m);
        if (msg) msgs.push(msg);
      } else {
        remain.push(m);
      }
    });
    this.state.marches = remain;
    return msgs;
  }

  calcPower(troops, gens, defending, buffMult = 1) {
    const bestLea = gens.length ? Math.max(...gens.map((g) => g.lea)) : 30;
    const bestWar = gens.length ? Math.max(...gens.map((g) => g.war)) : 30;
    const bestInt = gens.length ? Math.max(...gens.map((g) => g.int)) : 30;
    const genBonus = bestLea * 18 + bestWar * 12 + bestInt * 8;
    const base = troops * (0.8 + bestLea / 200);
    const raw = base + genBonus * (defending ? 1.1 : 1);
    return raw * (defending ? 1 : buffMult);
  }

  static FACINGS = ['N', 'E', 'S', 'W'];
  static FACING_LABEL = { N: '북', E: '동', S: '남', W: '서' };
  static OPPOSITE = { N: 'S', S: 'N', E: 'W', W: 'E' };
  static ASPECT_MULT = { front: 1, flank: 1.22, rear: 1.48 };

  hitAspect(defenderFacing, attackFrom) {
    const face = Game.FACINGS.includes(defenderFacing) ? defenderFacing : 'E';
    const from = Game.FACINGS.includes(attackFrom) ? attackFrom : 'E';
    if (from === face) return 'front';
    if (from === Game.OPPOSITE[face]) return 'rear';
    return 'flank';
  }

  aspectLabel(aspect) {
    return { front: '정면', flank: '측면', rear: '배후' }[aspect] || aspect;
  }

  /** 부대장 id 목록 정규화 (최대 3, 대장 제외) */
  normalizeViceIds(commanderId, viceIds, allowedGids = null) {
    let ids = [];
    if (Array.isArray(viceIds)) ids = viceIds;
    else if (viceIds) ids = [viceIds];
    const out = [];
    for (const id of ids) {
      if (!id || id === commanderId) continue;
      if (allowedGids && !allowedGids.includes(id)) continue;
      if (out.includes(id)) continue;
      out.push(id);
      if (out.length >= TROOP_CAP.maxVices) break;
    }
    return out;
  }

  /** 팀 병력 상한: 대장 통솔 비례 + 부대장(최대 3) + 아이템 */
  teamTroopCap(commanderId, viceIds = [], itemBonus = null) {
    const cfg = TROOP_CAP;
    const cmd = commanderId ? this.getGeneral(commanderId) : null;
    const vices = this.normalizeViceIds(commanderId, viceIds);
    const lea = cmd?.lea ?? 35;
    const base = Math.floor((lea / cfg.refLea) * cfg.refTroops);
    const viceBonus = vices.reduce((sum, id) => {
      const v = this.getGeneral(id);
      return sum + (v ? Math.floor((v.lea / cfg.refLea) * cfg.viceRefTroops) : 0);
    }, 0);
    const buff =
      itemBonus != null ? itemBonus : this.state?.troopCapBuff?.amount || 0;
    return Math.max(cfg.minCap, base + viceBonus + buff);
  }

  describeTroopCap(commanderId, viceIds = []) {
    const vices = this.normalizeViceIds(commanderId, viceIds);
    const cap = this.teamTroopCap(commanderId, vices);
    const cmd = commanderId ? this.getGeneral(commanderId) : null;
    const buff = this.state?.troopCapBuff;
    const parts = [`통솔${cmd?.lea ?? 35}`];
    if (vices.length) {
      const add = vices.reduce((s, id) => {
        const v = this.getGeneral(id);
        return s + (v ? Math.floor((v.lea / TROOP_CAP.refLea) * TROOP_CAP.viceRefTroops) : 0);
      }, 0);
      parts.push(`부대장${vices.length}명+${add.toLocaleString()}`);
    }
    if (buff?.amount) parts.push(`${buff.name}+${buff.amount.toLocaleString()}`);
    return { cap, detail: parts.join(' · ') };
  }

  /** 지휘부(대장·부대장) 최고 지력 */
  leadershipInt(teams) {
    let best = 0;
    for (const t of teams || []) {
      const ids = [t.commanderId, ...this.normalizeViceIds(t.commanderId, t.viceIds || t.viceId)];
      for (const id of ids) {
        const g = this.getGeneral(id);
        if (g) best = Math.max(best, g.int);
      }
    }
    return best;
  }

  /** 지력이 높으면 사기 패널티 무효 */
  applyMoraleGuard(mult, teams, logArr) {
    if (mult >= 1) return mult;
    const intel = this.leadershipInt(teams);
    if (intel >= TROOP_CAP.moraleIntHold) {
      logArr?.push(`지휘부의 높은 지력(지${intel})으로 사기가 꺾이지 않았다.`);
      return 1;
    }
    return mult;
  }

  /** 팀 전투력 (대장·부대장 가중, 무기 보정 포함) */
  teamPower(team, sideMult = 1) {
    const cmd = team.commanderId ? this.getGeneral(team.commanderId) : null;
    const vices = this.normalizeViceIds(team.commanderId, team.viceIds || team.viceId)
      .map((id) => this.getGeneral(id))
      .filter(Boolean);
    const gens = (team.generalIds || []).map((id) => this.getGeneral(id)).filter(Boolean);
    const cmdStats = cmd ? this.generalCombatStats(cmd) : null;
    const lea =
      cmdStats?.lea ?? (gens.length ? Math.max(...gens.map((g) => this.generalCombatStats(g).lea)) : 30);
    const war =
      cmdStats?.war ?? (gens.length ? Math.max(...gens.map((g) => this.generalCombatStats(g).war)) : 30);
    const int =
      cmdStats?.int ?? (gens.length ? Math.max(...gens.map((g) => this.generalCombatStats(g).int)) : 30);
    const viceBonus = vices.reduce((s, v) => {
      const st = this.generalCombatStats(v);
      return s + st.lea * 6 + st.war * 5 + st.int * 3;
    }, 0);
    const base = team.troops * (0.72 + lea / 240) + war * 12 + int * 7 + viceBonus;
    const bond = this.teamBondMult(team);
    const cmdLoyal = cmd?.loyalty ?? 80;
    let loyalMult = 1;
    if (cmdLoyal < AFFINITY.combatLoyaltyRef) {
      loyalMult =
        1 -
        AFFINITY.combatLoyaltyPenalty *
          ((AFFINITY.combatLoyaltyRef - cmdLoyal) / AFFINITY.combatLoyaltyRef);
    } else if (cmdLoyal >= 90) {
      loyalMult = 1.04;
    }
    let ageMult = 1;
    if (cmd && this.isRetired(cmd)) ageMult -= AGE_RULES.retirePenalty;
    return Math.max(1, base * sideMult * bond.mult * loyalMult * ageMult);
  }

  /** 통솔 상한에 맞게 자동 분대 */
  buildDefaultAtkTeams(troops, generalIds, facing = 'E', approach = 'E') {
    const gens = generalIds.map((id) => this.getGeneral(id)).filter(Boolean);
    const sorted = [...gens].sort((a, b) => b.lea - a.lea);
    if (!sorted.length) {
      const cap = this.teamTroopCap(null, []);
      return [
        {
          id: 'atk-1',
          name: '본진',
          troops: Math.min(troops, cap),
          facing,
          approach,
          commanderId: null,
          viceIds: [],
          generalIds: [],
        },
      ];
    }

    const teams = [];
    let remain = troops;
    const pool = [...sorted];
    let idx = 0;
    while (remain > 0 && teams.length < 3) {
      const cmd = pool.shift() || sorted[idx % sorted.length];
      const vices = [];
      while (vices.length < TROOP_CAP.maxVices && pool.length) {
        vices.push(pool.shift());
      }
      const viceIds = vices.map((v) => v.id);
      const cap = this.teamTroopCap(cmd.id, viceIds);
      const take = Math.min(remain, cap);
      const gids = [cmd.id, ...viceIds];
      teams.push({
        id: `atk-${teams.length + 1}`,
        name: teams.length === 0 ? '본진' : `${teams.length + 1}군`,
        troops: take,
        facing,
        approach: teams.length === 0 ? approach : Game.FACINGS[teams.length % 4],
        commanderId: cmd.id,
        viceIds,
        generalIds: gids,
      });
      remain -= take;
      idx += 1;
      if (!pool.length && remain > 0) break;
    }

    const assigned = new Set(teams.flatMap((t) => t.generalIds));
    sorted.forEach((g) => {
      if (assigned.has(g.id) || !teams.length) return;
      let best = teams[0];
      for (const t of teams) {
        if (t.generalIds.length < best.generalIds.length) best = t;
      }
      best.generalIds.push(g.id);
      assigned.add(g.id);
    });

    if (remain > 0) {
      for (const t of teams) {
        if (remain <= 0) break;
        const cap = this.teamTroopCap(t.commanderId, t.viceIds);
        const room = cap - t.troops;
        if (room > 0) {
          const add = Math.min(room, remain);
          t.troops += add;
          remain -= add;
        }
      }
    }

    if (!teams.length) {
      const cmd = sorted[0];
      const viceIds = sorted.slice(1, 1 + TROOP_CAP.maxVices).map((g) => g.id);
      const cap = this.teamTroopCap(cmd.id, viceIds);
      return [
        {
          id: 'atk-1',
          name: '본진',
          troops: Math.min(troops, cap),
          facing,
          approach,
          commanderId: cmd.id,
          viceIds,
          generalIds: sorted.map((g) => g.id),
        },
      ];
    }
    return teams;
  }

  buildDefaultDefTeams(defTroops, defGens) {
    const sorted = [...defGens].sort((a, b) => b.lea - a.lea);
    if (!sorted.length) {
      return [
        {
          id: 'def-1',
          name: '수비본진',
          troops: defTroops,
          facing: 'W',
          approach: 'W',
          commanderId: null,
          viceIds: [],
          generalIds: [],
        },
      ];
    }

    const teams = [];
    let remain = defTroops;
    const pool = [...sorted];
    while (remain > 0 && teams.length < 2) {
      const cmd = pool.shift() || sorted[0];
      const vices = [];
      while (vices.length < TROOP_CAP.maxVices && pool.length) {
        vices.push(pool.shift());
      }
      const viceIds = vices.map((v) => v.id);
      const cap = this.teamTroopCap(cmd.id, viceIds);
      const take = Math.min(remain, cap);
      teams.push({
        id: `def-${teams.length + 1}`,
        name: teams.length === 0 ? '수비본진' : '수비별군',
        troops: take,
        facing: teams.length === 0 ? 'W' : 'N',
        approach: teams.length === 0 ? 'W' : 'N',
        commanderId: cmd.id,
        viceIds,
        generalIds: [cmd.id, ...viceIds],
      });
      remain -= take;
      if (!pool.length) break;
    }
    const assigned = new Set(teams.flatMap((t) => t.generalIds));
    sorted.forEach((g) => {
      if (assigned.has(g.id) || !teams.length) return;
      teams[0].generalIds.push(g.id);
    });
    if (remain > 0 && teams.length) {
      for (const t of teams) {
        const cap = this.teamTroopCap(t.commanderId, t.viceIds);
        const room = Math.max(0, cap - t.troops);
        const add = Math.min(room, remain);
        t.troops += add;
        remain -= add;
      }
      if (remain > 0) teams[0].troops += remain;
    }
    return teams.length
      ? teams
      : [
          {
            id: 'def-1',
            name: '수비본진',
            troops: defTroops,
            facing: 'W',
            approach: 'W',
            commanderId: sorted[0].id,
            viceIds: sorted.slice(1, 1 + TROOP_CAP.maxVices).map((g) => g.id),
            generalIds: sorted.map((g) => g.id),
          },
        ];
  }

  /** 플레이어 편성 검증·정규화 */
  normalizeAtkFormation(totalTroops, generalIds, rawTeams) {
    if (!Array.isArray(rawTeams) || !rawTeams.length) {
      const teams = this.buildDefaultAtkTeams(totalTroops, generalIds);
      const fielded = teams.reduce((s, t) => s + t.troops, 0);
      if (fielded < totalTroops) {
        return {
          ok: false,
          msg: `통솔 상한으로 ${fielded.toLocaleString()}명만 출진 가능합니다. (요청 ${totalTroops.toLocaleString()}) 팀을 늘리거나 호부·전고를 쓰세요.`,
          teams,
          fielded,
        };
      }
      return { ok: true, teams };
    }
    if (rawTeams.length > 3) return { ok: false, msg: '팀은 최대 3개까지입니다.' };

    const usedGens = new Set();
    let troopSum = 0;
    const teams = [];

    for (let i = 0; i < rawTeams.length; i += 1) {
      const t = rawTeams[i];
      const troops = Math.floor(Number(t.troops) || 0);
      if (troops < 300) return { ok: false, msg: `${i + 1}팀 병력은 최소 300명입니다.` };
      troopSum += troops;
      const gids = (t.generalIds || []).filter((id) => generalIds.includes(id));
      for (const id of gids) {
        if (usedGens.has(id)) return { ok: false, msg: '같은 장수를 여러 팀에 둘 수 없습니다.' };
        usedGens.add(id);
      }
      let commanderId = t.commanderId && gids.includes(t.commanderId) ? t.commanderId : gids[0] || null;
      let viceIds = this.normalizeViceIds(
        commanderId,
        t.viceIds || t.viceId,
        gids
      );
      if (!viceIds.length && gids.length > 1) {
        viceIds = gids.filter((id) => id !== commanderId).slice(0, TROOP_CAP.maxVices);
      }
      if (viceIds.length > TROOP_CAP.maxVices) {
        return { ok: false, msg: `${i + 1}팀 부대장은 최대 ${TROOP_CAP.maxVices}명입니다.` };
      }
      const cap = this.teamTroopCap(commanderId, viceIds);
      if (troops > cap) {
        const cmd = commanderId ? this.getGeneral(commanderId) : null;
        return {
          ok: false,
          msg: `${i + 1}팀 상한 ${cap.toLocaleString()}명 초과 (대장 통솔 ${cmd?.lea ?? 35}). 부대장·호부/전고로 늘리세요.`,
        };
      }
      const facing = Game.FACINGS.includes(t.facing) ? t.facing : 'E';
      const approach = Game.FACINGS.includes(t.approach) ? t.approach : facing;
      teams.push({
        id: `atk-${i + 1}`,
        name: t.name || `${i + 1}군`,
        troops,
        facing,
        approach,
        commanderId,
        viceIds,
        generalIds: gids,
        troopCap: cap,
      });
    }

    if (troopSum !== totalTroops) {
      return { ok: false, msg: `팀 병력 합(${troopSum})이 출병 병력(${totalTroops})과 같아야 합니다.` };
    }
    for (const id of generalIds) {
      if (!usedGens.has(id)) {
        return { ok: false, msg: '출진 장수는 모두 팀에 배치해야 합니다.' };
      }
    }
    return { ok: true, teams };
  }

  /** 월말 수입·소모 */
  processIncome(factionId) {
    const d = this.difficulty();
    const isPlayer = factionId === this.state.playerFaction;
    const incomeMult = isPlayer ? d.playerIncome : d.aiIncome;
    const upkeepMult = isPlayer ? d.playerUpkeep : d.aiUpkeep;
    this.factionCities(factionId).forEach((id) => {
      const c = this.state.cities[id];
      const gens = this.generalsInCity(id).filter((g) => g.faction === factionId);
      const pol = gens.length ? Math.max(...gens.map((g) => g.pol)) : 40;
      const fx = this.governorEffects(id);
      const goldGain = Math.floor(c.commerce * 12 * (0.8 + pol / 200) * fx.harvest * incomeMult);
      const foodGain = Math.floor(c.farm * 18 * (0.8 + pol / 200) * fx.harvest * incomeMult);
      const foodUse = Math.floor(c.troops * 0.08 * upkeepMult);
      const goldUse = Math.floor(c.troops * 0.02 * upkeepMult) + Math.floor(gens.length * 20 * upkeepMult);
      c.gold += goldGain - goldUse;
      c.food += foodGain - foodUse;
      if (c.food < 0) {
        const desert = Math.floor(c.troops * 0.1);
        c.troops = Math.max(500, c.troops - desert);
        c.food = 0;
        if (factionId === this.state.playerFaction) {
          this.addLog(`${CITIES[id].name}: 병량 부족으로 ${desert}명 이탈.`);
        }
      }
      if (c.gold < 0) c.gold = 0;
    });
  }

  /** AI 턴 */
  runAI() {
    const reports = [];
    const d = this.difficulty();
    Object.keys(FACTIONS).forEach((fid) => {
      if (fid === this.state.playerFaction) return;
      this.processIncome(fid);
      this.autoAssignGovernors(fid);
      const cities = this.factionCities(fid);
      if (!cities.length) return;

      cities.forEach((cid) => {
        const c = this.state.cities[cid];
        // 개발/징병
        if (c.gold > d.aiDevelopGold && Math.random() < d.aiDevelopChance) {
          const fx = this.governorEffects(cid);
          const gain = Math.max(1, Math.round(3 * fx.develop));
          if (c.commerce < c.farm) c.commerce = Math.min(100, c.commerce + gain);
          else c.farm = Math.min(100, c.farm + gain);
          c.gold -= 400;
        }
        if (
          c.gold > d.aiConscriptGold &&
          c.food > 1000 &&
          c.troops < d.aiTroopCap &&
          Math.random() < d.aiConscriptChance
        ) {
          const fx = this.governorEffects(cid);
          c.gold -= 300;
          c.food -= 500;
          c.troops += Math.floor(
            (1000 + Math.floor(Math.random() * 800)) * fx.conscript * d.aiConscriptMult
          );
        }
      });

      const offerMsg = this.maybeAiOfferAlliance(fid);
      if (offerMsg) reports.push(offerMsg);
      const pactMsg = this.maybeAiAiAlliance(fid);
      if (pactMsg) reports.push(pactMsg);

      // 공격 시도
      const base = cities[Math.floor(Math.random() * cities.length)];
      const from = this.state.cities[base];
      const targets = CITIES[base].neighbors.filter((n) => {
        const owner = this.state.cities[n].owner;
        if (!owner || owner === fid) return false;
        if (this.areAllied(fid, owner)) return false;
        return true;
      });
      if (!targets.length || from.troops < d.aiAttackMinTroops) return;

      const target = targets.sort(
        (a, b) => this.state.cities[a].troops - this.state.cities[b].troops
      )[0];
      const to = this.state.cities[target];
      if (from.troops <= to.troops * d.aiAttackCautious && Math.random() < d.aiAttackSkipChance) return;

      const send = Math.floor(from.troops * d.aiAttackSend);
      if (from.troops - send < 800) return;

      const gens = this.generalsInCity(base).filter((g) => g.faction === fid && this.isActive(g));
      const sendGens = gens.slice(0, Math.min(2, gens.length)).map((g) => g.id);

      let atkPower = this.calcPower(send, sendGens.map((id) => this.getGeneral(id)), false);
      const defGens = this.generalsInCity(target);
      let defPower = this.calcPower(to.troops, defGens, true) * (1 + to.defense / 200);
      if (to.owner === this.state.playerFaction) {
        atkPower *= d.aiBattle;
        defPower *= d.playerBattle;
      }
      const ratio = atkPower / (defPower + 1);

      from.troops -= send;
      sendGens.forEach((gid) => {
        from.generalIds = from.generalIds.filter((id) => id !== gid);
      });

      if (ratio > 1.05) {
        const loss = Math.floor(send * (0.2 + Math.random() * 0.25));
        to.troops = Math.max(0, to.troops - Math.floor(to.troops * 0.7));
        const survivors = send - loss;
        if (to.troops < 1000) {
          const prev = to.owner;
          to.owner = fid;
          to.troops = survivors;
          to.governorId = null;
          sendGens.forEach((gid) => {
            to.generalIds.push(gid);
            const g = this.getGeneral(gid);
            if (g) g.city = target;
          });
          // 수비 장수 퇴각
          defGens.forEach((g) => {
            to.generalIds = to.generalIds.filter((id) => id !== g.id);
            if (g.faction !== 'free' && g.faction !== fid) {
              const retreat = this.factionCities(prev).find((id) => id !== target);
              if (retreat) {
                this.state.cities[retreat].generalIds.push(g.id);
                g.city = retreat;
              } else {
                this.markCaptive(g, prev);
                to.generalIds.push(g.id);
              }
            }
          });
          reports.push(`${this.factionInfo(fid)?.name || fid}군이 ${CITIES[target].name}을(를) 점령!`);
          if (prev === this.state.playerFaction) {
            this.addLog(`아군 ${CITIES[target].name}이(가) ${this.factionInfo(fid)?.name || fid}에게 함락되었다!`);
          }
          if (prev && FACTIONS[prev] && prev !== this.state.playerFaction) {
            this.handleFactionCollapse(prev, { absorbItems: false });
          }
        } else {
          from.troops += survivors;
          sendGens.forEach((gid) => {
            from.generalIds.push(gid);
            const g = this.getGeneral(gid);
            if (g) g.city = base;
          });
        }
      } else {
        const loss = Math.floor(send * (0.4 + Math.random() * 0.4));
        from.troops += Math.max(0, send - loss);
        to.troops = Math.max(500, to.troops - Math.floor(to.troops * 0.15));
        sendGens.forEach((gid) => {
          from.generalIds.push(gid);
          const g = this.getGeneral(gid);
          if (g) g.city = base;
        });
        if (to.owner === this.state.playerFaction) {
          reports.push(`${this.factionInfo(fid)?.name || fid}군이 ${CITIES[target].name}을 공격했으나 격퇴.`);
        }
      }
    });
    return reports;
  }

  endTurn() {
    this.processIncome(this.state.playerFaction);
    const allianceMsgs = this.processAlliances();
    const aiReports = this.runAI();
    const diploReports = (aiReports || []).filter((m) => String(m).includes('동맹'));

    this.state.month += 1;
    let yearChanged = false;
    if (this.state.month >= 12) {
      this.state.month = 0;
      this.state.year += 1;
      yearChanged = true;
    }

    this.clearCityActions();
    const marchMsgs = this.processMarches();
    const missionMsgs = this.processMissions();
    this.validateAllGovernors();

    if (this.state.month % 3 === 0 || !this.state.shopRare) {
      this.refreshShopRare();
    }

    const lifeMsgs = yearChanged ? this.processYearlyLife() : [];
    const births = this.processBirths();
    const affinityMsgs = this.processAffinity();
    this.addLog(`—— ${this.dateLabel()} ——`);
    const eraStories = this.processEraEmergence();
    const stories = [...eraStories, ...this.checkStoryEvents()];
    const win = this.checkVictory();
    return {
      aiReports,
      win,
      stories,
      births,
      affinityMsgs,
      lifeMsgs,
      marchMsgs,
      missionMsgs,
      allianceMsgs: [...allianceMsgs, ...diploReports],
    };
  }

  checkVictory() {
    const total = Object.keys(this.state.cities).length;
    const mine = this.playerCities().length;
    const playerAlive = mine > 0;

    if (!playerAlive) {
      this.state.gameOver = 'defeat';
      return 'defeat';
    }
    if (mine >= total) {
      this.state.gameOver = 'victory';
      return 'victory';
    }
    return null;
  }

  /** 일기토: 무력 중심, 약간의 운 (+심리전 보정) */
  resolveDuel(atkGen, defGen, stanceMods = {}) {
    const atkBias = stanceMods.atkBias || 0;
    const defBias = stanceMods.defBias || 0;
    const score = (g, bias) => g.war * 1.15 + g.lea * 0.25 + g.cha * 0.1 + bias + Math.random() * 18;
    const a = score(atkGen, atkBias);
    const b = score(defGen, defBias);
    const winner = a >= b ? 'atk' : 'def';
    const margin = Math.abs(a - b);
    const log = [];
    log.push(`일기토! ${atkGen.name} vs ${defGen.name}`);
    log.push(`${atkGen.name}의 기세가 하늘을 찌른다!`);
    log.push(`${defGen.name}이(가) 창을 맞받아친다!`);
    if (margin > 25) {
      log.push(
        winner === 'atk'
          ? `${atkGen.name}이(가) 일합에 적장을 압도했다!`
          : `${defGen.name}이(가) 거센 일격으로 막아냈다!`
      );
    } else {
      log.push(
        winner === 'atk'
          ? `수십 합 끝에 ${atkGen.name}이(가) 승리를 거뒀다!`
          : `접전 끝에 ${defGen.name}이(가) 우위를 지켰다!`
      );
    }
    return {
      winner,
      atkId: atkGen.id,
      defId: defGen.id,
      atkName: atkGen.name,
      defName: defGen.name,
      log,
      powerMult: winner === 'atk' ? 1.28 : 0.78,
    };
  }

  duelCandidates(fromId, toId, marchGeneralIds) {
    const to = this.state.cities[toId];
    const atkPool = marchGeneralIds
      .map((id) => this.getGeneral(id))
      .filter((g) => g && g.alive && g.war >= 55);
    const defPool = this.generalsInCity(toId).filter((g) => {
      if (!g || g.war < 55) return false;
      if (to.owner === 'neutral') return g.faction === 'free' || !FACTIONS[g.faction];
      return g.faction === to.owner;
    });
    const sortWar = (a, b) => b.war - a.war;
    return {
      canDuel: atkPool.length > 0 && defPool.length > 0,
      atkPool: atkPool.sort(sortWar),
      defPool: defPool.sort(sortWar),
    };
  }

  /**
   * 심리전(도발/침착) → 적장 수락 확률 (지력 중심)
   * stance: 'taunt' | 'calm' | 'ignore'
   */
  evaluateDuelOffer(atkGen, defGen, stance) {
    if (stance === 'ignore') {
      return {
        accepted: false,
        chance: 0,
        stance,
        log: [
          `${atkGen.name}이(가) 일기토를 무시하고 전군에 진격을 명했다.`,
          '양군이 진형을 갖추며 본진 전투로 돌입한다.',
        ],
        moraleMult: 1,
        stanceMods: {},
      };
    }

    let chance;
    let flavor;
    let stanceMods = { atkBias: 0, defBias: 0 };
    let refuseMorale = 1;
    let acceptExtra = {};

    if (stance === 'taunt') {
      // 도발: 상대 지력이 낮을수록 잘 넘어감. 아군 지력·매력으로 도발 수위 조절
      chance =
        58 +
        (100 - defGen.int) * 0.42 +
        atkGen.int * 0.12 +
        atkGen.cha * 0.1 -
        defGen.int * 0.18 +
        (atkGen.war - defGen.war) * 0.08;
      flavor = `${atkGen.name}이(가) ${defGen.name}을(를) 도발한다!`;
      stanceMods = { atkBias: 4, defBias: -2 }; // 분노한 쪽은 무모, 도발자는 기세
      refuseMorale = 0.96; // 무시당하면 약간 사기 하락
      if (defGen.int >= 85) chance -= 12; // 고지능은 도발에 잘 안 넘어감
    } else {
      // 침착: 양측 지력이 높을수록 정중한 대결 수락↑
      chance =
        28 +
        atkGen.int * 0.28 +
        defGen.int * 0.22 +
        Math.min(12, Math.abs(atkGen.war - defGen.war) * 0.15);
      flavor = `${atkGen.name}이(가) 침착하게 일기토를 청한다.`;
      stanceMods = { atkBias: 2, defBias: 2 };
      refuseMorale = 1.02; // 예의 있는 거절 후에도 군율 유지
      if (atkGen.int >= 90) chance += 6;
    }

    chance = Math.max(8, Math.min(92, Math.round(chance)));
    const roll = Math.random() * 100;
    const accepted = roll < chance;
    const log = [flavor];

    if (accepted) {
      log.push(
        stance === 'taunt'
          ? `${defGen.name}이(가) 분을 참지 못하고 말에 올랐다! (수락 ${chance}%)`
          : `${defGen.name}이(가) 예로써 응했다. (수락 ${chance}%)`
      );
      acceptExtra = { stanceMods };
    } else {
      log.push(
        stance === 'taunt'
          ? `${defGen.name}이(가) 냉정히 도발을 흘려보냈다. (실패 · 지력${defGen.int})`
          : `${defGen.name}이(가) 전황을 살피며 일기토를 사양했다. (거절 · 지력${defGen.int})`
      );
      if (stance === 'taunt' && defGen.int >= 80) {
        log.push('높은 지력의 적장이 도발을 역이용하려 한다…');
        refuseMorale = 0.93;
      }
    }

    return {
      accepted,
      chance,
      roll: Math.round(roll),
      stance,
      log,
      moraleMult: accepted ? 1 : refuseMorale,
      ...acceptExtra,
      stanceMods: accepted ? stanceMods : {},
    };
  }

  /** 턴제·다팀 전투 시뮬레이션 (시야/배후 보정) */
  simulateBattleTurns({
    atkTeams,
    defTeams,
    defense,
    buffMult = 1,
    fromName,
    toName,
  }) {
    const turns = [];
    const log = [];
    const atk = atkTeams.map((t) => ({ ...t, troops: t.troops }));
    const def = defTeams.map((t) => ({ ...t, troops: t.troops }));
    const atkStart = atk.reduce((s, t) => s + t.troops, 0);
    const defStart = def.reduce((s, t) => s + t.troops, 0);
    const diff = this.difficulty();
    const atkMult = diff.playerBattle;
    const defMult = diff.aiBattle;

    log.push(`${fromName} → ${toName} 공성전 개시!`);
    atk.forEach((t) => {
      const cmd = t.commanderId ? this.getGeneral(t.commanderId) : null;
      const vices = this.normalizeViceIds(t.commanderId, t.viceIds || t.viceId)
        .map((id) => this.getGeneral(id))
        .filter(Boolean);
      const bond = this.teamBondMult(t);
      log.push(
        `▲ ${t.name} ${t.troops.toLocaleString()} · 시야 ${Game.FACING_LABEL[t.facing]} · 돌격 ${Game.FACING_LABEL[t.approach]}` +
          (cmd ? ` · 대장 ${cmd.name}` : '') +
          (vices.length ? ` · 부대장 ${vices.map((v) => v.name).join('·')}` : '') +
          (bond.notes.length ? ` · 【${bond.notes.join('·')}】` : '')
      );
    });
    def.forEach((t) => {
      const cmd = t.commanderId ? this.getGeneral(t.commanderId) : null;
      log.push(
        `▼ ${t.name} ${t.troops.toLocaleString()} · 시야 ${Game.FACING_LABEL[t.facing]}` +
          (cmd ? ` · 대장 ${cmd.name}` : '')
      );
    });

    const maxRounds = 8;
    let winner = null;
    const alive = (arr) => arr.filter((t) => t.troops > 0);

    for (let round = 1; round <= maxRounds; round += 1) {
      const lines = [`${round}턴`];
      const skillEvents = [];
      let roundDmgAtk = 0;
      let roundDmgDef = 0;

      const atkAlive = alive(atk);
      const defAlive = alive(def);
      if (!atkAlive.length || !defAlive.length) break;

      // 아군 각 팀이 적 팀 하나를 공격 (병력 많은 적 우선, 배후 기회 가산)
      atkAlive.forEach((aTeam) => {
        const scored = defAlive.map((dTeam) => {
          const aspect = this.hitAspect(dTeam.facing, aTeam.approach);
          const mult = Game.ASPECT_MULT[aspect];
          return { dTeam, aspect, mult, score: dTeam.troops * mult };
        });
        scored.sort((x, y) => y.score - x.score);
        const target = scored[0];
        const skill = this.tryTeamSkills(aTeam, 'attack', { aspect: target.aspect });
        skill.events?.forEach((e) => skillEvents.push({ ...e, side: 'atk' }));
        const aPow = this.teamPower(aTeam, buffMult) * atkMult * (0.9 + Math.random() * 0.2);
        const dPow =
          this.teamPower(target.dTeam) * defMult * (1 + defense / 260) * (0.9 + Math.random() * 0.2);
        let dmg = Math.floor(
          (aPow / (dPow + 1)) * aTeam.troops * 0.11 * target.mult * skill.dmgMult
        );
        dmg = Math.max(40, Math.min(target.dTeam.troops, dmg));
        target.dTeam.troops -= dmg;
        roundDmgDef += dmg;
        skill.lines.forEach((l) => lines.push(l));
        const tag =
          target.aspect === 'rear' ? '배후 급습!' : target.aspect === 'flank' ? '측면 타격' : '정면 교전';
        lines.push(
          `${aTeam.name}→${target.dTeam.name}: ${tag} (${this.aspectLabel(target.aspect)} ×${target.mult}) 피해 ${dmg.toLocaleString()}`
        );
      });

      // 적 반격 (살아 있는 수비 팀 → 아군)
      alive(def).forEach((dTeam) => {
        const foes = alive(atk);
        if (!foes.length) return;
        const scored = foes.map((aTeam) => {
          const aspect = this.hitAspect(aTeam.facing, dTeam.approach || dTeam.facing);
          const mult = Game.ASPECT_MULT[aspect];
          return { aTeam, aspect, mult, score: aTeam.troops * (aspect === 'rear' ? 1.3 : 1) };
        });
        scored.sort((x, y) => y.score - x.score);
        const target = scored[0];
        const skillDef = this.tryTeamSkills(dTeam, 'defend', { aspect: target.aspect });
        const skillAtk = this.tryTeamSkills(dTeam, 'attack', { aspect: target.aspect });
        skillDef.events?.forEach((e) => skillEvents.push({ ...e, side: 'def' }));
        skillAtk.events?.forEach((e) => skillEvents.push({ ...e, side: 'def' }));
        const skillMult = Math.max(skillDef.dmgMult, skillAtk.dmgMult);
        const skillLines = [...skillDef.lines, ...skillAtk.lines];
        const dPow =
          this.teamPower(dTeam) * defMult * (1 + defense / 240) * (0.9 + Math.random() * 0.2);
        const aPow = this.teamPower(target.aTeam, buffMult) * atkMult * (0.9 + Math.random() * 0.2);
        let wall = round === 1 ? 1.08 + defense / 280 : 1;
        let dmg = Math.floor(
          (dPow / (aPow + 1)) * dTeam.troops * 0.1 * target.mult * wall * skillMult
        );
        dmg = Math.max(30, Math.min(target.aTeam.troops, dmg));
        target.aTeam.troops -= dmg;
        roundDmgAtk += dmg;
        skillLines.forEach((l) => lines.push(l));
        if (target.aspect === 'rear') {
          lines.push(`적 ${dTeam.name}이(가) ${target.aTeam.name} 배후를 찔렀다! 피해 ${dmg.toLocaleString()}`);
        } else {
          lines.push(`적 ${dTeam.name} 반격 → ${target.aTeam.name} 피해 ${dmg.toLocaleString()}`);
        }
      });

      const atkLeft = atk.reduce((s, t) => s + Math.max(0, t.troops), 0);
      const defLeft = def.reduce((s, t) => s + Math.max(0, t.troops), 0);
      lines.push(`잔여 아군 ${atkLeft.toLocaleString()} · 적 ${defLeft.toLocaleString()}`);

      // 지력 계책: 대장 최고 지력 비교 (무기 보정 포함)
      const bestAtkInt = Math.max(
        0,
        ...atk
          .filter((t) => t.troops > 0)
          .map((t) => {
            const g = this.getGeneral(t.commanderId);
            return g ? this.generalCombatStats(g).int : 30;
          })
      );
      const bestDefInt = Math.max(
        0,
        ...def
          .filter((t) => t.troops > 0)
          .map((t) => {
            const g = this.getGeneral(t.commanderId);
            return g ? this.generalCombatStats(g).int : 30;
          })
      );
      if (bestAtkInt > bestDefInt + 15 && Math.random() < 0.3 && alive(def).length) {
        const victim = alive(def).sort((a, b) => b.troops - a.troops)[0];
        const bonus = Math.floor(victim.troops * 0.04);
        victim.troops = Math.max(0, victim.troops - bonus);
        lines.push(`아군 계책! ${victim.name} 추가 타격 ${bonus.toLocaleString()}`);
        skillEvents.push({
          skillId: 'scheme',
          skillName: '계책',
          icon: '策',
          generalId: null,
          generalName: '아군',
          trigger: 'attack',
          side: 'atk',
        });
      } else if (bestDefInt > bestAtkInt + 15 && Math.random() < 0.3 && alive(atk).length) {
        const victim = alive(atk).sort((a, b) => b.troops - a.troops)[0];
        const bonus = Math.floor(victim.troops * 0.035);
        victim.troops = Math.max(0, victim.troops - bonus);
        lines.push(`적 계책! ${victim.name} 추가 손실 ${bonus.toLocaleString()}`);
        skillEvents.push({
          skillId: 'scheme',
          skillName: '계책',
          icon: '策',
          generalId: null,
          generalName: '적',
          trigger: 'defend',
          side: 'def',
        });
      }

      const atkNow = atk.reduce((s, t) => s + Math.max(0, t.troops), 0);
      const defNow = def.reduce((s, t) => s + Math.max(0, t.troops), 0);

      turns.push({
        round,
        atk: atkNow,
        def: defNow,
        dmgToAtk: roundDmgAtk,
        dmgToDef: roundDmgDef,
        lines,
        skillEvents,
        atkTeams: atk.map((t) => ({ id: t.id, name: t.name, troops: t.troops, facing: t.facing })),
        defTeams: def.map((t) => ({ id: t.id, name: t.name, troops: t.troops, facing: t.facing })),
      });
      log.push(...lines);

      if (defNow < 900) {
        winner = 'atk';
        log.push(`${round}턴 만에 성문이 흔들린다!`);
        break;
      }
      if (atkNow < Math.max(400, atkStart * 0.18)) {
        winner = 'def';
        log.push('아군 피해가 커 퇴각을 명령한다…');
        break;
      }
    }

    const atkLeft = atk.reduce((s, t) => s + Math.max(0, t.troops), 0);
    const defLeft = def.reduce((s, t) => s + Math.max(0, t.troops), 0);

    if (!winner) {
      const atkRatio = atkLeft / (atkStart + 1);
      const defRatio = defLeft / (defStart + 1);
      if (defLeft < 900 || (atkRatio > defRatio && defLeft < atkLeft * 0.85)) {
        winner = 'atk';
        log.push('지구전 끝에 승기를 잡았다!');
      } else {
        winner = 'def';
        log.push('공성이 여의치 않아 철군한다.');
      }
    }

    return {
      turns,
      log,
      winner,
      atkLeft,
      defLeft,
      atkLoss: atkStart - atkLeft,
      defLoss: defStart - defLeft,
      atkTeamsFinal: atk,
      defTeamsFinal: def,
    };
  }

  /** 전투 후 장수/병력 정리 (UI에서 호출하는 안전한 공격 API) */
  attackCity(fromId, toId, troops, generalIds, opts = {}) {
    const from = this.state.cities[fromId];
    const to = this.state.cities[toId];
    if (from.owner !== this.state.playerFaction) return { ok: false, msg: '아군 성이 아닙니다.' };
    if (!this.isNeighbor(fromId, toId)) return { ok: false, msg: '인접하지 않습니다.' };
    if (to.owner === this.state.playerFaction) {
      return this.moveArmy(fromId, toId, troops, generalIds);
    }
    if (to.owner && this.areAllied(this.state.playerFaction, to.owner)) {
      return {
        ok: false,
        msg: `${this.factionInfo(to.owner)?.name || '동맹'}과(와) 동맹 중이므로 공격할 수 없습니다.`,
      };
    }
    if (troops < 500) return { ok: false, msg: '최소 500명.' };
    if (from.troops - troops < 500) return { ok: false, msg: '수비 500명 이상 잔류 필요.' };

    const form = this.normalizeAtkFormation(troops, generalIds, opts.teams);
    if (!form.ok) return form;
    const atkTeams = form.teams;

    const atkGens = generalIds.map((id) => this.getGeneral(id)).filter(Boolean);
    const defGens = this.generalsInCity(toId).filter((g) => {
      if (to.owner === 'neutral') return g.faction === 'free' || !FACTIONS[g.faction];
      return g.faction === to.owner;
    });
    const defStart = to.troops;
    const defTeams = this.buildDefaultDefTeams(defStart, defGens);

    const stance = opts.stance || 'ignore';
    let duel = null;
    let duelOffer = null;
    let duelMult = 1;
    const preLog = [];

    if (this.state.troopCapBuff) {
      preLog.push(
        `${this.state.troopCapBuff.name} 발동! 팀당 병력 상한 +${this.state.troopCapBuff.amount.toLocaleString()}`
      );
      this.state.troopCapBuff = null;
    }

    const atkD = opts.duelAtkId ? this.getGeneral(opts.duelAtkId) : null;
    const defD =
      this.getGeneral(opts.duelDefId) ||
      [...defGens].sort((a, b) => b.war - a.war)[0] ||
      null;

    if (atkD && defD && (stance === 'taunt' || stance === 'calm')) {
      duelOffer = this.evaluateDuelOffer(atkD, defD, stance);
      preLog.push(...duelOffer.log);
      if (duelOffer.accepted) {
        duel = this.resolveDuel(atkD, defD, duelOffer.stanceMods || {});
        duelMult = duel.powerMult;
        preLog.push(...duel.log);
        if (duel.winner === 'atk') {
          preLog.push(`일기토 승리로 사기가 치솟는다! (전력 ×${duel.powerMult})`);
        } else {
          const guarded = this.applyMoraleGuard(duel.powerMult, atkTeams, preLog);
          duelMult = guarded;
          if (guarded < 1) {
            preLog.push(`일기토 패배로 군심이 흔들린다… (전력 ×${guarded.toFixed(2)})`);
          }
        }
      } else {
        duelMult = this.applyMoraleGuard(duelOffer.moraleMult || 1, atkTeams, preLog);
      }
    } else if (atkD && stance === 'ignore') {
      duelOffer = this.evaluateDuelOffer(atkD, defD || atkD, 'ignore');
      preLog.push(...duelOffer.log);
    }

    const buff = this.state.battleBuff;
    const itemMult = buff?.mult || 1;
    if (buff) {
      preLog.push(`${buff.name} 발동! 공격 전력 ×${buff.mult}`);
      this.state.battleBuff = null;
    }
    const buffMult = itemMult * duelMult;

    const sim = this.simulateBattleTurns({
      atkTeams,
      defTeams,
      defense: to.defense,
      buffMult,
      fromName: CITIES[fromId].name,
      toName: CITIES[toId].name,
    });

    const log = [...preLog, ...sim.log];
    const winner = sim.winner;
    const atkLoss = sim.atkLoss;
    const defLoss = sim.defLoss;
    const survivors = Math.max(0, sim.atkLeft);

    from.troops -= troops;
    to.troops = Math.max(0, sim.defLeft);

    generalIds.forEach((gid) => {
      from.generalIds = from.generalIds.filter((id) => id !== gid);
    });

    let captured = false;
    const prevOwner = to.owner;
    if (winner === 'atk' && to.troops < 900) {
      to.owner = this.state.playerFaction;
      to.troops = survivors;
      to.gold = Math.floor(to.gold * 0.65);
      to.food = Math.floor(to.food * 0.65);
      to.governorId = null;
      captured = true;
      generalIds.forEach((gid) => {
        to.generalIds.push(gid);
        const g = this.getGeneral(gid);
        if (g) g.city = toId;
      });
      defGens.forEach((g) => {
        to.generalIds = to.generalIds.filter((id) => id !== g.id);
        if (g.faction === 'free') {
          to.generalIds.push(g.id);
          g.loyalty = Math.max(25, g.loyalty - 10);
        } else {
          const retreat = this.factionCities(prevOwner).find((id) => id !== toId);
          if (retreat && Math.random() > 0.35) {
            this.state.cities[retreat].generalIds.push(g.id);
            g.city = retreat;
            log.push(`${g.name}이(가) ${CITIES[retreat].name}(으)로 퇴각.`);
          } else {
            this.markCaptive(g, prevOwner);
            to.generalIds.push(g.id);
            log.push(`${g.name}을(를) 포로로 잡았다.`);
            if (this.factionInfo(prevOwner)?.ruler === g.name) {
              const relatedN = this.applyRulerAbsorbFavor(g, prevOwner);
              if (relatedN > 0) {
                log.push(
                  `${g.name}이(가) 포로가 되자 관련 장수 ${relatedN}명의 관심이 올랐다.`
                );
              }
            }
          }
        }
      });
      log.push(`★ ${CITIES[toId].name} 점령!`);
      this.addLog(`${CITIES[toId].name}을(를) 평정하였다.`);
      const loot = this.grantLoot(toId);
      if (loot) log.push(`전리품: ${loot.name}`);
      if (prevOwner && FACTIONS[prevOwner]) {
        const collapse = this.handleFactionCollapse(prevOwner, { absorbItems: true });
        if (collapse) log.push(collapse.msg);
      }
      this.autoAssignGovernors(this.state.playerFaction);
    } else {
      from.troops += survivors;
      to.troops = Math.max(to.troops, 500);
      generalIds.forEach((gid) => {
        from.generalIds.push(gid);
        const g = this.getGeneral(gid);
        if (g) g.city = fromId;
      });
      log.push(`잔여 병력 ${survivors.toLocaleString()}명 귀환. 적 잔여 ${to.troops.toLocaleString()}명.`);
    }

    return {
      ok: true,
      type: 'battle',
      winner,
      log,
      turns: sim.turns,
      atkLoss,
      defLoss,
      captured,
      fromId,
      toId,
      prevOwner,
      duel,
      duelOffer,
      atkStart: troops,
      defStart,
      atkTeams,
      defTeams,
      atkGens: atkGens.map((g) => g.name),
      defGens: defGens.map((g) => g.name),
      atkGenIds: atkGens.map((g) => g.id),
      defGenIds: defGens.map((g) => g.id),
    };
  }
}
