/** 삼국지 · 천하통일 — 게임 데이터 */

export const FACTIONS = {
  wei: {
    id: 'wei',
    name: '위',
    ruler: '조조',
    color: '#3d5a80',
    motto: '난세의 간웅, 천하를 품는다',
    desc: '중원의 강병과 명장으로 통일의 기반을 다진다.',
    startCities: ['luoyang', 'xuchang', 'ye', 'chenliu', 'henei'],
  },
  shu: {
    id: 'shu',
    name: '촉',
    ruler: '유비',
    color: '#2d6a4f',
    motto: '인의로 천하를 얻는다',
    desc: '의형제와 함께 서촉을 기반으로 한 왕도를 펼친다.',
    startCities: ['chengdu', 'hanzhong', 'jiangzhou', 'yongan'],
  },
  wu: {
    id: 'wu',
    name: '오',
    ruler: '손권',
    color: '#9b2226',
    motto: '강동의 호랑이, 수군으로 제패한다',
    desc: '양자강 일대를 장악하고 수군의 힘으로 북진한다.',
    startCities: ['jianye', 'wuchang', 'kuaiji', 'chaisang'],
  },
  hejin: {
    id: 'hejin',
    name: '하',
    ruler: '하진',
    color: '#8a6a3a',
    motto: '대장군, 조정을 지킨다',
    desc: '낙양의 외척으로 환관과 맞서며 한실을 보위한다.',
    startCities: [],
  },
  dongzhuo: {
    id: 'dongzhuo',
    name: '동',
    ruler: '동탁',
    color: '#5c3d2e',
    motto: '서량의 포악으로 천하를 겁준다',
    desc: '서량병을 앞세워 낙양·장안을 농단한다.',
    startCities: [],
  },
  yuanshao: {
    id: 'yuanshao',
    name: '원',
    ruler: '원소',
    color: '#4a6741',
    motto: '사세삼공, 북방의 맹주',
    desc: '기주를 기반으로 북방 제후를 아우른다.',
    startCities: [],
  },
  gongsunzan: {
    id: 'gongsunzan',
    name: '공손',
    ruler: '공손찬',
    color: '#3a6b6b',
    motto: '백마의종, 유주를 지킨다',
    desc: '북평을 거점으로 유주·변방을 호령한다.',
    startCities: [],
  },
  liubiao: {
    id: 'liubiao',
    name: '유표',
    ruler: '유표',
    color: '#6a5a7a',
    motto: '형주의 명사',
    desc: '양양을 중심으로 형주를 다스리며 난세를 관망한다.',
    startCities: [],
  },
};

/**
 * 선택 가능 시대 — 시작 연도·세력 영토·장수 소속 재배치
 * playable: 군주 선택 목록 (시대별)
 * factionMods: FACTIONS 위에 덮어씀 (name/ruler/startCities 등)
 * generalFaction / generalCity: 장수 id → 소속·주둔 성
 */
export const ERAS = {
  yellow_turban: {
    id: 'yellow_turban',
    name: '황건의 난',
    year: 184,
    month: 0,
    blurb: '황건적이 중원을 휩쓸고, 의병 영웅들이 깃발을 올린다.',
    playable: ['hejin', 'dongzhuo', 'wei', 'shu', 'wu'],
    factionMods: {
      hejin: {
        name: '하',
        ruler: '하진',
        motto: '대장군의 권세',
        desc: '낙양을 지키며 황건을 막고 조정을 붙든다.',
        startCities: ['luoyang', 'henei'],
      },
      dongzhuo: {
        name: '동',
        ruler: '동탁',
        motto: '서량의 호랑이',
        desc: '양주의 정예로 장안·농서를 틀어쥐고 중원을 노린다.',
        startCities: ['changan', 'tianshui', 'anding'],
      },
      wei: {
        name: '조',
        ruler: '조조',
        motto: '의병으로 난세를 막는다',
        desc: '진류를 기반으로 황건을 토벌하며 중원에 발을 디딘다.',
        startCities: ['chenliu', 'puyang'],
      },
      shu: {
        name: '유',
        ruler: '유비',
        motto: '인의로 백성을 지킨다',
        desc: '도원의 의형제가 신야 일대에서 세력을 키운다.',
        startCities: ['xinye'],
      },
      wu: {
        name: '손',
        ruler: '손견',
        motto: '강동의 호랑이',
        desc: '장사·형남을 다스리며 남방의 기틀을 다진다.',
        startCities: ['changsha', 'lingling', 'guiyang'],
      },
    },
    generalFaction: {
      hejin: 'hejin',
      dongzhuo: 'dongzhuo',
      lubu_hua: 'dongzhuo',
      liuru: 'dongzhuo',
      guosi: 'dongzhuo',
      zhugeliang: 'free',
      zhaoyun: 'free',
      huangzhong: 'free',
      machao: 'free',
      madai: 'free',
      pangtong: 'free',
      weiyan: 'free',
      fazheng: 'free',
      xushu: 'free',
      menghuo: 'free',
      zhurong: 'free',
      huangyueying: 'free',
      guanping: 'shu',
      guansuo: 'free',
      guanxing: 'free',
      zhangbao_shu: 'free',
      baosanniang: 'free',
      guanyinping: 'free',
      zhangxingcai: 'free',
      mayunlu: 'free',
      wangping: 'free',
      liaohua: 'free',
      masu: 'free',
      yangyi: 'free',
      feiyi: 'free',
      dongyun: 'free',
      huangquan: 'free',
      wuyi: 'free',
      zhouyu: 'wu',
      sunce: 'wu',
      lusu: 'free',
      luxun: 'free',
      lvmeng: 'free',
      ganing: 'free',
      simayi: 'free',
      guojia: 'wei',
      xunyu: 'wei',
      lvbu: 'free',
      yuanshao: 'free',
      gongsunzan: 'free',
      maliang: 'free',
      jianyong: 'shu',
      mizhu: 'shu',
      sunqian: 'shu',
      liyan: 'free',
      jiangwan: 'free',
      chendao: 'free',
      zhangyi: 'free',
      yanyan: 'free',
      liuba: 'free',
      mengda: 'free',
      machong: 'free',
      kanze: 'free',
      guyong: 'free',
      zhuran: 'free',
      zhuhuan: 'free',
      luhang: 'free',
      quanzong: 'free',
      ludai: 'free',
      jiangqin: 'free',
      caozhen: 'free',
      caoxiu: 'free',
      caozhang: 'free',
      caoang: 'wei',
      xiahouba: 'free',
      haozhao: 'free',
      caoshuang: 'free',
      lidian: 'wei',
      zangba: 'free',
      liru: 'dongzhuo',
      xuying: 'dongzhuo',
      wangyun: 'hejin',
      tianfeng: 'free',
      jushou: 'free',
      caimao: 'free',
      kuaiyue: 'free',
      wenpin: 'free',
      zhangren: 'free',
      taoqian: 'free',
    },
    generalCity: {
      hejin: 'luoyang',
      dongzhuo: 'changan',
      lubu_hua: 'anding',
      liru: 'changan',
      xuying: 'anding',
      wangyun: 'luoyang',
      caocao: 'chenliu',
      xiahoudun: 'chenliu',
      xiahouyuan: 'chenliu',
      lidian: 'chenliu',
      caoang: 'chenliu',
      liubei: 'xinye',
      guanyu: 'xinye',
      zhangfei: 'xinye',
      jianyong: 'xinye',
      mizhu: 'xinye',
      sunqian: 'xinye',
      sunjian: 'changsha',
      sunce: 'changsha',
      zhouyu: 'changsha',
    },
  },
  anti_dongzhuo: {
    id: 'anti_dongzhuo',
    name: '반동탁 연합',
    year: 190,
    month: 0,
    blurb: '동탁이 낙양을 농단하자 관동 제후가 창을 든다.',
    playable: ['dongzhuo', 'yuanshao', 'gongsunzan', 'wei', 'shu', 'wu'],
    factionMods: {
      dongzhuo: {
        name: '동',
        ruler: '동탁',
        motto: '천자를 끼고 제후를 호령한다',
        desc: '낙양·장안을 장악하고 서량병으로 관동을 압박한다.',
        startCities: ['luoyang', 'changan', 'anding', 'tianshui'],
      },
      yuanshao: {
        name: '원',
        ruler: '원소',
        motto: '반동탁의 맹주',
        desc: '기주의 힘으로 관동 연합을 이끌며 동탁을 친다.',
        startCities: ['ye', 'nanpi', 'henei'],
      },
      gongsunzan: {
        name: '공손',
        ruler: '공손찬',
        motto: '백마의종',
        desc: '유주를 지키며 북방의 기병을 자랑한다.',
        startCities: ['beiping', 'xiangping'],
      },
      wei: {
        name: '조',
        ruler: '조조',
        motto: '천자를 받들어 역적을 친다',
        desc: '산동의 세력을 모아 중원으로 진격한다.',
        startCities: ['chenliu', 'puyang', 'xuchang'],
      },
      shu: {
        name: '유',
        ruler: '유비',
        motto: '한실을 받든다',
        desc: '서주 일대에서 인의를 지키며 세력을 키운다.',
        startCities: ['xiapi', 'langya'],
      },
      wu: {
        name: '손',
        ruler: '손견',
        motto: '전장을 누빈다',
        desc: '장강 유역에서 동탁군과 맞서며 이름을 떨친다.',
        startCities: ['changsha', 'wuling', 'lingling'],
      },
    },
    generalFaction: {
      dongzhuo: 'dongzhuo',
      lvbu: 'dongzhuo',
      lubu_hua: 'dongzhuo',
      liuru: 'dongzhuo',
      guosi: 'dongzhuo',
      dongbai: 'dongzhuo',
      liru: 'dongzhuo',
      xuying: 'dongzhuo',
      yuanshao: 'yuanshao',
      yanliang: 'yuanshao',
      wenchou: 'yuanshao',
      tianfeng: 'yuanshao',
      jushou: 'yuanshao',
      shenpei: 'yuanshao',
      guotu: 'yuanshao',
      gaolan: 'yuanshao',
      gongsunzan: 'gongsunzan',
      zhaoyun: 'gongsunzan',
      zhugeliang: 'free',
      huangzhong: 'free',
      machao: 'free',
      sunce: 'wu',
      zhouyu: 'wu',
      simayi: 'free',
      hejin: 'free',
      taoqian: 'free',
      mizhu: 'shu',
      jianyong: 'shu',
      sunqian: 'shu',
      lidian: 'wei',
      caoang: 'wei',
      zangba: 'wei',
      caimao: 'liubiao',
      kuaiyue: 'liubiao',
      wenpin: 'liubiao',
      liubiao: 'liubiao',
    },
    generalCity: {
      caocao: 'chenliu',
      liubei: 'xiapi',
      guanyu: 'xiapi',
      zhangfei: 'xiapi',
      mizhu: 'xiapi',
      jianyong: 'xiapi',
      sunqian: 'xiapi',
      sunjian: 'changsha',
      dongzhuo: 'luoyang',
      lvbu: 'changan',
      liru: 'changan',
      yuanshao: 'ye',
      tianfeng: 'ye',
      jushou: 'ye',
      gongsunzan: 'beiping',
      zhaoyun: 'beiping',
      caimao: 'xiangyang',
      kuaiyue: 'xiangyang',
    },
  },
  guandu: {
    id: 'guandu',
    name: '관도 대전',
    year: 200,
    month: 0,
    blurb: '원소와 조조가 북방에서 맞붙고, 강동에는 손책이 일어선다.',
    playable: ['yuanshao', 'wei', 'shu', 'wu'],
    factionMods: {
      yuanshao: {
        name: '원',
        ruler: '원소',
        motto: '북방의 패자',
        desc: '업을 중심으로 기·청·유를 아우르며 조조와 승부를 본다.',
        startCities: ['ye', 'nanpi', 'beiping', 'jinyang'],
      },
      wei: {
        name: '조',
        ruler: '조조',
        motto: '중원을 움켜쥔다',
        desc: '허창에 황제를 모시고 북방 패권을 다툰다.',
        startCities: ['xuchang', 'luoyang', 'chenliu', 'henei', 'runan'],
      },
      shu: {
        name: '유',
        ruler: '유비',
        motto: '의지할 곳을 찾는다',
        desc: '형북을 떠돌며 인재를 모으고 재기를 노린다.',
        startCities: ['xinye'],
      },
      wu: {
        name: '손',
        ruler: '손책',
        motto: '소패왕',
        desc: '강동을 평정하고 수군의 기반을 다진다.',
        startCities: ['jianye', 'kuaiji', 'chaisang', 'wuchang'],
      },
    },
    generalFaction: {
      sunjian: 'wu',
      sunce: 'wu',
      sunquan: 'wu',
      zhouyu: 'wu',
      lusu: 'wu',
      taishici: 'wu',
      zhugeliang: 'free',
      zhaoyun: 'shu',
      yuanshao: 'yuanshao',
      yanliang: 'yuanshao',
      wenchou: 'yuanshao',
      tianfeng: 'yuanshao',
      jushou: 'yuanshao',
      shenpei: 'yuanshao',
      guotu: 'yuanshao',
      gaolan: 'yuanshao',
      lvbu: 'free',
      dongzhuo: 'free',
      gongsunzan: 'free',
      simayi: 'wei',
      lidian: 'wei',
      zangba: 'wei',
      jianyong: 'shu',
      mizhu: 'shu',
      sunqian: 'shu',
      caimao: 'liubiao',
      kuaiyue: 'liubiao',
      wenpin: 'liubiao',
      liubiao: 'liubiao',
    },
    generalCity: {
      caocao: 'xuchang',
      liubei: 'xinye',
      guanyu: 'xinye',
      zhangfei: 'xinye',
      zhaoyun: 'xinye',
      jianyong: 'xinye',
      mizhu: 'xinye',
      sunqian: 'xinye',
      sunce: 'jianye',
      sunquan: 'jianye',
      zhouyu: 'jianye',
      yuanshao: 'ye',
      yanliang: 'ye',
      wenchou: 'nanpi',
      tianfeng: 'ye',
      jushou: 'ye',
      caimao: 'xiangyang',
      kuaiyue: 'xiangyang',
    },
  },
  chibi: {
    id: 'chibi',
    name: '적벽 직전',
    year: 208,
    month: 0,
    blurb: '조조가 남하하고, 손·유가 장강에서 맞설 준비를 한다.',
    playable: ['liubiao', 'wei', 'shu', 'wu'],
    factionMods: {
      liubiao: {
        name: '유표',
        ruler: '유표',
        motto: '형주의 안정',
        desc: '양양에서 형주를 지키며 북풍을 관망한다.',
        startCities: ['xiangyang', 'jiangling', 'changsha'],
      },
      wei: {
        name: '조',
        ruler: '조조',
        motto: '천하를 평정한다',
        desc: '중원을 거의 손에 넣고 형주로 남하한다.',
        startCities: ['xuchang', 'luoyang', 'ye', 'chenliu', 'henei', 'wan', 'runan'],
      },
      shu: {
        name: '유',
        ruler: '유비',
        motto: '와룡을 얻다',
        desc: '제갈량을 맞이하고 형북에서 생사를 건다.',
        startCities: ['xinye', 'jiangxia'],
      },
      wu: {
        name: '손',
        ruler: '손권',
        motto: '강동을 지킨다',
        desc: '주유·노숙과 함께 수군으로 북군을 맞는다.',
        startCities: ['jianye', 'wuchang', 'kuaiji', 'chaisang', 'lujiang'],
      },
    },
    generalFaction: {
      zhugeliang: 'shu',
      zhaoyun: 'shu',
      sunce: 'wu',
      sunquan: 'wu',
      zhouyu: 'wu',
      lusu: 'wu',
      huangzhong: 'free',
      machao: 'free',
      liubiao: 'liubiao',
      yuanshao: 'free',
      dongzhuo: 'free',
    },
    generalCity: {
      caocao: 'xuchang',
      liubei: 'xinye',
      zhugeliang: 'xinye',
      sunquan: 'jianye',
      zhouyu: 'jianye',
      liubiao: 'xiangyang',
    },
  },
  three_kingdoms: {
    id: 'three_kingdoms',
    name: '삼국정립',
    year: 220,
    month: 0,
    blurb: '위·촉·오가 천하를 삼분하고 패권을 다툰다.',
    playable: ['wei', 'shu', 'wu'],
    factionMods: {
      wei: {
        name: '위',
        ruler: '조비',
        motto: '중원의 정통',
        desc: '조비가 위를 세우고 중원을 아우른다.',
        startCities: ['luoyang', 'xuchang', 'ye', 'chenliu', 'henei', 'changan', 'wan'],
      },
      shu: {
        name: '촉',
        ruler: '유비',
        motto: '한실을 잇는다',
        desc: '서촉을 기반으로 북벌을 준비한다.',
        startCities: ['chengdu', 'hanzhong', 'jiangzhou', 'yongan', 'jianning'],
      },
      wu: {
        name: '오',
        ruler: '손권',
        motto: '강동의 패자',
        desc: '장강을 지키며 형남과 교전한다.',
        startCities: ['jianye', 'wuchang', 'kuaiji', 'chaisang', 'changsha', 'jiangling'],
      },
    },
    generalFaction: {
      caocao: 'wei',
      caopi: 'wei',
      sunquan: 'wu',
      zhugeliang: 'shu',
      zhaoyun: 'shu',
      huangzhong: 'shu',
      machao: 'shu',
      zhouyu: 'wu',
    },
    generalCity: {
      caopi: 'ye',
      liubei: 'chengdu',
      zhugeliang: 'chengdu',
      sunquan: 'jianye',
    },
  },
  northern_exp: {
    id: 'northern_exp',
    name: '북벌의 시대',
    year: 228,
    month: 0,
    blurb: '제갈량이 북벌을 일으키고, 위·오도 세력을 다진다.',
    playable: ['wei', 'shu', 'wu'],
    factionMods: {
      wei: {
        name: '위',
        ruler: '조예',
        motto: '중원을 지킨다',
        desc: '사마의 등이 농서를 막으며 위를 지탱한다.',
        startCities: ['luoyang', 'xuchang', 'ye', 'chenliu', 'henei', 'changan', 'wan', 'tianshui'],
      },
      shu: {
        name: '촉',
        ruler: '유선',
        motto: '승상의 북벌',
        desc: '제갈량의 지휘 아래 한중에서 북진한다.',
        startCities: ['chengdu', 'hanzhong', 'jiangzhou', 'yongan', 'jianning', 'wudu'],
      },
      wu: {
        name: '오',
        ruler: '손권',
        motto: '동남의 패업',
        desc: '합비·형남을 넘보며 위를 견제한다.',
        startCities: ['jianye', 'wuchang', 'kuaiji', 'chaisang', 'changsha', 'jiangling', 'hefei'],
      },
    },
    generalFaction: {
      caopi: 'wei',
      simayi: 'wei',
      zhugeliang: 'shu',
      jiangwei: 'shu',
      zhaoyun: 'shu',
      liushan: 'shu',
      sunquan: 'wu',
      luxun: 'wu',
    },
    generalCity: {
      simayi: 'changan',
      zhugeliang: 'hanzhong',
      jiangwei: 'hanzhong',
      liushan: 'chengdu',
      sunquan: 'jianye',
    },
  },
};

export const DEFAULT_ERA = 'three_kingdoms';

export function getEra(eraId) {
  return ERAS[eraId] || ERAS[DEFAULT_ERA];
}

/** 시대가 반영된 세력 정보 */
export function resolveFaction(factionId, eraId = DEFAULT_ERA) {
  const base = FACTIONS[factionId];
  if (!base) return null;
  const mod = getEra(eraId).factionMods?.[factionId] || {};
  return { ...base, ...mod, id: factionId, color: mod.color || base.color };
}

/** 해당 시대에 군주로 고를 수 있는 세력 id 목록 */
export function eraPlayableFactions(eraId = DEFAULT_ERA) {
  const era = getEra(eraId);
  if (era.playable?.length) {
    return era.playable.filter((fid) => {
      const f = resolveFaction(fid, eraId);
      return f && (f.startCities || []).length > 0;
    });
  }
  return Object.keys(FACTIONS).filter((fid) => (resolveFaction(fid, eraId).startCities || []).length > 0);
}

export const CITIES = {
  // 북방
  ye: { id: 'ye', name: '업', x: 200, y: 72, neighbors: ['luoyang', 'jinyang', 'beiping', 'nanpi', 'henei', 'xuchang'], farm: 72, commerce: 68, defense: 62 },
  beiping: { id: 'beiping', name: '북평', x: 255, y: 48, neighbors: ['ye', 'xiangping', 'nanpi'], farm: 45, commerce: 42, defense: 55 },
  xiangping: { id: 'xiangping', name: '양평', x: 310, y: 62, neighbors: ['beiping'], farm: 35, commerce: 32, defense: 52 },
  nanpi: { id: 'nanpi', name: '남피', x: 230, y: 55, neighbors: ['ye', 'beiping', 'puyang'], farm: 55, commerce: 50, defense: 48 },
  jinyang: { id: 'jinyang', name: '진양', x: 145, y: 62, neighbors: ['ye', 'changan', 'henei'], farm: 52, commerce: 42, defense: 58 },
  henei: { id: 'henei', name: '하내', x: 175, y: 95, neighbors: ['ye', 'jinyang', 'luoyang'], farm: 60, commerce: 55, defense: 55 },
  // 중원
  luoyang: { id: 'luoyang', name: '낙양', x: 175, y: 130, neighbors: ['ye', 'xuchang', 'changan', 'wan', 'henei', 'chenliu'], farm: 82, commerce: 88, defense: 72 },
  xuchang: { id: 'xuchang', name: '허창', x: 218, y: 148, neighbors: ['luoyang', 'ye', 'shouchun', 'wan', 'chenliu', 'runan'], farm: 78, commerce: 72, defense: 58 },
  chenliu: { id: 'chenliu', name: '진류', x: 200, y: 118, neighbors: ['luoyang', 'xuchang', 'puyang'], farm: 68, commerce: 62, defense: 50 },
  puyang: { id: 'puyang', name: '복양', x: 235, y: 100, neighbors: ['nanpi', 'chenliu', 'xiapi'], farm: 62, commerce: 58, defense: 52 },
  runan: { id: 'runan', name: '여남', x: 240, y: 175, neighbors: ['xuchang', 'shouchun', 'xinye'], farm: 70, commerce: 55, defense: 48 },
  changan: { id: 'changan', name: '장안', x: 105, y: 138, neighbors: ['luoyang', 'jinyang', 'hanzhong', 'tianshui', 'anding'], farm: 68, commerce: 78, defense: 78 },
  tianshui: { id: 'tianshui', name: '천수', x: 48, y: 125, neighbors: ['changan', 'anding', 'wudu'], farm: 42, commerce: 38, defense: 52 },
  anding: { id: 'anding', name: '안정', x: 70, y: 100, neighbors: ['changan', 'tianshui'], farm: 38, commerce: 35, defense: 55 },
  wan: { id: 'wan', name: '완', x: 190, y: 195, neighbors: ['luoyang', 'xuchang', 'xiangyang', 'hanzhong', 'xinye'], farm: 62, commerce: 58, defense: 52 },
  xinye: { id: 'xinye', name: '신야', x: 215, y: 215, neighbors: ['wan', 'xiangyang', 'runan'], farm: 58, commerce: 50, defense: 45 },
  // 형주·회남
  xiangyang: { id: 'xiangyang', name: '양양', x: 205, y: 245, neighbors: ['wan', 'jiangling', 'shouchun', 'xinye', 'jiangxia'], farm: 72, commerce: 68, defense: 68 },
  shouchun: { id: 'shouchun', name: '수춘', x: 268, y: 188, neighbors: ['xuchang', 'xiangyang', 'jianye', 'runan', 'hefei', 'xiapi'], farm: 66, commerce: 62, defense: 58 },
  hefei: { id: 'hefei', name: '합비', x: 278, y: 220, neighbors: ['shouchun', 'jianye', 'lujiang'], farm: 55, commerce: 52, defense: 70 },
  lujiang: { id: 'lujiang', name: '여강', x: 285, y: 250, neighbors: ['hefei', 'jianye', 'chaisang'], farm: 58, commerce: 55, defense: 50 },
  xiapi: { id: 'xiapi', name: '하비', x: 295, y: 155, neighbors: ['puyang', 'shouchun', 'xuzhou'], farm: 60, commerce: 58, defense: 55 },
  xuzhou: { id: 'xuzhou', name: '서주', x: 320, y: 140, neighbors: ['xiapi', 'langya'], farm: 65, commerce: 60, defense: 52 },
  langya: { id: 'langya', name: '낭야', x: 335, y: 115, neighbors: ['xuzhou'], farm: 50, commerce: 48, defense: 48 },
  // 서촉
  hanzhong: { id: 'hanzhong', name: '한중', x: 95, y: 210, neighbors: ['changan', 'wan', 'chengdu', 'wudu'], farm: 58, commerce: 48, defense: 82 },
  wudu: { id: 'wudu', name: '무도', x: 55, y: 185, neighbors: ['tianshui', 'hanzhong', 'chengdu'], farm: 40, commerce: 35, defense: 60 },
  chengdu: { id: 'chengdu', name: '성도', x: 65, y: 295, neighbors: ['hanzhong', 'jiangzhou', 'yongan', 'wudu', 'jianning'], farm: 88, commerce: 72, defense: 72 },
  jiangzhou: { id: 'jiangzhou', name: '강주', x: 125, y: 315, neighbors: ['chengdu', 'jiangling', 'yongan'], farm: 62, commerce: 58, defense: 52 },
  yongan: { id: 'yongan', name: '영안', x: 140, y: 275, neighbors: ['chengdu', 'jiangzhou', 'jiangling', 'yiling'], farm: 52, commerce: 48, defense: 62 },
  jianning: { id: 'jianning', name: '건녕', x: 55, y: 360, neighbors: ['chengdu'], farm: 45, commerce: 40, defense: 55 },
  // 형남·강동
  jiangling: { id: 'jiangling', name: '강릉', x: 190, y: 295, neighbors: ['xiangyang', 'jiangzhou', 'yongan', 'wuchang', 'yiling', 'jiangxia'], farm: 72, commerce: 78, defense: 62 },
  yiling: { id: 'yiling', name: '이릉', x: 165, y: 305, neighbors: ['yongan', 'jiangling', 'wuling'], farm: 48, commerce: 45, defense: 58 },
  jiangxia: { id: 'jiangxia', name: '강하', x: 230, y: 275, neighbors: ['xiangyang', 'jiangling', 'wuchang', 'chaisang'], farm: 60, commerce: 65, defense: 55 },
  wuchang: { id: 'wuchang', name: '무창', x: 248, y: 305, neighbors: ['jiangling', 'jianye', 'changsha', 'jiangxia', 'chaisang'], farm: 68, commerce: 72, defense: 58 },
  chaisang: { id: 'chaisang', name: '시상', x: 268, y: 285, neighbors: ['wuchang', 'jiangxia', 'lujiang', 'jianye'], farm: 62, commerce: 70, defense: 55 },
  jianye: { id: 'jianye', name: '건업', x: 300, y: 265, neighbors: ['shouchun', 'wuchang', 'kuaiji', 'hefei', 'lujiang', 'chaisang'], farm: 72, commerce: 92, defense: 68 },
  kuaiji: { id: 'kuaiji', name: '회계', x: 318, y: 335, neighbors: ['jianye', 'changsha'], farm: 58, commerce: 62, defense: 48 },
  changsha: { id: 'changsha', name: '장사', x: 225, y: 360, neighbors: ['wuchang', 'kuaiji', 'lingling', 'guiyang', 'wuling'], farm: 65, commerce: 55, defense: 48 },
  lingling: { id: 'lingling', name: '영릉', x: 200, y: 395, neighbors: ['changsha', 'guiyang', 'wuling'], farm: 55, commerce: 45, defense: 45 },
  guiyang: { id: 'guiyang', name: '계양', x: 245, y: 400, neighbors: ['changsha', 'lingling'], farm: 50, commerce: 48, defense: 42 },
  wuling: { id: 'wuling', name: '무릉', x: 175, y: 350, neighbors: ['changsha', 'lingling', 'yiling'], farm: 52, commerce: 42, defense: 50 },
};

/** 장수: lea(통솔) war(무력) int(지력) pol(정치) cha(매력) */
export const GENERALS = [
  // —— 위 ——
  { id: 'caocao', name: '조조', faction: 'wei', lea: 96, war: 72, int: 96, pol: 94, cha: 92, city: 'xuchang' },
  { id: 'xiahoudun', name: '하후돈', faction: 'wei', lea: 88, war: 90, int: 60, pol: 45, cha: 70, city: 'xuchang' },
  { id: 'xiahouyuan', name: '하후연', faction: 'wei', lea: 86, war: 91, int: 55, pol: 40, cha: 68, city: 'xuchang' },
  { id: 'dianwei', name: '전위', faction: 'wei', lea: 70, war: 98, int: 35, pol: 20, cha: 50, city: 'xuchang' },
  { id: 'xuchu', name: '허저', faction: 'wei', lea: 72, war: 97, int: 30, pol: 25, cha: 55, city: 'ye' },
  { id: 'zhangliao', name: '장료', faction: 'wei', lea: 92, war: 91, int: 78, pol: 55, cha: 75, city: 'ye' },
  { id: 'zhanghe', name: '장합', faction: 'wei', lea: 88, war: 90, int: 80, pol: 60, cha: 72, city: 'ye' },
  { id: 'xuhuang', name: '서황', faction: 'wei', lea: 90, war: 89, int: 70, pol: 50, cha: 68, city: 'luoyang' },
  { id: 'yuejin', name: '악진', faction: 'wei', lea: 84, war: 86, int: 55, pol: 40, cha: 60, city: 'ye' },
  { id: 'yujin', name: '우금', faction: 'wei', lea: 85, war: 82, int: 60, pol: 50, cha: 55, city: 'chenliu' },
  { id: 'caoren', name: '조인', faction: 'wei', lea: 88, war: 85, int: 65, pol: 55, cha: 70, city: 'luoyang' },
  { id: 'caohong', name: '조홍', faction: 'wei', lea: 80, war: 84, int: 50, pol: 45, cha: 62, city: 'chenliu' },
  { id: 'caochun', name: '조순', faction: 'wei', lea: 78, war: 83, int: 48, pol: 40, cha: 60, city: 'xuchang' },
  { id: 'caopi', name: '조비', faction: 'wei', lea: 75, war: 55, int: 85, pol: 88, cha: 78, city: 'ye' },
  { id: 'caorui', name: '조예', faction: 'wei', lea: 72, war: 48, int: 84, pol: 90, cha: 78, city: 'luoyang' },
  { id: 'caozhi', name: '조식', faction: 'wei', lea: 40, war: 30, int: 90, pol: 70, cha: 85, city: 'ye' },
  { id: 'xunyu', name: '순욱', faction: 'wei', lea: 55, war: 20, int: 97, pol: 95, cha: 80, city: 'luoyang' },
  { id: 'xunyou', name: '순유', faction: 'wei', lea: 58, war: 25, int: 95, pol: 88, cha: 70, city: 'luoyang' },
  { id: 'guojia', name: '곽가', faction: 'wei', lea: 50, war: 25, int: 98, pol: 70, cha: 72, city: 'xuchang' },
  { id: 'jiaxu', name: '가후', faction: 'wei', lea: 60, war: 30, int: 97, pol: 80, cha: 55, city: 'xuchang' },
  { id: 'chengyu', name: '정욱', faction: 'wei', lea: 62, war: 35, int: 92, pol: 85, cha: 60, city: 'xuchang' },
  { id: 'manchong', name: '만총', faction: 'wei', lea: 70, war: 55, int: 88, pol: 82, cha: 70, city: 'chenliu' },
  { id: 'simayi', name: '사마의', faction: 'wei', lea: 94, war: 55, int: 98, pol: 90, cha: 70, city: 'luoyang' },
  { id: 'simashi', name: '사마사', faction: 'wei', lea: 86, war: 60, int: 90, pol: 85, cha: 65, city: 'henei' },
  { id: 'simazhao', name: '사마소', faction: 'wei', lea: 84, war: 55, int: 88, pol: 88, cha: 68, city: 'luoyang' },
  { id: 'dengai', name: '등애', faction: 'wei', lea: 90, war: 78, int: 92, pol: 75, cha: 70, city: 'henei' },
  { id: 'zhonghui', name: '종회', faction: 'wei', lea: 85, war: 70, int: 94, pol: 70, cha: 55, city: 'luoyang' },
  { id: 'liuye', name: '유엽', faction: 'wei', lea: 55, war: 25, int: 93, pol: 80, cha: 65, city: 'xuchang' },
  { id: 'zhangchunhua', name: '장춘화', faction: 'wei', lea: 45, war: 40, int: 85, pol: 80, cha: 78, city: 'henei' },
  { id: 'pangde', name: '방덕', faction: 'wei', lea: 84, war: 93, int: 60, pol: 40, cha: 70, city: 'luoyang' },
  { id: 'guohuai', name: '곽회', faction: 'wei', lea: 86, war: 80, int: 78, pol: 65, cha: 68, city: 'chenliu' },
  { id: 'bianshi', name: '변씨', faction: 'wei', lea: 35, war: 20, int: 78, pol: 88, cha: 90, city: 'xuchang' },
  { id: 'guohuanghou', name: '곽황후', faction: 'wei', lea: 30, war: 18, int: 82, pol: 85, cha: 86, city: 'ye' },
  { id: 'wangyi', name: '왕이', faction: 'wei', lea: 82, war: 88, int: 70, pol: 55, cha: 72, city: 'changan' },
  { id: 'xinxianying', name: '신헌영', faction: 'wei', lea: 40, war: 25, int: 92, pol: 88, cha: 80, city: 'luoyang' },
  { id: 'lidian', name: '이전', faction: 'wei', lea: 84, war: 78, int: 82, pol: 70, cha: 72, city: 'chenliu' },
  { id: 'caozhen', name: '조진', faction: 'wei', lea: 88, war: 82, int: 72, pol: 68, cha: 75, city: 'xuchang' },
  { id: 'caoxiu', name: '조휴', faction: 'wei', lea: 86, war: 84, int: 70, pol: 62, cha: 72, city: 'ye' },
  { id: 'caozhang', name: '조창', faction: 'wei', lea: 80, war: 92, int: 42, pol: 35, cha: 68, city: 'ye' },
  { id: 'caoang', name: '조앙', faction: 'wei', lea: 72, war: 78, int: 55, pol: 48, cha: 70, city: 'xuchang' },
  { id: 'xiahouba', name: '하후패', faction: 'wei', lea: 82, war: 86, int: 68, pol: 55, cha: 70, city: 'changan' },
  { id: 'haozhao', name: '학소', faction: 'wei', lea: 90, war: 80, int: 78, pol: 65, cha: 72, city: 'changan' },
  { id: 'zangba', name: '장패', faction: 'wei', lea: 85, war: 88, int: 60, pol: 50, cha: 62, city: 'puyang' },
  { id: 'chenqun', name: '진군', faction: 'wei', lea: 55, war: 25, int: 90, pol: 96, cha: 78, city: 'luoyang' },
  { id: 'huaxin', name: '화흠', faction: 'wei', lea: 50, war: 30, int: 88, pol: 92, cha: 70, city: 'luoyang' },
  { id: 'wanglang', name: '왕랑', faction: 'wei', lea: 48, war: 28, int: 86, pol: 90, cha: 72, city: 'xuchang' },
  { id: 'caoshuang', name: '조상', faction: 'wei', lea: 70, war: 55, int: 62, pol: 68, cha: 58, city: 'luoyang' },
  // —— 촉 ——
  { id: 'liubei', name: '유비', faction: 'shu', lea: 80, war: 72, int: 78, pol: 85, cha: 99, city: 'chengdu' },
  { id: 'guanyu', name: '관우', faction: 'shu', lea: 95, war: 97, int: 80, pol: 60, cha: 92, city: 'chengdu' },
  { id: 'zhangfei', name: '장비', faction: 'shu', lea: 85, war: 98, int: 40, pol: 30, cha: 65, city: 'chengdu' },
  { id: 'zhugeliang', name: '제갈량', faction: 'shu', lea: 92, war: 40, int: 100, pol: 98, cha: 88, city: 'chengdu' },
  { id: 'zhaoyun', name: '조운', faction: 'shu', lea: 90, war: 96, int: 75, pol: 55, cha: 85, city: 'hanzhong' },
  { id: 'huangzhong', name: '황충', faction: 'shu', lea: 86, war: 94, int: 60, pol: 40, cha: 70, city: 'hanzhong' },
  { id: 'machao', name: '마초', faction: 'shu', lea: 88, war: 95, int: 55, pol: 35, cha: 78, city: 'jiangzhou' },
  { id: 'pangtong', name: '방통', faction: 'shu', lea: 70, war: 35, int: 96, pol: 80, cha: 65, city: 'jiangzhou' },
  { id: 'weiyan', name: '위연', faction: 'shu', lea: 87, war: 92, int: 65, pol: 40, cha: 55, city: 'hanzhong' },
  { id: 'jiangwei', name: '강유', faction: 'shu', lea: 90, war: 88, int: 92, pol: 70, cha: 80, city: 'chengdu' },
  { id: 'fazheng', name: '법정', faction: 'shu', lea: 65, war: 40, int: 94, pol: 75, cha: 60, city: 'chengdu' },
  { id: 'xushu', name: '서서', faction: 'shu', lea: 70, war: 45, int: 93, pol: 80, cha: 75, city: 'hanzhong' },
  { id: 'madai', name: '마대', faction: 'shu', lea: 78, war: 86, int: 55, pol: 40, cha: 65, city: 'jiangzhou' },
  { id: 'guanping', name: '관평', faction: 'shu', lea: 75, war: 82, int: 60, pol: 45, cha: 70, city: 'chengdu' },
  { id: 'guansuo', name: '관색', faction: 'shu', lea: 72, war: 84, int: 55, pol: 40, cha: 72, city: 'yongan' },
  { id: 'guanxing', name: '관흥', faction: 'shu', lea: 74, war: 85, int: 58, pol: 42, cha: 70, city: 'chengdu' },
  { id: 'zhangbao_shu', name: '장포', faction: 'shu', lea: 76, war: 88, int: 50, pol: 35, cha: 65, city: 'jiangzhou' },
  { id: 'liushan', name: '유선', faction: 'shu', lea: 40, war: 25, int: 45, pol: 55, cha: 60, city: 'chengdu' },
  { id: 'liufeng', name: '유봉', faction: 'shu', lea: 78, war: 80, int: 55, pol: 45, cha: 58, city: 'hanzhong' },
  { id: 'menghuo', name: '맹획', faction: 'shu', lea: 80, war: 88, int: 50, pol: 40, cha: 75, city: 'yongan' },
  { id: 'zhurong', name: '축융', faction: 'shu', lea: 70, war: 90, int: 45, pol: 30, cha: 72, city: 'jiangzhou' },
  { id: 'huangyueying', name: '황월영', faction: 'shu', lea: 40, war: 25, int: 94, pol: 80, cha: 85, city: 'chengdu' },
  { id: 'ganshi', name: '감부인', faction: 'shu', lea: 35, war: 25, int: 72, pol: 75, cha: 88, city: 'chengdu' },
  { id: 'mishi', name: '미부인', faction: 'shu', lea: 28, war: 20, int: 70, pol: 78, cha: 90, city: 'chengdu' },
  { id: 'baosanniang', name: '포삼낭', faction: 'shu', lea: 72, war: 86, int: 55, pol: 40, cha: 78, city: 'yongan' },
  { id: 'guanyinping', name: '관은병', faction: 'shu', lea: 68, war: 84, int: 60, pol: 45, cha: 80, city: 'chengdu' },
  { id: 'zhangxingcai', name: '장성채', faction: 'shu', lea: 70, war: 85, int: 58, pol: 42, cha: 82, city: 'jiangzhou' },
  { id: 'mayunlu', name: '마운록', faction: 'shu', lea: 75, war: 88, int: 55, pol: 40, cha: 85, city: 'jiangzhou' },
  { id: 'wangping', name: '왕평', faction: 'shu', lea: 84, war: 78, int: 75, pol: 60, cha: 65, city: 'hanzhong' },
  { id: 'liaohua', name: '요화', faction: 'shu', lea: 75, war: 80, int: 55, pol: 45, cha: 60, city: 'yongan' },
  { id: 'masu', name: '마속', faction: 'shu', lea: 65, war: 50, int: 88, pol: 60, cha: 55, city: 'chengdu' },
  { id: 'yangyi', name: '양의', faction: 'shu', lea: 55, war: 30, int: 82, pol: 75, cha: 45, city: 'chengdu' },
  { id: 'feiyi', name: '비의', faction: 'shu', lea: 60, war: 35, int: 88, pol: 92, cha: 80, city: 'chengdu' },
  { id: 'dongyun', name: '동윤', faction: 'shu', lea: 50, war: 25, int: 85, pol: 90, cha: 78, city: 'chengdu' },
  { id: 'huangquan', name: '황권', faction: 'shu', lea: 72, war: 60, int: 80, pol: 75, cha: 65, city: 'jiangzhou' },
  { id: 'wuyi', name: '오의', faction: 'shu', lea: 76, war: 78, int: 60, pol: 55, cha: 62, city: 'chengdu' },
  { id: 'maliang', name: '마량', faction: 'shu', lea: 58, war: 30, int: 92, pol: 85, cha: 80, city: 'chengdu' },
  { id: 'jianyong', name: '간옹', faction: 'shu', lea: 45, war: 25, int: 82, pol: 78, cha: 92, city: 'chengdu' },
  { id: 'mizhu', name: '미축', faction: 'shu', lea: 50, war: 30, int: 75, pol: 88, cha: 85, city: 'hanzhong' },
  { id: 'sunqian', name: '손건', faction: 'shu', lea: 48, war: 28, int: 80, pol: 86, cha: 82, city: 'chengdu' },
  { id: 'liyan', name: '이엄', faction: 'shu', lea: 80, war: 72, int: 78, pol: 70, cha: 55, city: 'yongan' },
  { id: 'jiangwan', name: '장완', faction: 'shu', lea: 70, war: 45, int: 90, pol: 94, cha: 82, city: 'chengdu' },
  { id: 'chendao', name: '진도', faction: 'shu', lea: 84, war: 90, int: 65, pol: 50, cha: 72, city: 'hanzhong' },
  { id: 'zhangyi', name: '장익', faction: 'shu', lea: 82, war: 80, int: 72, pol: 65, cha: 68, city: 'jiangzhou' },
  { id: 'yanyan', name: '엄안', faction: 'shu', lea: 80, war: 88, int: 60, pol: 50, cha: 70, city: 'jiangzhou' },
  { id: 'liuba', name: '유파', faction: 'shu', lea: 55, war: 30, int: 88, pol: 90, cha: 70, city: 'chengdu' },
  { id: 'mengda', name: '맹달', faction: 'shu', lea: 78, war: 75, int: 72, pol: 60, cha: 58, city: 'hanzhong' },
  { id: 'machong', name: '마충', faction: 'shu', lea: 80, war: 84, int: 58, pol: 48, cha: 65, city: 'yongan' },
  // —— 오 ——
  { id: 'sunquan', name: '손권', faction: 'wu', lea: 84, war: 65, int: 85, pol: 90, cha: 88, city: 'jianye' },
  { id: 'sunce', name: '손책', faction: 'wu', lea: 92, war: 94, int: 70, pol: 55, cha: 90, city: 'kuaiji' },
  { id: 'sunjian', name: '손견', faction: 'wu', lea: 90, war: 92, int: 70, pol: 60, cha: 85, city: 'chaisang' },
  { id: 'zhouyu', name: '주유', faction: 'wu', lea: 95, war: 75, int: 97, pol: 80, cha: 92, city: 'jianye' },
  { id: 'lvmeng', name: '여몽', faction: 'wu', lea: 90, war: 85, int: 88, pol: 70, cha: 75, city: 'wuchang' },
  { id: 'luxun', name: '육손', faction: 'wu', lea: 93, war: 55, int: 96, pol: 85, cha: 82, city: 'jianye' },
  { id: 'ganing', name: '감녕', faction: 'wu', lea: 82, war: 93, int: 55, pol: 30, cha: 70, city: 'wuchang' },
  { id: 'taishici', name: '태사자', faction: 'wu', lea: 86, war: 94, int: 65, pol: 40, cha: 80, city: 'kuaiji' },
  { id: 'huanggai', name: '황개', faction: 'wu', lea: 80, war: 88, int: 60, pol: 45, cha: 72, city: 'chaisang' },
  { id: 'lusu', name: '노숙', faction: 'wu', lea: 75, war: 40, int: 92, pol: 90, cha: 88, city: 'jianye' },
  { id: 'zhugejin', name: '제갈근', faction: 'wu', lea: 60, war: 30, int: 85, pol: 88, cha: 80, city: 'jianye' },
  { id: 'chengpu', name: '정보', faction: 'wu', lea: 82, war: 84, int: 65, pol: 55, cha: 70, city: 'wuchang' },
  { id: 'handang', name: '한당', faction: 'wu', lea: 78, war: 85, int: 55, pol: 40, cha: 65, city: 'kuaiji' },
  { id: 'zhoutai', name: '주태', faction: 'wu', lea: 80, war: 90, int: 45, pol: 30, cha: 68, city: 'jianye' },
  { id: 'buzhi', name: '보즐', faction: 'wu', lea: 55, war: 25, int: 88, pol: 90, cha: 75, city: 'kuaiji' },
  { id: 'lingtong', name: '능통', faction: 'wu', lea: 80, war: 88, int: 60, pol: 45, cha: 72, city: 'chaisang' },
  { id: 'lingcao', name: '능조', faction: 'wu', lea: 75, war: 86, int: 50, pol: 35, cha: 65, city: 'chaisang' },
  { id: 'xusheng', name: '서성', faction: 'wu', lea: 84, war: 87, int: 65, pol: 50, cha: 68, city: 'jianye' },
  { id: 'dingfeng', name: '정봉', faction: 'wu', lea: 82, war: 89, int: 70, pol: 55, cha: 65, city: 'jianye' },
  { id: 'panzhang', name: '반장', faction: 'wu', lea: 76, war: 85, int: 50, pol: 35, cha: 45, city: 'wuchang' },
  { id: 'zhugejin_ke', name: '제갈각', faction: 'wu', lea: 78, war: 45, int: 92, pol: 80, cha: 70, city: 'jianye' },
  { id: 'lufan', name: '여범', faction: 'wu', lea: 70, war: 50, int: 85, pol: 88, cha: 75, city: 'jianye' },
  { id: 'zhangzhao', name: '장소', faction: 'wu', lea: 50, war: 20, int: 90, pol: 95, cha: 78, city: 'jianye' },
  { id: 'zhanghong', name: '장굉', faction: 'wu', lea: 48, war: 18, int: 88, pol: 92, cha: 75, city: 'kuaiji' },
  { id: 'sunshangxiang', name: '손상향', faction: 'wu', lea: 70, war: 82, int: 65, pol: 55, cha: 88, city: 'jianye' },
  { id: 'daqiao', name: '대교', faction: 'wu', lea: 25, war: 15, int: 70, pol: 55, cha: 95, city: 'chaisang' },
  { id: 'xiaoqiao', name: '소교', faction: 'wu', lea: 22, war: 12, int: 68, pol: 50, cha: 96, city: 'jianye' },
  { id: 'wuguotai', name: '오국태', faction: 'wu', lea: 45, war: 25, int: 80, pol: 90, cha: 88, city: 'jianye' },
  { id: 'bulianshi', name: '보연사', faction: 'wu', lea: 40, war: 35, int: 78, pol: 82, cha: 92, city: 'jianye' },
  { id: 'sunluyu', name: '손노육', faction: 'wu', lea: 55, war: 48, int: 72, pol: 70, cha: 85, city: 'kuaiji' },
  { id: 'kanze', name: '감택', faction: 'wu', lea: 55, war: 30, int: 90, pol: 85, cha: 78, city: 'jianye' },
  { id: 'guyong', name: '고옹', faction: 'wu', lea: 52, war: 25, int: 88, pol: 95, cha: 80, city: 'jianye' },
  { id: 'zhuran', name: '주연', faction: 'wu', lea: 86, war: 82, int: 75, pol: 70, cha: 72, city: 'wuchang' },
  { id: 'zhuhuan', name: '주환', faction: 'wu', lea: 84, war: 88, int: 70, pol: 55, cha: 68, city: 'chaisang' },
  { id: 'luhang', name: '육항', faction: 'wu', lea: 90, war: 72, int: 94, pol: 88, cha: 85, city: 'jianye' },
  { id: 'quanzong', name: '전종', faction: 'wu', lea: 82, war: 80, int: 68, pol: 72, cha: 70, city: 'kuaiji' },
  { id: 'zhuzhi', name: '주치', faction: 'wu', lea: 78, war: 80, int: 65, pol: 60, cha: 72, city: 'kuaiji' },
  { id: 'dongxi', name: '동습', faction: 'wu', lea: 76, war: 85, int: 55, pol: 40, cha: 65, city: 'chaisang' },
  { id: 'ludai', name: '여대', faction: 'wu', lea: 80, war: 70, int: 82, pol: 88, cha: 75, city: 'jianye' },
  { id: 'jiangqin', name: '장흠', faction: 'wu', lea: 80, war: 86, int: 58, pol: 45, cha: 68, city: 'wuchang' },
  // —— 재야 / 기타 ——
  { id: 'lvbu', name: '여포', faction: 'free', lea: 90, war: 100, int: 35, pol: 20, cha: 55, city: 'xiapi' },
  { id: 'diaochan', name: '초선', faction: 'free', lea: 20, war: 15, int: 70, pol: 55, cha: 98, city: 'changan' },
  { id: 'zhangjiao', name: '장각', faction: 'free', lea: 75, war: 40, int: 85, pol: 50, cha: 90, city: 'wan' },
  { id: 'zhangbao', name: '장보', faction: 'free', lea: 70, war: 75, int: 70, pol: 40, cha: 65, city: 'runan' },
  { id: 'zhangliang', name: '장량', faction: 'free', lea: 68, war: 78, int: 65, pol: 35, cha: 60, city: 'jinyang' },
  { id: 'yuanshao', name: '원소', faction: 'free', lea: 78, war: 55, int: 70, pol: 75, cha: 80, city: 'nanpi' },
  { id: 'yuanshu', name: '원술', faction: 'free', lea: 70, war: 50, int: 60, pol: 55, cha: 50, city: 'shouchun' },
  { id: 'yanliang', name: '안량', faction: 'free', lea: 80, war: 92, int: 40, pol: 25, cha: 55, city: 'nanpi' },
  { id: 'wenchou', name: '문추', faction: 'free', lea: 78, war: 91, int: 35, pol: 20, cha: 50, city: 'beiping' },
  { id: 'zhenji', name: '견희', faction: 'free', lea: 25, war: 15, int: 78, pol: 70, cha: 97, city: 'puyang' },
  { id: 'liubiao', name: '유표', faction: 'free', lea: 65, war: 40, int: 75, pol: 80, cha: 70, city: 'xiangyang' },
  { id: 'liqi', name: '유기', faction: 'free', lea: 55, war: 40, int: 70, pol: 65, cha: 72, city: 'jiangxia' },
  { id: 'liuzong', name: '유종', faction: 'free', lea: 35, war: 25, int: 45, pol: 50, cha: 40, city: 'xiangyang' },
  { id: 'huangzu', name: '황조', faction: 'free', lea: 72, war: 75, int: 50, pol: 45, cha: 50, city: 'jiangxia' },
  { id: 'liuzhang', name: '유장', faction: 'free', lea: 50, war: 30, int: 55, pol: 70, cha: 60, city: 'jianning' },
  { id: 'zhanglu', name: '장로', faction: 'free', lea: 60, war: 45, int: 70, pol: 75, cha: 80, city: 'wudu' },
  { id: 'gongsunzan', name: '공손찬', faction: 'free', lea: 82, war: 85, int: 60, pol: 50, cha: 70, city: 'beiping' },
  { id: 'huatuo', name: '화타', faction: 'free', lea: 30, war: 20, int: 95, pol: 60, cha: 85, city: 'lujiang' },
  { id: 'simahui', name: '사마휘', faction: 'free', lea: 40, war: 15, int: 96, pol: 70, cha: 90, city: 'xiangyang' },
  { id: 'chengong', name: '진궁', faction: 'free', lea: 70, war: 40, int: 90, pol: 80, cha: 65, city: 'puyang' },
  { id: 'zhangxiu', name: '장수', faction: 'free', lea: 78, war: 82, int: 65, pol: 50, cha: 60, city: 'wan' },
  { id: 'zhangji', name: '장제', faction: 'free', lea: 70, war: 75, int: 55, pol: 45, cha: 55, city: 'xinye' },
  { id: 'dongzhuo', name: '동탁', faction: 'free', lea: 82, war: 85, int: 55, pol: 40, cha: 30, city: 'changan' },
  { id: 'lubu_hua', name: '화웅', faction: 'free', lea: 75, war: 90, int: 40, pol: 25, cha: 45, city: 'anding' },
  { id: 'liuru', name: '이각', faction: 'free', lea: 70, war: 78, int: 45, pol: 30, cha: 35, city: 'changan' },
  { id: 'guosi', name: '곽사', faction: 'free', lea: 68, war: 80, int: 40, pol: 25, cha: 30, city: 'anding' },
  { id: 'mateng', name: '마등', faction: 'free', lea: 82, war: 88, int: 55, pol: 50, cha: 75, city: 'tianshui' },
  { id: 'hanrui', name: '한수', faction: 'free', lea: 75, war: 80, int: 60, pol: 55, cha: 65, city: 'anding' },
  { id: 'caiyan', name: '채염', faction: 'free', lea: 30, war: 15, int: 92, pol: 70, cha: 88, city: 'xinye' },
  { id: 'lulingqi', name: '여령기', faction: 'free', lea: 78, war: 92, int: 55, pol: 35, cha: 80, city: 'xiapi' },
  { id: 'wangyuanji', name: '왕원희', faction: 'free', lea: 42, war: 28, int: 88, pol: 90, cha: 86, city: 'luoyang' },
  { id: 'zoushi', name: '추씨', faction: 'free', lea: 25, war: 15, int: 68, pol: 60, cha: 94, city: 'wan' },
  { id: 'dongbai', name: '동백', faction: 'free', lea: 30, war: 20, int: 65, pol: 45, cha: 92, city: 'changan' },
  { id: 'caiwenji', name: '채문희', faction: 'free', lea: 28, war: 12, int: 90, pol: 72, cha: 90, city: 'jinyang' },
  { id: 'miheng', name: '예형', faction: 'free', lea: 25, war: 20, int: 90, pol: 40, cha: 50, city: 'jiangxia' },
  { id: 'zuoci', name: '좌자', faction: 'free', lea: 40, war: 30, int: 95, pol: 50, cha: 85, city: 'lingling' },
  { id: 'nanhua', name: '남화노선', faction: 'free', lea: 50, war: 20, int: 99, pol: 60, cha: 90, city: 'guiyang' },
  { id: 'hejin', name: '하진', faction: 'free', lea: 72, war: 55, int: 58, pol: 82, cha: 70, city: 'luoyang' },
  { id: 'huangjin_remnant', name: '황건잔당', faction: 'free', lea: 60, war: 70, int: 40, pol: 20, cha: 40, city: 'wuling' },
  { id: 'tianfeng', name: '전풍', faction: 'free', lea: 55, war: 30, int: 94, pol: 85, cha: 60, city: 'nanpi' },
  { id: 'jushou', name: '저수', faction: 'free', lea: 60, war: 35, int: 93, pol: 88, cha: 65, city: 'ye' },
  { id: 'shenpei', name: '심배', faction: 'free', lea: 65, war: 40, int: 88, pol: 80, cha: 45, city: 'ye' },
  { id: 'guotu', name: '곽도', faction: 'free', lea: 58, war: 35, int: 82, pol: 70, cha: 40, city: 'nanpi' },
  { id: 'gaolan', name: '고람', faction: 'free', lea: 82, war: 86, int: 55, pol: 40, cha: 60, city: 'nanpi' },
  { id: 'jiling', name: '기령', faction: 'free', lea: 80, war: 88, int: 45, pol: 30, cha: 50, city: 'shouchun' },
  { id: 'taoqian', name: '도겸', faction: 'free', lea: 68, war: 50, int: 72, pol: 85, cha: 80, city: 'xuzhou' },
  { id: 'kongrong', name: '공융', faction: 'free', lea: 40, war: 20, int: 92, pol: 80, cha: 88, city: 'langya' },
  { id: 'wangyun', name: '왕윤', faction: 'free', lea: 50, war: 25, int: 88, pol: 92, cha: 75, city: 'luoyang' },
  { id: 'liru', name: '이유', faction: 'free', lea: 55, war: 30, int: 94, pol: 70, cha: 35, city: 'changan' },
  { id: 'caimao', name: '채모', faction: 'free', lea: 78, war: 72, int: 70, pol: 65, cha: 55, city: 'xiangyang' },
  { id: 'kuaiyue', name: '괴월', faction: 'free', lea: 60, war: 35, int: 92, pol: 88, cha: 70, city: 'xiangyang' },
  { id: 'wenpin', name: '문빙', faction: 'free', lea: 86, war: 84, int: 72, pol: 60, cha: 68, city: 'jiangxia' },
  { id: 'zhangren', name: '장임', faction: 'free', lea: 85, war: 90, int: 70, pol: 50, cha: 65, city: 'jianning' },
  { id: 'hanfu', name: '한복', faction: 'free', lea: 55, war: 40, int: 65, pol: 70, cha: 50, city: 'ye' },
  { id: 'xuying', name: '서영', faction: 'free', lea: 78, war: 86, int: 50, pol: 35, cha: 45, city: 'anding' },
];

export const MONTHS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

/** 세계관 · 세력별 서막 · 진행 이벤트 */
export const LORE = {
  prologue: [
    '후한 말, 황건적의 난으로 천하가 흔들렸다.',
    '동탁이 낙양을 농단하고, 제후들은 저마다 깃발을 세웠다.',
    '중원·서촉·강동이 갈라진 난세—',
    '영웅은 의를 따르고, 간웅은 힘을 따르며, 호랑이는 강을 지킨다.',
    '누가 천하를 통일할 것인가.',
  ],
};

export const FACTION_STORIES = {
  wei: {
    title: '위 · 난세의 간웅',
    opening: [
      '조조는 허창에 황제를 모시고 천자를 끼고 제후를 호령한다.',
      '「난세를 평정하는 것은 인의만이 아니다.」',
      '하후돈·장료·사마의… 중원의 명장들이 그 곁에 모였다.',
      '업과 낙양을 기반으로, 북방과 중원을 하나로 묶을 때다.',
    ],
  },
  shu: {
    title: '촉 · 인의의 왕도',
    opening: [
      '유비는 도원에서 관우·장비와 형제가 되어 난세를 떠돌았다.',
      '제갈량을 삼고초려로 맞이하고, 성도를 얻어 서촉에 깃발을 세웠다.',
      '「백성을 편안하게 하는 것이 곧 천하를 얻는 길이다.」',
      '한중을 굳히고 중원으로 북진할 준비가 끝났다.',
    ],
  },
  wu: {
    title: '오 · 강동의 호랑이',
    opening: [
      '손견·손책에 이어 손권이 건업에서 강동을 다스린다.',
      '주유와 노숙이 계책을 세우고, 수군이 양자강을 장악했다.',
      '「강남이 평안해야 북진의 기틀이 선다.」',
      '무창과 회계를 잇는 수로로, 천하를 넘본다.',
    ],
  },
  hejin: {
    title: '하 · 대장군의 한실',
    opening: [
      '하진은 낙양에서 대장군의 인장으로 조정을 지킨다.',
      '환관과 외척의 틈바구니에서 황건을 막고 천자를 보위한다.',
      '「한실이 흔들리면 천하가 무너진다.」',
      '낙양과 하내를 굳히고, 난세의 제후들을 제압할 때다.',
    ],
  },
  dongzhuo: {
    title: '동 · 서량의 포악',
    opening: [
      '동탁은 서량병을 앞세워 중원을 짓밟는다.',
      '여포·화웅이 창을 들고, 장안과 낙양이 그 발아래 떨린다.',
      '「천하를 겁주는 자가 곧 주군이다.」',
      '포악으로 제후를 짓누르고, 천하를 한손에 움켜쥘 때다.',
    ],
  },
  yuanshao: {
    title: '원 · 사세삼공',
    opening: [
      '원소는 사세삼공의 명문으로 북방 제후를 아우른다.',
      '안량·문추의 기병과 기주의 곡창이 그 기반이다.',
      '「명분이 있는 자가 천하를 논한다.」',
      '업을 중심으로 중원을 내려다볼 때다.',
    ],
  },
  gongsunzan: {
    title: '공손 · 백마의종',
    opening: [
      '공손찬은 백마의종을 이끌고 유주를 지킨다.',
      '조운 등 기병 명장이 북방의 바람을 탄다.',
      '「변방을 지키는 창이 곧 중원의 방패다.」',
      '북평을 굳히고 남쪽의 패권을 넘볼 때다.',
    ],
  },
  liubiao: {
    title: '유표 · 형주의 명사',
    opening: [
      '유표는 양양에서 형주를 다스리며 난세를 관망한다.',
      '명사들을 모으나, 북풍이 점점 거세진다.',
      '「형주가 평안해야 천하도 숨 쉴 틈이 있다.」',
      '양양·강릉을 지키고, 혹은 나아가 중원을 논할 때다.',
    ],
  },
};

/**
 * 스토리 이벤트
 * when: { month?, yearOffset?, year?(절대연도), cities?, minCities? }
 */
export const STORY_EVENTS = [
  {
    id: 'yellow_turban_echo',
    title: '황건의 여운',
    when: { year: 184, month: 2 },
    text: [
      '황건적의 난이 중원을 휩쓴 해다.',
      '완·진양 일대에 잔당의 소문이 떠돈다. 내정과 방비를 게을리하지 말라.',
    ],
  },
  {
    id: 'spring_levy',
    title: '봄의 징집령',
    when: { yearOffset: 0, month: 3 },
    text: [
      '새싹이 돋자 각지에서 병사를 모은다.',
      '금과 병량을 넉넉히 비축해 둔 성이 강해질 것이다.',
    ],
  },
  {
    id: 'dongzhuo_chaos',
    title: '동탁의 폭정',
    when: { year: 190, month: 0 },
    text: [
      '동탁이 낙양을 농단하고 천자를 위협한다는 소문이 자자하다.',
      '관동의 제후들이 연합을 논하니, 천하의 판도가 요동친다.',
    ],
  },
  {
    id: 'dongzhuo_fall',
    title: '동탁의 최후',
    when: { year: 192, month: 4 },
    text: [
      '장안에서 동탁이 죽었다는 급보가 전한다.',
      '이각·곽사가 관중을 어지럽히니, 서북의 틈을 노릴 만하다.',
    ],
  },
  {
    id: 'lvbu_end',
    title: '하비의 끝',
    when: { year: 198, month: 10 },
    text: [
      '여포가 하비에서 패망했다는 소문이 자자하다.',
      '중원의 맹장이 사라지니, 세력 다툼이 한층 치열해진다.',
    ],
  },
  {
    id: 'guandu',
    title: '관도의 결전',
    when: { year: 200, month: 8 },
    text: [
      '원소와 조조가 관도에서 맞붙었다는 소문이 천하에 퍼진다.',
      '북방의 패권이 기울면, 중원 전체가 흔들릴 것이다.',
    ],
  },
  {
    id: 'chibi',
    title: '적벽대전',
    when: { year: 208, month: 10 },
    text: [
      '장강에서 불길이 하늘을 태웠다—적벽의 화공이다.',
      '수군의 중요성이 드러났으니, 강동과 형주의 물길을 주시하라.',
    ],
  },
  {
    id: 'enter_shu',
    title: '서촉으로의 길',
    when: { year: 214, month: 5 },
    text: [
      '유비가 성도를 평정했다는 소문이 돌기도 하고, 촉 땅의 문이 열린다.',
      '서쪽을 굳히면 한중과 중원이 한눈에 들어온다.',
    ],
  },
  {
    id: 'hanzhong_king',
    title: '한중왕',
    when: { year: 219, month: 6 },
    text: [
      '한중을 둘러싼 쟁탈이 격화된다.',
      '서북의 요충을 누가 쥐느냐에 따라 북벌의 성패가 갈린다.',
    ],
  },
  {
    id: 'wei_founded',
    title: '위의 건국',
    when: { year: 220, month: 10 },
    text: [
      '조비가 위를 세우고 한의 선을 받았다는 소식이 전해진다.',
      '천하의 명분이 바뀌니, 각 세력의 명분 전쟁도 시작된다.',
    ],
  },
  {
    id: 'shu_han',
    title: '촉한의 기치',
    when: { year: 221, month: 4 },
    text: [
      '유비가 황제를 칭하고 한을 이으려 한다는 소문이 있다.',
      '인의의 기치와 패도의 칼날이 동시에 번득인다.',
    ],
  },
  {
    id: 'yiling',
    title: '이릉의 연기',
    when: { year: 222, month: 6 },
    text: [
      '이릉 일대에서 촉·오가 크게 맞붙었다는 급보가 온다.',
      '형남과 강동의 경계가 피로 물들 수 있으니 방비를 굳혀라.',
    ],
  },
  {
    id: 'northern_expedition',
    title: '북벌의 북소리',
    when: { year: 228, month: 2 },
    text: [
      '제갈량의 북벌이 중원을 흔든다는 소문이 자자하다.',
      '기산과 농서의 길이 열리면, 천하의 저울추가 움직인다.',
    ],
  },
  {
    id: 'wuzhangyuan',
    title: '오장원의 별',
    when: { year: 234, month: 7 },
    text: [
      '오장원에서 큰 별이 떨어졌다는 소문이 천하에 퍼진다.',
      '지략의 시대가 기울면, 다음 세대의 장수가 무대를 채운다.',
    ],
  },
  {
    id: 'first_foothold',
    title: '첫 발판',
    when: { minCities: 8 },
    text: [
      '영토가 여덟 성을 넘었다.',
      '주변 제후들이 그대를 주시하기 시작한다.',
      '방비를 굳히고, 명장을 영입할 때다.',
    ],
  },
  {
    id: 'halfway_realm',
    title: '중원의 절반',
    when: { minCities: 16 },
    text: [
      '많은 성을 손에 넣으니 천하의 기운이 기운다.',
      '적 세력은 동맹을 모색하고, 재야의 영웅이 문을 두드린다.',
    ],
  },
  {
    id: 'capture_changan',
    title: '장안의 종소리',
    when: { cities: ['changan'] },
    text: [
      '관중의 요충 장안이 손에 들어왔다.',
      '서쪽에서 동쪽으로 뻗는 대도가 열렸다.',
    ],
  },
  {
    id: 'capture_xiangyang',
    title: '형주의 문',
    when: { cities: ['xiangyang'] },
    text: [
      '양양을 얻으니 형북과 강릉이 한눈에 들어온다.',
      '남과 북을 가르는 열쇠를 쥐었다.',
    ],
  },
  {
    id: 'capture_luoyang',
    title: '옛 도읍',
    when: { cities: ['luoyang'] },
    text: [
      '낙양의 궁궐터에 깃발이 꽂혔다.',
      '한실의 남은 권위가 그대를 향한다.',
    ],
  },
  {
    id: 'year_two',
    title: '두 해의 난세',
    when: { yearOffset: 1, month: 0 },
    text: [
      '출정한 지 한 해가 지났다.',
      '장수들의 나이가 한 살 늘고, 시대의 파도가 밀려온다.',
      '서두르되, 무리하지 말라.',
    ],
  },
  {
    id: 'custom_hero_hint',
    title: '인재를 길러라',
    when: { yearOffset: 0, month: 5 },
    text: [
      '재야에만 영웅이 있는 것은 아니다.',
      '장수 일람에서 신규 장수를 등용하면, 그대만의 심복이 된다.',
    ],
  },
];

/** 나이 · 활동 · 사망 */
export const AGE_RULES = {
  startYear: 184,
  marchMinAge: 16,
  retireAge: 68,
  retirePenalty: 0.12,
  naturalDeathAge: 76,
  naturalDeathChance: 0.1,
};

/**
 * 수명·활동 연도 (서기).
 * born: 출생, death: 사망(없으면 자연사), activeFrom: 본격 활동(출진 가능 가속)
 */
export const LIFE = {
  caocao: { born: 155, death: 220 },
  xiahoudun: { born: 156, death: 220 },
  xiahouyuan: { born: 158, death: 219 },
  dianwei: { born: 160, death: 197 },
  xuchu: { born: 163, death: 230 },
  zhangliao: { born: 169, death: 222 },
  zhanghe: { born: 167, death: 231 },
  xuhuang: { born: 169, death: 227 },
  yuejin: { born: 165, death: 218 },
  yujin: { born: 162, death: 221 },
  caoren: { born: 168, death: 223 },
  caohong: { born: 170, death: 232 },
  caochun: { born: 172, death: 210 },
  caopi: { born: 187, death: 226 },
  caorui: { born: 205, death: 239 },
  caozhi: { born: 192, death: 232 },
  xunyu: { born: 163, death: 212 },
  xunyou: { born: 157, death: 214 },
  guojia: { born: 170, death: 207 },
  jiaxu: { born: 147, death: 223 },
  chengyu: { born: 141, death: 220 },
  simayi: { born: 179, death: 251 },
  simashi: { born: 208, death: 255 },
  simazhao: { born: 211, death: 265 },
  dengai: { born: 197, death: 264 },
  zhonghui: { born: 225, death: 264 },
  pangde: { born: 170, death: 219 },
  zhangchunhua: { born: 189, death: 247 },
  bianshi: { born: 160, death: 230 },
  wangyi: { born: 165, death: 230 },
  liubei: { born: 161, death: 223 },
  guanyu: { born: 160, death: 219 },
  zhangfei: { born: 167, death: 221 },
  zhugeliang: { born: 181, death: 234 },
  zhaoyun: { born: 168, death: 229 },
  huangzhong: { born: 148, death: 220 },
  machao: { born: 176, death: 222 },
  pangtong: { born: 179, death: 214 },
  weiyan: { born: 175, death: 234 },
  jiangwei: { born: 202, death: 264 },
  fazheng: { born: 176, death: 220 },
  xushu: { born: 170, death: 230 },
  guanping: { born: 178, death: 219 },
  guansuo: { born: 180, death: 240 },
  guanxing: { born: 188, death: 234 },
  zhangbao_shu: { born: 190, death: 234 },
  liushan: { born: 207, death: 271 },
  liufeng: { born: 180, death: 220 },
  menghuo: { born: 170, death: 245 },
  zhurong: { born: 175, death: 245 },
  huangyueying: { born: 178, death: 240 },
  ganshi: { born: 170, death: 210 },
  mishi: { born: 172, death: 215 },
  baosanniang: { born: 185, death: 250 },
  guanyinping: { born: 188, death: 250 },
  zhangxingcai: { born: 190, death: 250 },
  mayunlu: { born: 180, death: 245 },
  sunquan: { born: 182, death: 252 },
  sunce: { born: 175, death: 200 },
  sunjian: { born: 155, death: 191 },
  zhouyu: { born: 175, death: 210 },
  lvmeng: { born: 178, death: 219 },
  luxun: { born: 183, death: 245 },
  ganing: { born: 175, death: 222 },
  taishici: { born: 166, death: 206 },
  huanggai: { born: 150, death: 210 },
  lusu: { born: 172, death: 217 },
  zhugejin: { born: 174, death: 241 },
  sunshangxiang: { born: 189, death: 240 },
  daqiao: { born: 178, death: 230 },
  xiaoqiao: { born: 180, death: 230 },
  wuguotai: { born: 155, death: 220 },
  bulianshi: { born: 185, death: 238 },
  sunluyu: { born: 192, death: 250 },
  lvbu: { born: 161, death: 198 },
  diaochan: { born: 169, death: 200 },
  zhangjiao: { born: 140, death: 184 },
  yuanshao: { born: 154, death: 202 },
  yuanshu: { born: 155, death: 199 },
  yanliang: { born: 160, death: 200 },
  wenchou: { born: 162, death: 200 },
  zhenji: { born: 183, death: 221 },
  liubiao: { born: 142, death: 208 },
  dongzhuo: { born: 139, death: 192 },
  hejin: { born: 135, death: 189 },
  lubu_hua: { born: 155, death: 191 },
  mateng: { born: 156, death: 211 },
  lulingqi: { born: 180, death: 198 },
  wangyuanji: { born: 217, death: 268 },
  caiyan: { born: 177, death: 250 },
  huatuo: { born: 145, death: 208 },
  lidian: { born: 160, death: 215 },
  caozhen: { born: 185, death: 231 },
  caoxiu: { born: 178, death: 228 },
  caozhang: { born: 196, death: 223 },
  caoang: { born: 177, death: 197 },
  xiahouba: { born: 207, death: 259 },
  haozhao: { born: 170, death: 229 },
  zangba: { born: 165, death: 230 },
  chenqun: { born: 167, death: 236 },
  huaxin: { born: 157, death: 226 },
  wanglang: { born: 156, death: 228 },
  caoshuang: { born: 200, death: 249 },
  maliang: { born: 187, death: 222 },
  jianyong: { born: 165, death: 220 },
  mizhu: { born: 165, death: 221 },
  sunqian: { born: 168, death: 215 },
  liyan: { born: 170, death: 234 },
  jiangwan: { born: 180, death: 246 },
  chendao: { born: 170, death: 240 },
  zhangyi: { born: 175, death: 254 },
  yanyan: { born: 155, death: 220 },
  liuba: { born: 170, death: 222 },
  mengda: { born: 170, death: 228 },
  machong: { born: 175, death: 245 },
  kanze: { born: 170, death: 230 },
  guyong: { born: 168, death: 243 },
  zhuran: { born: 180, death: 249 },
  zhuhuan: { born: 177, death: 238 },
  luhang: { born: 226, death: 274 },
  quanzong: { born: 175, death: 241 },
  zhuzhi: { born: 156, death: 234 },
  dongxi: { born: 165, death: 215 },
  ludai: { born: 161, death: 256 },
  jiangqin: { born: 168, death: 219 },
  tianfeng: { born: 150, death: 200 },
  jushou: { born: 155, death: 200 },
  shenpei: { born: 160, death: 204 },
  guotu: { born: 158, death: 205 },
  gaolan: { born: 165, death: 207 },
  jiling: { born: 160, death: 199 },
  taoqian: { born: 132, death: 194 },
  kongrong: { born: 153, death: 208 },
  wangyun: { born: 137, death: 192 },
  liru: { born: 150, death: 192 },
  caimao: { born: 155, death: 208 },
  kuaiyue: { born: 160, death: 215 },
  wenpin: { born: 165, death: 230 },
  zhangren: { born: 165, death: 214 },
  hanfu: { born: 145, death: 195 },
  xuying: { born: 155, death: 192 },
};

/** id 기반 기본 출생연도 (LIFE 없을 때) */
export function guessBirthYear(id, startYear = AGE_RULES.startYear) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) | 0;
  const ageAtStart = 24 + (Math.abs(h) % 38);
  return startYear - ageAtStart;
}

export function resolveLife(generalId) {
  const life = LIFE[generalId];
  if (life) {
    return {
      born: life.born,
      death: life.death ?? null,
      activeFrom: life.activeFrom ?? life.born + 16,
    };
  }
  const born = guessBirthYear(generalId);
  return { born, death: null, activeFrom: born + 16 };
}

export const CREATE_GENERAL = {
  statMin: 20,
  statMax: 100,
  pointBudget: 320,
  baseCost: 600,
  costPerPoint: 4,
};

/** 팀 병력 상한: 대장 통솔 99 = 2만, 부대장(최대 3)·아이템으로 추가 */
export const TROOP_CAP = {
  refLea: 99,
  refTroops: 20000,
  viceRefTroops: 5000,
  maxVices: 3,
  minCap: 500,
  /** 대장/부대장 최고 지력이 이 이상이면 사기 하락 면역 */
  moraleIntHold: 78,
};

/** 의형제 · 결혼 · 자손 */
export const RELATION = {
  brotherhoodCost: 1000,
  marriageCost: 1400,
  maxOathSize: 3,
  brotherhoodLoyalty: 12,
  marriageLoyalty: 15,
  oathPowerMult: 1.12,
  marriagePowerMult: 1.1,
  oathTrioBonus: 1.06,
  /** 혼인 후 첫 출산까지 최소 개월 */
  birthMonthsMin: 6,
  /** 매월 출산 확률 */
  birthChance: 0.2,
  /** 출산 간격(개월) */
  birthCooldown: 8,
  /** 부부당 최대 자녀 */
  maxChildren: 4,
  childStatMin: 28,
  childStatMax: 96,
};

/** 충성도 · 관심도 */
export const AFFINITY = {
  /** 금 선물 (아이템 없이) */
  giftCost: 350,
  giftLoyalty: 10,
  giftFavor: 14,
  /** 월간: 아군 기본 관심 소폭 하락 */
  monthlyFavorDecay: 1,
  /** 배우자/의형제 월간 보너스 */
  bondFavorBonus: 2,
  bondLoyaltyBonus: 1,
  /** 병량 부족 시 충성 하락 */
  famineLoyalty: 3,
  desertLoyalty: 28,
  desertChance: 0.18,
  /** 혼인에 필요한 최소 관심(양쪽) */
  marryFavorMin: 40,
  /** 영입 시 관심 가중 */
  recruitFavorDiv: 4,
  /** 전투: 대장 충성 50 미만이면 전력 감소 */
  combatLoyaltyRef: 50,
  combatLoyaltyPenalty: 0.12,
  /** 영입·유언비어 */
  recruitBaseCost: 700,
  rumorCost: 280,
  rumorLoyaltyMin: 14,
  rumorLoyaltyMax: 26,
  rumorFavorGain: 4,
  /** 군주 영입 시 관련 장수 */
  rulerRecruitFavor: 18,
  rulerRecruitChanceBonus: 22,
  /** 출병 1부대 병력 */
  troopUnit: 500,
  /** 파견 영입: 왕복이면 거리×2, 편도면 1 */
  recruitDispatchRoundTrip: true,
};

/** 성주 보너스 (지력+정치→내정/수확/복구, 통솔+정치→모병) */
export const GOVERNOR = {
  /** 내정·수확·복구: 지력+정치 합계 기준 */
  civilBase: 100,
  civilScale: 0.0035,
  /** 모병: 통솔+정치 합계 기준 */
  recruitBase: 100,
  recruitScale: 0.004,
};

/** 장수·병력 이동 (도로 거리 = 개월) */
export const TRAVEL = {
  /** 인접 성 1칸당 소요 개월 */
  monthsPerHop: 1,
};

/** 여성 장수 (결혼 성별 판정) */
export const FEMALE_IDS = new Set([
  'zhangchunhua',
  'bianshi',
  'guohuanghou',
  'wangyi',
  'xinxianying',
  'zhurong',
  'huangyueying',
  'ganshi',
  'mishi',
  'baosanniang',
  'guanyinping',
  'zhangxingcai',
  'mayunlu',
  'sunshangxiang',
  'daqiao',
  'xiaoqiao',
  'wuguotai',
  'bulianshi',
  'sunluyu',
  'diaochan',
  'zhenji',
  'caiyan',
  'lulingqi',
  'wangyuanji',
  'zoushi',
  'dongbai',
  'caiwenji',
]);

/** 기존 장수 족보: childId → 부모 */
export const GENEALOGY = {
  caopi: { father: 'caocao', mother: 'bianshi' },
  caorui: { father: 'caopi', mother: 'zhenji' },
  caozhi: { father: 'caocao', mother: 'bianshi' },
  simashi: { father: 'simayi', mother: 'zhangchunhua' },
  simazhao: { father: 'simayi', mother: 'zhangchunhua' },
  liushan: { father: 'liubei', mother: 'ganshi' },
  liufeng: { father: 'liubei', mother: null, adopted: true },
  sunce: { father: 'sunjian', mother: 'wuguotai' },
  sunquan: { father: 'sunjian', mother: 'wuguotai' },
  sunshangxiang: { father: 'sunjian', mother: 'wuguotai' },
  sunluyu: { father: 'sunjian', mother: 'wuguotai' },
  guanping: { father: 'guanyu', mother: null },
  guanxing: { father: 'guanyu', mother: null },
  guansuo: { father: 'guanyu', mother: null },
  guanyinping: { father: 'guanyu', mother: null },
  zhangbao_shu: { father: 'zhangfei', mother: null },
  zhangxingcai: { father: 'zhangfei', mother: null },
  machao: { father: 'mateng', mother: null },
  madai: { father: 'mateng', mother: null },
  mayunlu: { father: 'mateng', mother: null },
  lulingqi: { father: 'lvbu', mother: 'diaochan' },
  caozhang: { father: 'caocao', mother: 'bianshi' },
  caoang: { father: 'caocao', mother: null },
  xiahouba: { father: 'xiahouyuan', mother: null },
  luhang: { father: 'luxun', mother: null },
  maliang: { father: null, mother: null, kinOf: 'masu' },
  zhugejin: { father: null, mother: null, kinOf: 'zhugeliang' },
};

/**
 * 역사 부부 → 아직 명단에 없는 자손(출산으로 등장).
 * 키는 부모 id를 정렬해 'a|b' 형식.
 */
export const HISTORICAL_BIRTHS = {
  'bianshi|caocao': [],
  'caopi|zhenji': [
    { id: 'caorui', name: '조예', gender: 'm', lea: 72, war: 48, int: 84, pol: 90, cha: 78 },
  ],
  'huangyueying|zhugeliang': [
    { id: 'zhugezhan', name: '제갈첨', gender: 'm', lea: 74, war: 58, int: 88, pol: 75, cha: 76 },
  ],
  'simazhao|wangyuanji': [
    { id: 'simayan', name: '사마염', gender: 'm', lea: 76, war: 52, int: 82, pol: 94, cha: 80 },
  ],
  'daqiao|sunce': [
    { id: 'sunshao', name: '손소', gender: 'm', lea: 72, war: 78, int: 62, pol: 58, cha: 74 },
  ],
  'bulianshi|sunquan': [
    { id: 'sunliang', name: '손량', gender: 'm', lea: 48, war: 32, int: 58, pol: 62, cha: 68 },
    { id: 'sunluban', name: '손노반', gender: 'f', lea: 42, war: 28, int: 72, pol: 78, cha: 82 },
  ],
  'simayi|zhangchunhua': [],
  'ganshi|liubei': [],
  'diaochan|lvbu': [],
  'menghuo|zhurong': [],
  'xiaoqiao|zhouyu': [],
};

/** 임의 자손 이름용 돌림자 */
export const CHILD_NAME_PARTS = {
  m: ['언', '절', '명', '덕', '문', '무', '량', '평', '흥', '익', '연', '통', '강', '호', '영', '건'],
  f: ['영', '희', '선', '향', '란', '옥', '아', '혜', '원', '정', '화', '연', '월', '청'],
};

/** 시작 의형제 (같은 세력이면 결의 유지) */
export const START_BROTHERHOODS = [
  ['liubei', 'guanyu', 'zhangfei'],
  ['sunce', 'zhouyu'],
  ['caocao', 'xiahoudun', 'xiahouyuan'],
];

/** 시작 부부 */
export const START_MARRIAGES = [
  ['sunce', 'daqiao'],
  ['zhouyu', 'xiaoqiao'],
  ['lvbu', 'diaochan'],
  ['menghuo', 'zhurong'],
  ['simayi', 'zhangchunhua'],
  ['zhugeliang', 'huangyueying'],
  ['caopi', 'zhenji'],
  ['caocao', 'bianshi'],
  ['sunquan', 'bulianshi'],
  ['liubei', 'ganshi'],
  ['guansuo', 'baosanniang'],
  ['simazhao', 'wangyuanji'],
  ['zhangbao_shu', 'zhangxingcai'],
];

/** 전투 특별 스킬 */
export const SKILLS = {
  fire_attack: {
    id: 'fire_attack',
    name: '화공',
    icon: '火',
    desc: '공격 시 확률로 화공을 가해 큰 추가 피해.',
    trigger: 'attack',
    chance: 0.32,
    stat: 'int',
    dmgMult: 1.55,
  },
  ambush: {
    id: 'ambush',
    name: '매복',
    icon: '伏',
    desc: '측면·배후 공격 시 매복이 터져 피해 증폭.',
    trigger: 'attack',
    aspects: ['flank', 'rear'],
    chance: 0.4,
    stat: 'lea',
    dmgMult: 1.65,
  },
  trap: {
    id: 'trap',
    name: '함정',
    icon: '阱',
    desc: '수비 반격 시 함정으로 적에게 추가 타격.',
    trigger: 'defend',
    chance: 0.34,
    stat: 'int',
    dmgMult: 1.5,
  },
  fierce_charge: {
    id: 'fierce_charge',
    name: '돌파',
    icon: '突',
    desc: '무력으로 전선을 뚫어 추가 피해.',
    trigger: 'attack',
    chance: 0.3,
    stat: 'war',
    dmgMult: 1.45,
  },
  water_strategy: {
    id: 'water_strategy',
    name: '수공',
    icon: '水',
    desc: '수계로 적진을 교란해 추가 피해.',
    trigger: 'attack',
    chance: 0.28,
    stat: 'int',
    dmgMult: 1.5,
  },
  arrow_rain: {
    id: 'arrow_rain',
    name: '연노',
    icon: '弓',
    desc: '원거리 일제 사격으로 추가 피해.',
    trigger: 'attack',
    chance: 0.33,
    stat: 'war',
    dmgMult: 1.4,
  },
};

/** 장수별 기본 스킬 */
export const GENERAL_SKILLS = {
  zhugeliang: ['fire_attack', 'water_strategy'],
  pangtong: ['fire_attack'],
  zhouyu: ['fire_attack', 'water_strategy'],
  luxun: ['fire_attack'],
  lusu: ['water_strategy'],
  guojia: ['trap'],
  jiaxu: ['trap', 'ambush'],
  simayi: ['trap', 'fire_attack'],
  xunyou: ['trap'],
  zhangliao: ['ambush', 'fierce_charge'],
  ganing: ['ambush'],
  taishici: ['ambush', 'arrow_rain'],
  huangzhong: ['arrow_rain'],
  guanyu: ['fierce_charge'],
  zhangfei: ['fierce_charge'],
  zhaoyun: ['fierce_charge'],
  lvbu: ['fierce_charge', 'ambush'],
  dianwei: ['fierce_charge'],
  xuchu: ['fierce_charge'],
  machao: ['fierce_charge'],
  weiyan: ['ambush'],
  dengai: ['ambush', 'trap'],
  caocao: ['trap'],
  sunce: ['fierce_charge'],
  lvmeng: ['ambush'],
  fazheng: ['trap'],
  jiangwei: ['fire_attack'],
  zhurong: ['fierce_charge'],
  sunshangxiang: ['arrow_rain', 'fierce_charge'],
  wangyi: ['ambush', 'fierce_charge'],
  lulingqi: ['fierce_charge', 'ambush'],
  baosanniang: ['fierce_charge'],
  mayunlu: ['fierce_charge'],
  guanyinping: ['fierce_charge'],
  zhangxingcai: ['fierce_charge'],
  huangyueying: ['trap', 'fire_attack'],
  caiyan: ['trap'],
  xinxianying: ['trap'],
  lidian: ['trap', 'ambush'],
  haozhao: ['trap'],
  chendao: ['fierce_charge'],
  yanyan: ['fierce_charge'],
  kanze: ['trap'],
  luhang: ['fire_attack', 'water_strategy'],
  zhuran: ['ambush'],
  liru: ['trap'],
  zhangren: ['ambush', 'fierce_charge'],
  tianfeng: ['trap'],
  wenpin: ['fierce_charge'],
};

/** 시작 시 장착된 전용 무기 */
export const GENERAL_START_WEAPON = {
  guanyu: 'green_dragon',
  zhangfei: 'serpent_spear',
  lvbu: 'sky_halberd',
  caocao: 'yitian_blade',
  zhaoyun: 'blue_steel',
  huangzhong: 'wind_bow',
  zhouyu: 'iron_flute',
  zhugeliang: 'feather_fan',
  dianwei: 'dual_halberd',
  xuchu: 'tiger_mace',
};

/** 아이템 도감 */
export const ITEMS = {
  gold_bag: {
    id: 'gold_bag',
    name: '금낭',
    desc: '성에 금 800을 즉시 보급한다.',
    price: 500,
    icon: '金',
    effect: { type: 'gold', amount: 800 },
  },
  grain_sack: {
    id: 'grain_sack',
    name: '군량미',
    desc: '성에 병량 1,200을 보급한다.',
    price: 450,
    icon: '糧',
    effect: { type: 'food', amount: 1200 },
  },
  draft_order: {
    id: 'draft_order',
    name: '모병령',
    desc: '성 병력 1,500을 즉시 충원한다.',
    price: 700,
    icon: '兵',
    effect: { type: 'troops', amount: 1500 },
  },
  farm_guide: {
    id: 'farm_guide',
    name: '개간지남',
    desc: '성 농업 +8 (최대 100).',
    price: 600,
    icon: '農',
    effect: { type: 'farm', amount: 8 },
  },
  trade_secret: {
    id: 'trade_secret',
    name: '상술비급',
    desc: '성 상업 +8 (최대 100).',
    price: 600,
    icon: '商',
    effect: { type: 'commerce', amount: 8 },
  },
  wall_blueprint: {
    id: 'wall_blueprint',
    name: '축성도',
    desc: '성 방비 +6 (최대 100).',
    price: 650,
    icon: '城',
    effect: { type: 'defense', amount: 6 },
  },
  calm_pill: {
    id: 'calm_pill',
    name: '안심환',
    desc: '장수 충성 +20 · 관심 +8. 선물 가능.',
    price: 400,
    icon: '丹',
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 20, favor: 8 },
    effect: { type: 'loyalty', amount: 20, favor: 8 },
  },
  silk_gift: {
    id: 'silk_gift',
    name: '비단예물',
    desc: '장수 관심 +25 · 충성 +5. 선물 가능.',
    price: 550,
    icon: '錦',
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 5, favor: 25 },
    effect: { type: 'favor', amount: 25, loyalty: 5 },
  },
  wine_feast: {
    id: 'wine_feast',
    name: '주연',
    desc: '장수 관심 +18 · 충성 +10. 선물 가능.',
    price: 480,
    icon: '宴',
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 10, favor: 18 },
    effect: { type: 'favor', amount: 18, loyalty: 10 },
  },
  famous_tea: {
    id: 'famous_tea',
    name: '명차',
    desc: '소박한 선물. 충성 +6 · 관심 +10.',
    price: 280,
    icon: '茶',
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 6, favor: 10 },
    effect: { type: 'favor', amount: 10, loyalty: 6 },
  },
  jade_pendant: {
    id: 'jade_pendant',
    name: '옥패',
    desc: '고급 선물. 충성 +16 · 관심 +14.',
    price: 720,
    icon: '玉',
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 16, favor: 14 },
    effect: { type: 'loyalty', amount: 16, favor: 14 },
  },
  gold_ornament: {
    id: 'gold_ornament',
    name: '금장신구',
    desc: '호화로운 선물. 충성 +22 · 관심 +12.',
    price: 980,
    icon: '飾',
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 22, favor: 12 },
    effect: { type: 'loyalty', amount: 22, favor: 12 },
  },
  pearl_box: {
    id: 'pearl_box',
    name: '진주함',
    desc: '희귀 예물. 충성 +28 · 관심 +20.',
    price: 2100,
    icon: '珠',
    rare: true,
    needsGeneral: true,
    giftable: true,
    gift: { loyalty: 28, favor: 20 },
    effect: { type: 'loyalty', amount: 28, favor: 20 },
  },
  war_manual: {
    id: 'war_manual',
    name: '병법서',
    desc: '장수 통솔 +3 (최대 100).',
    price: 900,
    icon: '策',
    needsGeneral: true,
    effect: { type: 'stat', stat: 'lea', amount: 3 },
  },
  blade_oil: {
    id: 'blade_oil',
    name: '보도수',
    desc: '장수 무력 +3 (최대 100).',
    price: 900,
    icon: '刀',
    needsGeneral: true,
    effect: { type: 'stat', stat: 'war', amount: 3 },
  },
  wisdom_scroll: {
    id: 'wisdom_scroll',
    name: '지략서',
    desc: '장수 지력 +3 (최대 100).',
    price: 900,
    icon: '巻',
    needsGeneral: true,
    effect: { type: 'stat', stat: 'int', amount: 3 },
  },
  fire_arrow: {
    id: 'fire_arrow',
    name: '화전',
    desc: '다음 아군 공격 전력 +25%.',
    price: 750,
    icon: '火',
    effect: { type: 'battle_buff', mult: 1.25 },
  },
  tiger_tally: {
    id: 'tiger_tally',
    name: '호부',
    desc: '다음 전투에서 팀당 병력 상한 +2,500.',
    price: 900,
    icon: '符',
    effect: { type: 'troop_cap_buff', amount: 2500 },
  },
  command_drum: {
    id: 'command_drum',
    name: '전고',
    desc: '다음 전투에서 팀당 병력 상한 +4,500.',
    price: 1400,
    icon: '鼓',
    effect: { type: 'troop_cap_buff', amount: 4500 },
  },
  great_banner: {
    id: 'great_banner',
    name: '대장기',
    desc: '다음 전투에서 팀당 병력 상한 +8,000 (희귀).',
    price: 2800,
    icon: '纛',
    rare: true,
    effect: { type: 'troop_cap_buff', amount: 8000 },
  },
  medicine_book: {
    id: 'medicine_book',
    name: '청낭서',
    desc: '아군 전원 충성 +8.',
    price: 1100,
    icon: '醫',
    effect: { type: 'loyalty_all', amount: 8 },
  },
  red_hare: {
    id: 'red_hare',
    name: '적토마',
    desc: '장수 무력 +6 (희귀).',
    price: 2200,
    icon: '馬',
    rare: true,
    needsGeneral: true,
    effect: { type: 'stat', stat: 'war', amount: 6 },
  },
  twin_swords: {
    id: 'twin_swords',
    name: '자웅일대검',
    desc: '장수 통솔·무력 +2.',
    price: 1600,
    icon: '劍',
    rare: true,
    needsGeneral: true,
    effect: { type: 'stats', stats: { lea: 2, war: 2 } },
  },
  // —— 전용 무기 (장착) ——
  green_dragon: {
    id: 'green_dragon',
    name: '청룡언월도',
    desc: '관우 전용. 무력+10 · 돌파 확률 상승.',
    price: 3200,
    icon: '關刀',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['guanyu'],
    effect: { type: 'equip_weapon', war: 10, lea: 2, skillBonus: 0.12 },
  },
  serpent_spear: {
    id: 'serpent_spear',
    name: '장팔사모',
    desc: '장비 전용. 무력+9 · 돌파 강화.',
    price: 2800,
    icon: '蛇矛',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['zhangfei'],
    effect: { type: 'equip_weapon', war: 9, lea: 1, skillBonus: 0.1 },
  },
  sky_halberd: {
    id: 'sky_halberd',
    name: '방천화극',
    desc: '여포 전용. 무력+12 · 매복·돌파 강화.',
    price: 3600,
    icon: '畫戟',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['lvbu'],
    effect: { type: 'equip_weapon', war: 12, lea: 2, skillBonus: 0.14 },
  },
  yitian_blade: {
    id: 'yitian_blade',
    name: '의천검',
    desc: '조조 전용. 통솔+4 · 무력+5 · 함정 강화.',
    price: 3000,
    icon: '倚天',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['caocao'],
    effect: { type: 'equip_weapon', war: 5, lea: 4, int: 2, skillBonus: 0.1 },
  },
  blue_steel: {
    id: 'blue_steel',
    name: '청강검',
    desc: '조운 전용. 무력+8 · 통솔+3.',
    price: 2600,
    icon: '青釭',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['zhaoyun'],
    effect: { type: 'equip_weapon', war: 8, lea: 3, skillBonus: 0.1 },
  },
  wind_bow: {
    id: 'wind_bow',
    name: '보풍궁',
    desc: '황충 전용. 무력+7 · 연노 강화.',
    price: 2400,
    icon: '弓',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['huangzhong'],
    effect: { type: 'equip_weapon', war: 7, lea: 2, skillBonus: 0.15 },
  },
  iron_flute: {
    id: 'iron_flute',
    name: '철적',
    desc: '주유 전용. 지력+6 · 화공·수공 강화.',
    price: 2500,
    icon: '笛',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['zhouyu'],
    effect: { type: 'equip_weapon', int: 6, lea: 2, war: 2, skillBonus: 0.14 },
  },
  feather_fan: {
    id: 'feather_fan',
    name: '우선',
    desc: '제갈량 전용. 지력+8 · 화공·수공 강화.',
    price: 3000,
    icon: '扇',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['zhugeliang'],
    effect: { type: 'equip_weapon', int: 8, lea: 3, skillBonus: 0.15 },
  },
  dual_halberd: {
    id: 'dual_halberd',
    name: '쌍철극',
    desc: '전위 전용. 무력+9.',
    price: 2200,
    icon: '雙戟',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['dianwei'],
    effect: { type: 'equip_weapon', war: 9, skillBonus: 0.08 },
  },
  tiger_mace: {
    id: 'tiger_mace',
    name: '호두대칼',
    desc: '허저 전용. 무력+9.',
    price: 2200,
    icon: '刀',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: ['xuchu'],
    effect: { type: 'equip_weapon', war: 9, skillBonus: 0.08 },
  },
  black_pommel: {
    id: 'black_pommel',
    name: '칠성보도',
    desc: '왕후·명장용. 무력+4 · 지력+3 (제한 없음).',
    price: 2000,
    icon: '寶刀',
    rare: true,
    needsGeneral: true,
    slot: 'weapon',
    exclusiveTo: null,
    effect: { type: 'equip_weapon', war: 4, int: 3, skillBonus: 0.05 },
  },
};

/** 시장에서 항상 파는 일반 품목 */
export const SHOP_COMMON = [
  'gold_bag',
  'grain_sack',
  'draft_order',
  'farm_guide',
  'trade_secret',
  'wall_blueprint',
  'calm_pill',
  'silk_gift',
  'wine_feast',
  'famous_tea',
  'jade_pendant',
  'gold_ornament',
  'war_manual',
  'blade_oil',
  'wisdom_scroll',
  'fire_arrow',
  'tiger_tally',
  'command_drum',
  'medicine_book',
];

/** 점령 시 전리품 후보 */
export const LOOT_POOL = [
  'gold_bag',
  'grain_sack',
  'draft_order',
  'calm_pill',
  'silk_gift',
  'wine_feast',
  'famous_tea',
  'jade_pendant',
  'gold_ornament',
  'pearl_box',
  'fire_arrow',
  'tiger_tally',
  'command_drum',
  'war_manual',
  'blade_oil',
  'wisdom_scroll',
  'medicine_book',
  'red_hare',
  'twin_swords',
  'great_banner',
  'green_dragon',
  'serpent_spear',
  'sky_halberd',
  'yitian_blade',
  'blue_steel',
  'wind_bow',
  'iron_flute',
  'feather_fan',
  'black_pommel',
];

export function createInitialState(playerFaction, eraId = DEFAULT_ERA) {
  const era = getEra(eraId);
  const startYear = era.year;
  const startMonth = era.month ?? 0;
  const factionOf = (fid) => resolveFaction(fid, era.id);

  const cityState = {};
  Object.values(CITIES).forEach((c) => {
    cityState[c.id] = {
      owner: null,
      gold: 800 + Math.floor(c.commerce * 8),
      food: 1200 + Math.floor(c.farm * 12),
      troops: 3000 + Math.floor(c.defense * 40),
      farm: c.farm,
      commerce: c.commerce,
      defense: c.defense,
      generalIds: [],
      actedThisMonth: false,
      governorId: null,
    };
  });

  // 시대별 세력 영토 (시작 성이 있는 세력만, 중복 시 선점 유지)
  const claimOrder = era.playable?.length ? era.playable : Object.keys(FACTIONS);
  claimOrder.forEach((fid) => {
    const f = factionOf(fid);
    const cities = [...new Set(f.startCities || [])];
    cities.forEach((cid, i) => {
      if (!cityState[cid] || cityState[cid].owner) return;
      cityState[cid].owner = fid;
      cityState[cid].troops = 5000 + (i === 0 ? 4000 : 2000);
      cityState[cid].gold = 2000 + (i === 0 ? 1500 : 500);
      cityState[cid].food = 3000 + (i === 0 ? 2000 : 800);
    });
  });

  Object.keys(cityState).forEach((cid) => {
    if (!cityState[cid].owner) {
      cityState[cid].owner = 'neutral';
      cityState[cid].troops = 2500 + Math.floor(Math.random() * 2000);
    }
  });

  const gFaction = era.generalFaction || {};
  const gCity = era.generalCity || {};

  const generals = GENERALS.map((g) => {
    const life = resolveLife(g.id);
    const dormant = life.born > startYear;
    const deadAlready = life.death != null && life.death < startYear;
    let faction = gFaction[g.id] ?? g.faction;
    let city = gCity[g.id] ?? g.city;
    // 소속 세력 영토가 없으면 재야 처리 (플레이 가능 세력만)
    if (faction !== 'free' && FACTIONS[faction]) {
      const owned = (factionOf(faction).startCities || []).filter((id) => cityState[id]);
      if (!owned.length) faction = 'free';
      else if (!owned.includes(city)) city = owned[0];
    }

    let favor = 20;
    if (faction === playerFaction) favor = 62 + Math.floor(g.cha / 8);
    else if (faction === 'free') favor = 18 + Math.floor(g.cha / 6);
    else favor = 8 + Math.floor(g.cha / 12);
    favor = Math.min(95, favor);
    const rulerName = factionOf(playerFaction).ruler;
    const isRuler = g.name === rulerName;
    return {
      ...g,
      faction,
      city,
      hp: 100,
      loyalty: faction === 'free' ? 48 : faction === playerFaction ? 88 : 85,
      favor: isRuler ? 100 : favor,
      alive: !dormant && !deadAlready,
      dormant,
      birthYear: life.born,
      deathYear: life.death,
      activeFrom: life.activeFrom,
      skillIds: [...(GENERAL_SKILLS[g.id] || [])],
      weaponId: GENERAL_START_WEAPON[g.id] || null,
      gender: FEMALE_IDS.has(g.id) ? 'f' : 'm',
      oathIds: [],
      spouseId: null,
      fatherId: null,
      motherId: null,
      childIds: [],
      marriedMonths: 0,
      monthsSinceBirth: 99,
      originFaction: faction === 'free' ? null : faction,
      formerFaction: null,
      recruitBonus: 0,
    };
  });

  const byId = Object.fromEntries(generals.map((g) => [g.id, g]));
  START_BROTHERHOODS.forEach((group) => {
    const members = group.map((id) => byId[id]).filter((g) => g && g.alive);
    if (members.length < 2) return;
    const ids = members.map((g) => g.id);
    members.forEach((g) => {
      g.oathIds = ids.filter((id) => id !== g.id);
    });
  });
  START_MARRIAGES.forEach(([a, b]) => {
    const ga = byId[a];
    const gb = byId[b];
    if (!ga || !gb || !ga.alive || !gb.alive) return;
    ga.spouseId = b;
    gb.spouseId = a;
  });
  Object.entries(GENEALOGY).forEach(([childId, rel]) => {
    const child = byId[childId];
    if (!child) return;
    if (rel.father) child.fatherId = rel.father;
    if (rel.mother) child.motherId = rel.mother;
    if (rel.father && byId[rel.father] && !byId[rel.father].childIds.includes(childId)) {
      byId[rel.father].childIds.push(childId);
    }
    if (rel.mother && byId[rel.mother] && !byId[rel.mother].childIds.includes(childId)) {
      byId[rel.mother].childIds.push(childId);
    }
  });

  const playerRulerName = factionOf(playerFaction).ruler;
  const ruler = generals.find((g) => g.alive && g.faction === playerFaction && g.name === playerRulerName);
  if (ruler) {
    (ruler.oathIds || []).forEach((id) => {
      if (byId[id]) byId[id].favor = Math.min(100, byId[id].favor + 20);
    });
    if (ruler.spouseId && byId[ruler.spouseId]) {
      byId[ruler.spouseId].favor = Math.min(100, byId[ruler.spouseId].favor + 25);
    }
    (ruler.childIds || []).forEach((id) => {
      if (byId[id]) byId[id].favor = Math.min(100, byId[id].favor + 15);
    });
  }

  // 배치 초기화 후 재배치
  Object.values(cityState).forEach((cs) => {
    cs.generalIds = [];
  });

  generals.forEach((g) => {
    if (!g.alive || g.dormant) return;
    let cityId = g.city;
    if (g.faction !== 'free' && FACTIONS[g.faction]) {
      const owned = Object.keys(cityState).filter((id) => cityState[id].owner === g.faction);
      if (!owned.includes(cityId)) {
        cityId = owned[0] || cityId;
        g.city = cityId;
      }
      if (cityId && cityState[cityId]) cityState[cityId].generalIds.push(g.id);
    } else {
      // 재야 → 중립 성
      if (!cityId || cityState[cityId]?.owner !== 'neutral') {
        const neutrals = Object.keys(cityState).filter((id) => cityState[id].owner === 'neutral');
        cityId = neutrals[Math.floor(Math.random() * neutrals.length)] || 'wan';
        g.city = cityId;
      }
      if (cityState[cityId] && !cityState[cityId].generalIds.includes(g.id)) {
        cityState[cityId].generalIds.push(g.id);
      }
    }
  });

  const pf = factionOf(playerFaction);
  return {
    playerFaction,
    eraId: era.id,
    year: startYear,
    month: startMonth,
    startYear,
    rulerName: pf.ruler,
    rulerGeneralId: ruler?.id || generals.find((g) => g.name === pf.ruler)?.id || null,
    cities: cityState,
    generals,
    selectedCity: null,
    log: [`[${era.name}] ${pf.ruler}이(가) 천하를 향해 출정하였다.`],
    gameOver: null,
    storySeen: [],
    storyLog: [],
    inventory: {
      gold_bag: 1,
      grain_sack: 1,
      calm_pill: 1,
      black_pommel: 1,
    },
    battleBuff: null,
    troopCapBuff: null,
    shopRare: null,
    marches: [],
    marchSeq: 0,
    missions: [],
    missionSeq: 0,
    emergedEras: [era.id],
  };
}
