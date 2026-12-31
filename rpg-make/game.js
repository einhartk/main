(() => {
  const names = ['민트 슬라임', '버섯 도깨비', '돌뿔 멧돼지', '밤송이 정령', '서리 펭귄 기사', '달빛 호박 유령', '수정 골렘', '불꽃 여우', '달빛 나방', '심해 등불물고기'];
  const THEMES = [
    { id: 'meadow', name: '반짝이는 초원' },
    { id: 'forest', name: '노을 버섯 숲' },
    { id: 'snow', name: '설산 유적' },
    { id: 'citadel', name: '별빛 성채' }
  ];
  const getTheme = stage => THEMES[Math.min(THEMES.length - 1, Math.floor((Math.max(1, stage) - 1) / 50))];

  const SKINS = [
    { id: 'default', name: '견습 마법사', rarity: 'common', rarityLabel: '기본', own: { hp: 3 }, ownDesc: lv => `보유: 체력 +${3 * lv}` },
    { id: 'sprout', name: '민트 새싹 마법사', rarity: 'common', rarityLabel: '일반', own: { goldPct: 1 }, ownDesc: lv => `보유: 골드 +${lv}%` },
    { id: 'strawberry', name: '딸기 우유 마법사', rarity: 'common', rarityLabel: '일반', own: { hp: 3 }, ownDesc: lv => `보유: 체력 +${3 * lv}` },
    { id: 'ocean', name: '바다빛 견습생', rarity: 'common', rarityLabel: '일반', own: { crit: 0.1 }, ownDesc: lv => `보유: 치명타 +${(0.1 * lv).toFixed(1)}%` },
    { id: 'clover', name: '네잎 클로버 여행자', rarity: 'uncommon', rarityLabel: '고급', own: { hp: 3, goldPct: 0.5 }, ownDesc: lv => `보유: 체력 +${3 * lv} · 골드 +${(0.5 * lv).toFixed(1)}%` },
    { id: 'starlight', name: '황혼의 별빛술사', rarity: 'rare', rarityLabel: '희귀', own: { atk: 0.5 }, ownDesc: lv => `보유: 공격 +${(0.5 * lv).toFixed(1)}` },
    { id: 'fox', name: '여우불 무녀', rarity: 'rare', rarityLabel: '희귀', own: { crit: 0.2 }, ownDesc: lv => `보유: 치명타 +${(0.2 * lv).toFixed(1)}%` },
    { id: 'knight', name: '은빛 꼬마 기사', rarity: 'rare', rarityLabel: '희귀', own: { hp: 4 }, ownDesc: lv => `보유: 체력 +${4 * lv}` },
    { id: 'witch', name: '자수정 별 마녀', rarity: 'epic', rarityLabel: '영웅', own: { atk: 0.8, crit: 0.1, cdr: 0.1 }, ownDesc: lv => `보유: 공 +${(0.8 * lv).toFixed(1)} · 치명 +${(0.1 * lv).toFixed(1)}% · 쿨감 +0.1%(고정)` },
    { id: 'sun', name: '태양왕의 성직자', rarity: 'legend', rarityLabel: '전설', own: { atk: 1.5, goldPct: 1, cdr: 0.25 }, ownDesc: lv => `보유: 공격 +${(1.5 * lv).toFixed(1)} · 골드 +${lv}% · 쿨감 +0.25%(고정)` },
    { id: 'cat', name: '마법 고양이 술사', rarity: 'legend', rarityLabel: '전설', own: { atk: 1, crit: 0.2, goldPct: 1, cdr: 0.25 }, ownDesc: lv => `보유: 공 +${lv} · 치명 +${(0.2 * lv).toFixed(1)}% · 골드 +${lv}% · 쿨감 +0.25%(고정)` },
    { id: 'angel', name: '여명의 천사', rarity: 'legend', rarityLabel: '전설', own: { atk: 1.5, hp: 5, crit: 0.2, goldPct: 1, cdr: 0.3 }, ownDesc: lv => `보유: 공 +${(1.5 * lv).toFixed(1)} · 체력 +${5 * lv} · 치명 +${(0.2 * lv).toFixed(1)}% · 골드 +${lv}% · 쿨감 +0.3%(고정)` }
  ];

  const PETS = [
    { id: 'leafy', name: '잎새 요정', rarity: 'common', rarityLabel: '일반', own: { goldPct: 1 }, ownDesc: lv => `보유: 골드 +${lv}%`, desc: () => '동행: 골드 +4%' },
    { id: 'puchi', name: '솜뭉치 강아지', rarity: 'common', rarityLabel: '일반', own: { atk: 0.5 }, ownDesc: lv => `보유: 공격 +${(0.5 * lv).toFixed(1)}`, desc: () => '동행: 공격 +4%' },
    { id: 'drop', name: '이슬 슬라임 펫', rarity: 'common', rarityLabel: '일반', own: { hp: 4 }, ownDesc: lv => `보유: 체력 +${4 * lv}`, desc: () => '동행: 체력 +4% · 회복 +1' },
    { id: 'chick', name: '새싹 삐약이', rarity: 'uncommon', rarityLabel: '고급', own: { hp: 3, goldPct: 0.5 }, ownDesc: lv => `보유: 체력 +${3 * lv} · 골드 +${(0.5 * lv).toFixed(1)}%`, desc: () => '동행: 골드 +5% · 회복 +1' },
    { id: 'amber', name: '호박 여우', rarity: 'rare', rarityLabel: '희귀', own: { crit: 0.1 }, ownDesc: lv => `보유: 치명타 +${(0.1 * lv).toFixed(1)}%`, desc: () => '동행: 공격 +6% · 치명 +1%' },
    { id: 'owl', name: '달빛 부엉이', rarity: 'rare', rarityLabel: '희귀', own: { goldPct: 1.5 }, ownDesc: lv => `보유: 골드 +${(1.5 * lv).toFixed(1)}%`, desc: () => '동행: 골드 +6% · 방어 +1' },
    { id: 'bunny', name: '달토끼 요정', rarity: 'rare', rarityLabel: '희귀', own: { hp: 2, crit: 0.1 }, ownDesc: lv => `보유: 체력 +${2 * lv} · 치명 +${(0.1 * lv).toFixed(1)}%`, desc: () => '동행: 체력 +6% · 치명 +1%' },
    { id: 'unicorn', name: '별빛 꼬마 유니콘', rarity: 'epic', rarityLabel: '영웅', own: { atk: 0.8, crit: 0.1, cdr: 0.2 }, ownDesc: lv => `보유: 공 +${(0.8 * lv).toFixed(1)} · 치명 +${(0.1 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)`, desc: () => '동행: 공격 +7% · 치명 +1%' },
    { id: 'dragon', name: '별빛 아기용', rarity: 'legend', rarityLabel: '전설', own: { atk: 1, goldPct: 1.5, cdr: 0.3 }, ownDesc: lv => `보유: 공격 +${lv} · 골드 +${(1.5 * lv).toFixed(1)}% · 쿨감 +0.3%(고정)`, desc: () => '동행: 공 +8% · 골드 +8% · 치명 +2%' },
    { id: 'phoenix', name: '불꽃 아기봉황', rarity: 'legend', rarityLabel: '전설', own: { atk: 1, goldPct: 1, cdr: 0.3 }, ownDesc: lv => `보유: 공격 +${lv} · 골드 +${lv}% · 쿨감 +0.3%(고정)`, desc: () => '동행: 공 +9% · 회복 +2' }
  ];

  const SKILLS = [
    { id: 'fireball', name: '파이어볼', icon: '🔥', rarity: 'common', rarityLabel: '일반', cd: 4.0, kind: 'damage', target: 'single', maxTargets: 1, mult: 2.4, healRatio: 0, color: '#ff7b3b', own: { atk: 0.5 }, ownDesc: lv => `보유: 공격 +${(0.5 * lv).toFixed(1)}`, desc: lv => `[단일] ${Math.round((2.4 + (lv - 1) * 0.28) * 100)}% 화염구` },
    { id: 'wind', name: '윈드 커터', icon: '🌪️', rarity: 'common', rarityLabel: '일반', cd: 3.5, kind: 'damage', target: 'multi', maxTargets: 2, mult: 1.85, healRatio: 0, color: '#5be3b8', own: { crit: 0.1 }, ownDesc: lv => `보유: 치명타 +${(0.1 * lv).toFixed(1)}%`, desc: lv => `[다수 2체] ${Math.round((1.85 + (lv - 1) * 0.22) * 100)}% 참격` },
    { id: 'heal', name: '새싹 치유', icon: '💚', rarity: 'common', rarityLabel: '일반', cd: 6.0, kind: 'heal', target: 'self', maxTargets: 0, mult: 0, healRatio: 0.22, color: '#6ee79c', own: { hp: 4 }, ownDesc: lv => `보유: 체력 +${4 * lv}`, desc: lv => `[자신] 체력 ${Math.round((0.22 + (lv - 1) * 0.04) * 100)}% 회복` },
    { id: 'leaf', name: '잎날 회오리', icon: '🍃', rarity: 'uncommon', rarityLabel: '고급', cd: 4.2, kind: 'damage', target: 'multi', maxTargets: 2, mult: 2.0, healRatio: 0, color: '#63d988', own: { atk: 0.5, hp: 2 }, ownDesc: lv => `보유: 공 +${(0.5 * lv).toFixed(1)} · 체력 +${2 * lv}`, desc: lv => `[다수 2체] ${Math.round((2.0 + (lv - 1) * 0.24) * 100)}% 자연 참격` },
    { id: 'ice', name: '아이스 노바', icon: '❄️', rarity: 'rare', rarityLabel: '희귀', cd: 5.5, kind: 'damage', target: 'aoe', maxTargets: 99, mult: 2.1, healRatio: 0, color: '#6dd5ff', own: { hp: 5 }, ownDesc: lv => `보유: 체력 +${5 * lv}`, desc: lv => `[전체] ${Math.round((2.1 + (lv - 1) * 0.26) * 100)}% 빙결` },
    { id: 'thunder', name: '썬더 스트라이크', icon: '⚡', rarity: 'rare', rarityLabel: '희귀', cd: 6.0, kind: 'damage', target: 'multi', maxTargets: 3, mult: 2.45, healRatio: 0, color: '#ffe066', own: { atk: 0.5 }, ownDesc: lv => `보유: 공격 +${(0.5 * lv).toFixed(1)}`, desc: lv => `[다수 3체] ${Math.round((2.45 + (lv - 1) * 0.30) * 100)}% 낙뢰` },
    { id: 'poison', name: '맹독 가시', icon: '🌿', rarity: 'rare', rarityLabel: '희귀', cd: 5.0, kind: 'damage', target: 'multi', maxTargets: 3, mult: 2.25, healRatio: 0, color: '#6ee868', own: { crit: 0.2 }, ownDesc: lv => `보유: 치명타 +${(0.2 * lv).toFixed(1)}%`, desc: lv => `[다수 3체] ${Math.round((2.25 + (lv - 1) * 0.28) * 100)}% 독 가시` },
    { id: 'void', name: '보라빛 중력파', icon: '🌀', rarity: 'epic', rarityLabel: '영웅', cd: 6.8, kind: 'damage', target: 'aoe', maxTargets: 99, mult: 2.8, healRatio: 0, color: '#b484f2', own: { atk: 1.0, crit: 0.1, cdr: 0.2 }, ownDesc: lv => `보유: 공 +${lv.toFixed(1)} · 치명 +${(0.1 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)`, desc: lv => `[전체] ${Math.round((2.8 + (lv - 1) * 0.34) * 100)}% 암흑 파동` },
    { id: 'meteor', name: '스타라이트 메테오', icon: '☄️', rarity: 'legend', rarityLabel: '전설', cd: 8.0, kind: 'damage', target: 'aoe', maxTargets: 99, mult: 3.8, healRatio: 0, color: '#c9a6ff', own: { atk: 1.5, crit: 0.2, cdr: 0.3 }, ownDesc: lv => `보유: 공 +${(1.5 * lv).toFixed(1)} · 치명 +${(0.2 * lv).toFixed(1)}% · 쿨감 +0.3%(고정)`, desc: lv => `[전체] ${Math.round((3.8 + (lv - 1) * 0.48) * 100)}% 유성우` },
    { id: 'blessing', name: '태양의 축복', icon: '✨', rarity: 'legend', rarityLabel: '전설', cd: 9.0, kind: 'hybrid', target: 'aoe', maxTargets: 99, mult: 2.0, healRatio: 0.35, color: '#ffd659', own: { hp: 8, goldPct: 1, cdr: 0.3 }, ownDesc: lv => `보유: 체력 +${8 * lv} · 골드 +${lv}% · 쿨감 +0.3%(고정)`, desc: lv => `[전체·자신] 회복 ${Math.round((0.35 + (lv - 1) * 0.05) * 100)}% · ${Math.round((2.0 + (lv - 1) * 0.25) * 100)}%` },
    { id: 'frost', name: '빙하 폭풍', icon: '🧊', rarity: 'legend', rarityLabel: '전설', cd: 8.5, kind: 'hybrid', target: 'aoe', maxTargets: 99, mult: 2.8, healRatio: 0.18, color: '#8ae8ff', own: { atk: 1, hp: 6, goldPct: 1, cdr: 0.4 }, ownDesc: lv => `보유: 공 +${lv} · 체력 +${6 * lv} · 골드 +${lv}% · 쿨감 +0.4%(고정)`, desc: lv => `[전체·자신] 회복 ${Math.round((0.18 + (lv - 1) * 0.03) * 100)}% · ${Math.round((2.8 + (lv - 1) * 0.35) * 100)}%` }
  ];

  const GEARS = [
    // 무기 (20종: 등급별 4종)
    { id: 'w_wood', kind: 'weapon', kindLabel: '무기', icon: '🪵', name: '나무 지팡이', rarity: 'common', rarityLabel: '일반', own: { atk: 0.3 }, ownDesc: lv => `보유: 공 +${(0.3 * lv).toFixed(1)}` },
    { id: 'w_iron', kind: 'weapon', kindLabel: '무기', icon: '🗡️', name: '철빛 단검', rarity: 'common', rarityLabel: '일반', own: { atk: 0.4 }, ownDesc: lv => `보유: 공 +${(0.4 * lv).toFixed(1)}` },
    { id: 'w_club', kind: 'weapon', kindLabel: '무기', icon: '🏏', name: '목재 방망이', rarity: 'common', rarityLabel: '일반', own: { atk: 0.3, hp: 1 }, ownDesc: lv => `보유: 공 +${(0.3 * lv).toFixed(1)} · 체 +${lv}` },
    { id: 'w_sling', kind: 'weapon', kindLabel: '무기', icon: '🪃', name: '나무 부메랑', rarity: 'common', rarityLabel: '일반', own: { atk: 0.2, crit: 0.1 }, ownDesc: lv => `보유: 공 +${(0.2 * lv).toFixed(1)} · 치명 +${(0.1 * lv).toFixed(1)}%` },
    { id: 'w_dagger', kind: 'weapon', kindLabel: '무기', icon: '🔪', name: '강철 칼날', rarity: 'uncommon', rarityLabel: '고급', own: { atk: 0.6 }, ownDesc: lv => `보유: 공 +${(0.6 * lv).toFixed(1)}` },
    { id: 'w_bow', kind: 'weapon', kindLabel: '무기', icon: '🏹', name: '사냥 활', rarity: 'uncommon', rarityLabel: '고급', own: { atk: 0.5, crit: 0.1 }, ownDesc: lv => `보유: 공 +${(0.5 * lv).toFixed(1)} · 치명 +${(0.1 * lv).toFixed(1)}%` },
    { id: 'w_axe', kind: 'weapon', kindLabel: '무기', icon: '🪓', name: '벌목 도끼', rarity: 'uncommon', rarityLabel: '고급', own: { atk: 0.7 }, ownDesc: lv => `보유: 공 +${(0.7 * lv).toFixed(1)}` },
    { id: 'w_spear', kind: 'weapon', kindLabel: '무기', icon: '🔱', name: '파도 삼지창', rarity: 'uncommon', rarityLabel: '고급', own: { atk: 0.6, goldPct: 0.2 }, ownDesc: lv => `보유: 공 +${(0.6 * lv).toFixed(1)} · 골드 +${(0.2 * lv).toFixed(1)}%` },
    { id: 'w_crystal', kind: 'weapon', kindLabel: '무기', icon: '🔮', name: '수정 지팡이', rarity: 'rare', rarityLabel: '희귀', own: { atk: 1.0, crit: 0.1 }, ownDesc: lv => `보유: 공 +${lv.toFixed(1)} · 치명 +${(0.1 * lv).toFixed(1)}%` },
    { id: 'w_flame', kind: 'weapon', kindLabel: '무기', icon: '🔥', name: '홍련의 스태프', rarity: 'rare', rarityLabel: '희귀', own: { atk: 1.2 }, ownDesc: lv => `보유: 공 +${(1.2 * lv).toFixed(1)}` },
    { id: 'w_frost', kind: 'weapon', kindLabel: '무기', icon: '❄️', name: '서리 완드', rarity: 'rare', rarityLabel: '희귀', own: { atk: 0.9, def: 0.3 }, ownDesc: lv => `보유: 공 +${(0.9 * lv).toFixed(1)} · 방 +${(0.3 * lv).toFixed(1)}` },
    { id: 'w_bolt', kind: 'weapon', kindLabel: '무기', icon: '⚡', name: '번개 로드', rarity: 'rare', rarityLabel: '희귀', own: { atk: 1.0, crit: 0.2 }, ownDesc: lv => `보유: 공 +${lv.toFixed(1)} · 치명 +${(0.2 * lv).toFixed(1)}%` },
    { id: 'w_sword', kind: 'weapon', kindLabel: '무기', icon: '⚔️', name: '쌍둥이 명검', rarity: 'epic', rarityLabel: '영웅', own: { atk: 1.6, crit: 0.2, cdr: 0.1 }, ownDesc: lv => `보유: 공 +${(1.6 * lv).toFixed(1)} · 치명 +${(0.2 * lv).toFixed(1)}% · 쿨감 +0.1%(고정)` },
    { id: 'w_arcane', kind: 'weapon', kindLabel: '무기', icon: '🪄', name: '아케인 지팡이', rarity: 'epic', rarityLabel: '영웅', own: { atk: 1.8, cdr: 0.1 }, ownDesc: lv => `보유: 공 +${(1.8 * lv).toFixed(1)} · 쿨감 +0.1%(고정)` },
    { id: 'w_hammer', kind: 'weapon', kindLabel: '무기', icon: '🔨', name: '폭풍 망치', rarity: 'epic', rarityLabel: '영웅', own: { atk: 1.5, hp: 4, cdr: 0.1 }, ownDesc: lv => `보유: 공 +${(1.5 * lv).toFixed(1)} · 체 +${4 * lv} · 쿨감 +0.1%(고정)` },
    { id: 'w_star', kind: 'weapon', kindLabel: '무기', icon: '💫', name: '유성 오브', rarity: 'epic', rarityLabel: '영웅', own: { atk: 1.5, goldPct: 0.4, cdr: 0.1 }, ownDesc: lv => `보유: 공 +${(1.5 * lv).toFixed(1)} · 골드 +${(0.4 * lv).toFixed(1)}% · 쿨감 +0.1%(고정)` },
    { id: 'w_astral', kind: 'weapon', kindLabel: '무기', icon: '🌟', name: '별빛 로드', rarity: 'legend', rarityLabel: '전설', own: { atk: 2.4, crit: 0.3, cdr: 0.2 }, ownDesc: lv => `보유: 공 +${(2.4 * lv).toFixed(1)} · 치명 +${(0.3 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)` },
    { id: 'w_sun', kind: 'weapon', kindLabel: '무기', icon: '☀️', name: '태양왕의 홀', rarity: 'legend', rarityLabel: '전설', own: { atk: 2.6, goldPct: 0.6, cdr: 0.2 }, ownDesc: lv => `보유: 공 +${(2.6 * lv).toFixed(1)} · 골드 +${(0.6 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)` },
    { id: 'w_galaxy', kind: 'weapon', kindLabel: '무기', icon: '🌌', name: '은하의 서', rarity: 'legend', rarityLabel: '전설', own: { atk: 2.5, crit: 0.2, goldPct: 0.3, cdr: 0.2 }, ownDesc: lv => `보유: 공 +${(2.5 * lv).toFixed(1)} · 치명 +${(0.2 * lv).toFixed(1)}% · 골드 +${(0.3 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)` },
    { id: 'w_comet', kind: 'weapon', kindLabel: '무기', icon: '☄️', name: '혜성 창', rarity: 'legend', rarityLabel: '전설', own: { atk: 2.8, crit: 0.2, cdr: 0.2 }, ownDesc: lv => `보유: 공 +${(2.8 * lv).toFixed(1)} · 치명 +${(0.2 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)` },
    // 방어구 (20종: 등급별 4종)
    { id: 'a_cloth', kind: 'armor', kindLabel: '방어구', icon: '🧣', name: '견습 망토', rarity: 'common', rarityLabel: '일반', own: { hp: 2 }, ownDesc: lv => `보유: 체 +${2 * lv}` },
    { id: 'a_leather', kind: 'armor', kindLabel: '방어구', icon: '🦺', name: '모험가 조끼', rarity: 'common', rarityLabel: '일반', own: { hp: 3, def: 0.2 }, ownDesc: lv => `보유: 체 +${3 * lv} · 방 +${(0.2 * lv).toFixed(1)}` },
    { id: 'a_hat', kind: 'armor', kindLabel: '방어구', icon: '🧢', name: '여행자 모자', rarity: 'common', rarityLabel: '일반', own: { hp: 2, goldPct: 0.1 }, ownDesc: lv => `보유: 체 +${2 * lv} · 골드 +${(0.1 * lv).toFixed(1)}%` },
    { id: 'a_boot', kind: 'armor', kindLabel: '방어구', icon: '🥾', name: '가죽 장화', rarity: 'common', rarityLabel: '일반', own: { hp: 2, regen: 0.2 }, ownDesc: lv => `보유: 체 +${2 * lv} · 회복 +${(0.2 * lv).toFixed(1)}` },
    { id: 'a_gloves', kind: 'armor', kindLabel: '방어구', icon: '🧤', name: '전투 장갑', rarity: 'uncommon', rarityLabel: '고급', own: { hp: 4, atk: 0.2 }, ownDesc: lv => `보유: 체 +${4 * lv} · 공 +${(0.2 * lv).toFixed(1)}` },
    { id: 'a_shoes', kind: 'armor', kindLabel: '방어구', icon: '👟', name: '민첩 신발', rarity: 'uncommon', rarityLabel: '고급', own: { hp: 4, crit: 0.1 }, ownDesc: lv => `보유: 체 +${4 * lv} · 치명 +${(0.1 * lv).toFixed(1)}%` },
    { id: 'a_hood', kind: 'armor', kindLabel: '방어구', icon: '🧥', name: '사냥 외투', rarity: 'uncommon', rarityLabel: '고급', own: { hp: 5, def: 0.2 }, ownDesc: lv => `보유: 체 +${5 * lv} · 방 +${(0.2 * lv).toFixed(1)}` },
    { id: 'a_ribbon', kind: 'armor', kindLabel: '방어구', icon: '🎀', name: '리본 매듭', rarity: 'uncommon', rarityLabel: '고급', own: { hp: 4, regen: 0.3 }, ownDesc: lv => `보유: 체 +${4 * lv} · 회복 +${(0.3 * lv).toFixed(1)}` },
    { id: 'a_silk', kind: 'armor', kindLabel: '방어구', icon: '👘', name: '별빛 로브', rarity: 'rare', rarityLabel: '희귀', own: { hp: 7, regen: 0.4 }, ownDesc: lv => `보유: 체 +${7 * lv} · 회복 +${(0.4 * lv).toFixed(1)}` },
    { id: 'a_scale', kind: 'armor', kindLabel: '방어구', icon: '🛡️', name: '용린 흉갑', rarity: 'rare', rarityLabel: '희귀', own: { hp: 8, def: 0.5 }, ownDesc: lv => `보유: 체 +${8 * lv} · 방 +${(0.5 * lv).toFixed(1)}` },
    { id: 'a_helm', kind: 'armor', kindLabel: '방어구', icon: '🪖', name: '기사 투구', rarity: 'rare', rarityLabel: '희귀', own: { hp: 7, def: 0.4 }, ownDesc: lv => `보유: 체 +${7 * lv} · 방 +${(0.4 * lv).toFixed(1)}` },
    { id: 'a_ring', kind: 'armor', kindLabel: '방어구', icon: '💍', name: '수호의 반지', rarity: 'rare', rarityLabel: '희귀', own: { hp: 6, goldPct: 0.3 }, ownDesc: lv => `보유: 체 +${6 * lv} · 골드 +${(0.3 * lv).toFixed(1)}%` },
    { id: 'a_gi', kind: 'armor', kindLabel: '방어구', icon: '🥋', name: '무도의 도복', rarity: 'epic', rarityLabel: '영웅', own: { hp: 10, atk: 0.4, cdr: 0.1 }, ownDesc: lv => `보유: 체 +${10 * lv} · 공 +${(0.4 * lv).toFixed(1)} · 쿨감 +0.1%(고정)` },
    { id: 'a_amulet', kind: 'armor', kindLabel: '방어구', icon: '🧿', name: '마안의 부적', rarity: 'epic', rarityLabel: '영웅', own: { hp: 10, regen: 0.6, cdr: 0.1 }, ownDesc: lv => `보유: 체 +${10 * lv} · 회복 +${(0.6 * lv).toFixed(1)} · 쿨감 +0.1%(고정)` },
    { id: 'a_wing', kind: 'armor', kindLabel: '방어구', icon: '🪽', name: '천사의 날개', rarity: 'epic', rarityLabel: '영웅', own: { hp: 11, def: 0.7, cdr: 0.1 }, ownDesc: lv => `보유: 체 +${11 * lv} · 방 +${(0.7 * lv).toFixed(1)} · 쿨감 +0.1%(고정)` },
    { id: 'a_emblem', kind: 'armor', kindLabel: '방어구', icon: '⚜️', name: '왕실 문장', rarity: 'epic', rarityLabel: '영웅', own: { hp: 10, goldPct: 0.5, cdr: 0.1 }, ownDesc: lv => `보유: 체 +${10 * lv} · 골드 +${(0.5 * lv).toFixed(1)}% · 쿨감 +0.1%(고정)` },
    { id: 'a_moon', kind: 'armor', kindLabel: '방어구', icon: '🌙', name: '월광의 예복', rarity: 'legend', rarityLabel: '전설', own: { hp: 14, goldPct: 0.7, cdr: 0.2 }, ownDesc: lv => `보유: 체 +${14 * lv} · 골드 +${(0.7 * lv).toFixed(1)}% · 쿨감 +0.2%(고정)` },
    { id: 'a_aegis', kind: 'armor', kindLabel: '방어구', icon: '💠', name: '수호자의 갑주', rarity: 'legend', rarityLabel: '전설', own: { hp: 16, def: 1.0, cdr: 0.2 }, ownDesc: lv => `보유: 체 +${16 * lv} · 방 +${lv.toFixed(1)} · 쿨감 +0.2%(고정)` },
    { id: 'a_crown', kind: 'armor', kindLabel: '방어구', icon: '👑', name: '불멸의 왕관', rarity: 'legend', rarityLabel: '전설', own: { hp: 15, atk: 0.6, cdr: 0.2 }, ownDesc: lv => `보유: 체 +${15 * lv} · 공 +${(0.6 * lv).toFixed(1)} · 쿨감 +0.2%(고정)` },
    { id: 'a_halo', kind: 'armor', kindLabel: '방어구', icon: '😇', name: '성자의 후광', rarity: 'legend', rarityLabel: '전설', own: { hp: 15, regen: 1.0, cdr: 0.2 }, ownDesc: lv => `보유: 체 +${15 * lv} · 회복 +${lv.toFixed(1)} · 쿨감 +0.2%(고정)` }
  ];
  const WEAPONS = GEARS.filter(v => v.kind === 'weapon');
  const ARMORS = GEARS.filter(v => v.kind === 'armor');
  const GEAR_TIERS = ['common', 'uncommon', 'rare', 'epic', 'legend'];
  const buildGearPool = list => Object.fromEntries(GEAR_TIERS.map(t => [t, list.filter(v => v.rarity === t)]));
  const GEAR_POOL = { weapon: buildGearPool(WEAPONS), armor: buildGearPool(ARMORS) };
  const TIER_RANK = { miss: 0, common: 1, uncommon: 2, rare: 3, epic: 4, legend: 5 };

  const SKIN_MAP = Object.fromEntries(SKINS.map(v => [v.id, v]));
  const PET_MAP = Object.fromEntries(PETS.map(v => [v.id, v]));
  const SKILL_MAP = Object.fromEntries(SKILLS.map(v => [v.id, v]));
  const SKIN_POOL = {
    common: SKINS.filter(v => v.id !== 'default' && v.rarity === 'common'),
    uncommon: SKINS.filter(v => v.rarity === 'uncommon'),
    rare: SKINS.filter(v => v.rarity === 'rare'),
    epic: SKINS.filter(v => v.rarity === 'epic'),
    legend: SKINS.filter(v => v.rarity === 'legend')
  };
  const PET_POOL = {
    common: PETS.filter(v => v.rarity === 'common'),
    uncommon: PETS.filter(v => v.rarity === 'uncommon'),
    rare: PETS.filter(v => v.rarity === 'rare'),
    epic: PETS.filter(v => v.rarity === 'epic'),
    legend: PETS.filter(v => v.rarity === 'legend')
  };
  const SKILL_POOL = {
    common: SKILLS.filter(v => v.rarity === 'common'),
    uncommon: SKILLS.filter(v => v.rarity === 'uncommon'),
    rare: SKILLS.filter(v => v.rarity === 'rare'),
    epic: SKILLS.filter(v => v.rarity === 'epic'),
    legend: SKILLS.filter(v => v.rarity === 'legend')
  };
  const DUPLICATE_REFUND = { common: 20, uncommon: 35, rare: 50, epic: 80, legend: 120 };
  const MAX_SUB_STAGE = 5;
  const bossGemReward = stage => 10 + Math.floor((stage - 1) / 2) * 2;
  const isStageCleared = stage => Array.isArray(s.clearedStages) && s.clearedStages.includes(stage);
  const stageBossGem = stage => {
    const full = bossGemReward(stage);
    return isStageCleared(stage) ? Math.max(1, Math.round(full * 0.2)) : full;
  };
  const stageUnitHp = stage => Math.round((80 + Math.max(0, stage - 1) * 45) * 0.56);
  const bossUnitHp = stage => Math.round((80 + Math.max(0, stage - 1) * 45) * 3.1);
  const unitAtk = (stage, isBoss) => isBoss ? Math.round((8 + stage * 2.6) * 1.35) : Math.round(5 + stage * 1.8);

  const D = {
    gold: 100, gem: 50, atk: 10, hp: 150, playerHp: 150, def: 2, regen: 1, crit: 3, level: 1,
    enemy: 80, maxEnemy: 80, enemies: [], kills: 0, stage: 1, maxStage: 1, subStage: 1, bossActive: false, repeatStage: false,
    clearedStages: [],
    ownedSkins: ['default'], skinLevels: { default: 1 }, equippedSkin: 'default',
    ownedPets: {}, equippedPet: null,
    ownedSkills: {}, equippedSkills: [null, null, null], autoSkill: true,
    ownedGears: {},
    seenMonsters: {},
    monsterIndex: 0, dead: false,
    costs: { wand: 80, robe: 100, book: 160, shield: 110, herb: 120 },
    quest: { date: '', kills: 0, waves: 0, upgrades: 0, summons: 0, claimedDaily: [], claimedAch: [] },
    pity: { weapon: 0, armor: 0, pet: 0, skill: 0, skin: 0 },
    scarecrow: { weekKey: '', bestDmg: 0, claimedTiers: [], runs: 0 },
    ownedAllies: {},
    deployedAllies: [],
    formation: { hero: 'back', luna: 'front', aria: 'back', kain: 'front' },
    formationRows: { hero: 1, luna: 1, aria: 0, kain: 2 },
    lastSeenAt: 0
  };

  const MAX_DEPLOYED_ALLIES = 1; // 주인공 포함 최대 2명
  const ALLIES = [
    {
      id: 'luna',
      name: '방패 기사 루나',
      role: '탱커 · 방패 기사',
      img: 'assets/ally-luna.png',
      desc: '새싹 문장 방패로 전열을 지키는 든든한 탱커입니다. 높은 체력과 전열 피해 30% 감소 효과를 지닙니다.',
      atkRatio: 0.12,
      atkStep: 0.015,
      hpRatio: 1.05,
      hpStep: 0.06,
      interval: 1.65,
      frontMitigate: 0.30,
      critBonus: 0,
      unlockGem: 100,
      baseCost: 10000,
      maxLv: 10,
      skillName: '🛡️ 수호의 일격',
      skillCd: 9,
      skillMult: 0.38,
      skillStep: 0.035,
      skillHealPct: 0.12,
      skillDesc: lv => `방패 강타(${Math.round((0.38 + (lv - 1) * 0.035) * 100)}%) + 아군 체력 12% 회복`
    },
    {
      id: 'aria',
      name: '바람 궁수 아리아',
      role: '원거리 · 궁수',
      img: 'assets/ally-aria.png',
      desc: '바람의 가호를 담은 화살로 후열에서 안정적인 화력을 지원하는 원거리 딜러입니다.',
      atkRatio: 0.24,
      atkStep: 0.028,
      hpRatio: 0.55,
      hpStep: 0.04,
      interval: 1.28,
      frontMitigate: 0,
      critBonus: 10,
      unlockGem: 100,
      baseCost: 10500,
      maxLv: 10,
      skillName: '🏹 바람 연사',
      skillCd: 9,
      skillMult: 0.62,
      skillStep: 0.055,
      skillHealPct: 0,
      skillDesc: lv => `바람 화살(${Math.round((0.62 + (lv - 1) * 0.055) * 100)}%) · 치명타 +15%`
    },
    {
      id: 'kain',
      name: '그림자 도적 세라',
      role: '암살자 · 도적',
      img: 'assets/ally-kain.png',
      desc: '체력은 낮지만 가장 빠른 쌍단검 연타와 치명타로 폭딜을 넣는 암살자입니다.',
      atkRatio: 0.21,
      atkStep: 0.024,
      hpRatio: 0.46,
      hpStep: 0.035,
      interval: 0.88,
      frontMitigate: 0,
      critBonus: 22,
      unlockGem: 100,
      baseCost: 11000,
      maxLv: 10,
      skillName: '🗡️ 그림자 일섬',
      skillCd: 7.5,
      skillMult: 0.72,
      skillStep: 0.065,
      skillHealPct: 0,
      skillGuaranteedCrit: true,
      skillDesc: lv => `급소 일격(${Math.round((0.72 + (lv - 1) * 0.065) * 100)}%) · 확정 치명타`
    }
  ];
  const ALLY_MAP = Object.fromEntries(ALLIES.map(a => [a.id, a]));
  const allyCooldowns = {};
  const allySkillCooldowns = {};
  let selectedTileUnitId = null;

  const PITY_MAX = { weapon: 300, armor: 300, pet: 200, skill: 200, skin: 200 };
  const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;

  let s = structuredClone(D);
  let nextEnemyUid = 1;
  let focusedUid = null;
  let skillCooldowns = {};
  let toastTimer = null, skillPopTimer = null, gachaTimer = null, gachaRevealFn = null, lastGachaType = null;

  const $ = id => document.getElementById(id);
  const fmt = n => Math.floor(n).toLocaleString('ko-KR');
  const pickRandom = list => list[Math.floor(Math.random() * list.length)];
  const getEquippedSkin = () => SKIN_MAP[s.equippedSkin] || SKIN_MAP.default;
  const getEquippedPet = () => (s.equippedPet && s.ownedPets[s.equippedPet] ? PET_MAP[s.equippedPet] : null);
  const getLivingEnemies = () => (s.enemies || []).filter(e => !e.dead && e.hp > 0);

  function getPrimaryTarget() {
    const alive = getLivingEnemies();
    if (!alive.length) return null;
    if (focusedUid != null) {
      const focused = alive.find(e => e.uid === focusedUid);
      if (focused) return focused;
    }
    const boss = alive.find(e => e.isBoss);
    return boss || alive[0];
  }

  function resolveTargets(mode, maxTargets = 1) {
    const alive = getLivingEnemies();
    if (!alive.length || mode === 'self') return [];
    if (mode === 'aoe') return alive;
    const primary = getPrimaryTarget();
    if (!primary) return [];
    if (mode === 'single' || maxTargets <= 1) return [primary];
    return [primary, ...alive.filter(e => e.uid !== primary.uid)].slice(0, maxTargets);
  }

  const BOSS_SKILLS = {
    0: { name: '점액 파동', icon: '💧', target: 'all', mult: 0.8, cd: 7.5, color: '#5eead4' },
    1: { name: '포자 폭발', icon: '🍄', target: 'all', mult: 0.9, cd: 8.0, color: '#c084fc' },
    2: { name: '분노 돌진', icon: '🐗', target: 'front', mult: 1.9, cd: 7.0, color: '#f97316' },
    3: { name: '가시 비', icon: '🌰', target: 'all', mult: 0.85, cd: 7.5, color: '#fbbf24' },
    4: { name: '빙결 베기', icon: '❄️', target: 'front', mult: 1.7, cd: 7.0, color: '#7dd3fc' },
    5: { name: '유령 불꽃', icon: '🎃', target: 'back', mult: 1.4, cd: 7.2, color: '#fb923c' },
    6: { name: '결정 지진', icon: '💎', target: 'all', mult: 1.0, cd: 8.5, color: '#a5b4fc' },
    7: { name: '여우불 연화', icon: '🔥', target: 'front', mult: 1.8, cd: 7.0, color: '#f43f5e' },
    8: { name: '인분 폭풍', icon: '🌙', target: 'all', mult: 0.9, cd: 8.0, color: '#d8b4fe' },
    9: { name: '심해 섬광', icon: '🏮', target: 'back', mult: 1.5, cd: 7.2, color: '#38bdf8' }
  };

  function ensureEnemyCombatFields(e, idx = 0) {
    const isBoss = Boolean(e.isBoss);
    if (typeof e.atk !== 'number') e.atk = unitAtk(s.stage, isBoss);
    if (typeof e.atkInterval !== 'number') e.atkInterval = isBoss ? 1.65 : +(1.5 + (idx % 3) * 0.25).toFixed(2);
    if (typeof e.atkTimer !== 'number') e.atkTimer = +(0.6 + idx * 0.48).toFixed(2);
    if (isBoss && !e.isGuardian) {
      const sk = BOSS_SKILLS[e.type % 10] || BOSS_SKILLS[0];
      if (typeof e.skillCd !== 'number') e.skillCd = sk.cd;
      if (typeof e.skillTimer !== 'number') e.skillTimer = +(3.8 + (e.type % 3) * 0.45).toFixed(2);
    }
    return e;
  }

  function buildWave(stage, forceBoss = false) {
    const list = [];
    const totalTypes = names.length;
    if (forceBoss) {
      const bossType = (stage - 1) % totalTypes;
      const bhp = bossUnitHp(stage);
      list.push(ensureEnemyCombatFields({ uid: nextEnemyUid++, slot: 0, type: bossType, name: names[bossType], isBoss: true, hp: bhp, maxHp: bhp, dead: false }, 0));
      for (let i = 0; i < 2; i++) {
        const mt = (bossType + i + 1) % totalTypes;
        const mhp = Math.round(stageUnitHp(stage) * 0.72);
        list.push(ensureEnemyCombatFields({ uid: nextEnemyUid++, slot: i + 1, type: mt, name: names[mt], isBoss: false, hp: mhp, maxHp: mhp, dead: false }, i + 1));
      }
      return list;
    }
    const count = stage <= 1 ? 2 : 3;
    const startType = s.monsterIndex % totalTypes;
    for (let i = 0; i < count; i++) {
      const mt = (startType + i) % totalTypes;
      const mhp = stageUnitHp(stage);
      list.push(ensureEnemyCombatFields({ uid: nextEnemyUid++, slot: i, type: mt, name: names[mt], isBoss: false, hp: mhp, maxHp: mhp, dead: false }, i));
    }
    return list;
  }

  let guardianMode = false;
  let savedStageEnemies = null;
  let savedStageDead = false;
  let savedFocusedUid = null;
  let spawnTimer = null;

  function scheduleSpawn(reset, forceBoss, delayMs) {
    clearTimeout(spawnTimer);
    spawnTimer = setTimeout(() => {
      spawnTimer = null;
      if (!guardianMode) spawn(reset, forceBoss);
    }, delayMs);
  }

  function syncBattleCanvas(isSpawn = false) {
    const target = getPrimaryTarget();
    dispatchEvent(new CustomEvent(isSpawn ? 'monsterSpawn' : 'waveSync', {
      detail: { theme: guardianMode ? 'guardian' : getTheme(s.stage).id, enemies: s.enemies, targetUid: target ? target.uid : null }
    }));
  }

  function getPetBonus() {
    const pet = getEquippedPet();
    const bonus = { atkPct: 0, hpPct: 0, goldPct: 0, crit: 0, def: 0, regen: 0 };
    if (!pet) return bonus;
    if (pet.id === 'leafy') bonus.goldPct = 4;
    if (pet.id === 'puchi') bonus.atkPct = 4;
    if (pet.id === 'drop') { bonus.hpPct = 4; bonus.regen = 1; }
    if (pet.id === 'chick') { bonus.goldPct = 5; bonus.regen = 1; }
    if (pet.id === 'amber') { bonus.atkPct = 6; bonus.crit = 1; }
    if (pet.id === 'owl') { bonus.goldPct = 6; bonus.def = 1; }
    if (pet.id === 'bunny') { bonus.hpPct = 6; bonus.crit = 1; }
    if (pet.id === 'unicorn') { bonus.atkPct = 7; bonus.crit = 1; }
    if (pet.id === 'dragon') { bonus.atkPct = 8; bonus.goldPct = 8; bonus.crit = 2; }
    if (pet.id === 'phoenix') { bonus.atkPct = 9; bonus.regen = 2; }
    return bonus;
  }

  // 스킨·펫·스킬 전체 보유효과 합산 (장착 여부와 무관하게 상시 적용)
  function getCollectionBonus() {
    const total = { atk: 0, hp: 0, crit: 0, def: 0, regen: 0, goldPct: 0, cdr: 0 };
    const add = (own, lv) => {
      if (!own || !lv) return;
      if (own.atk) total.atk += own.atk * lv;
      if (own.hp) total.hp += own.hp * lv;
      if (own.crit) total.crit += own.crit * lv;
      if (own.def) total.def += own.def * lv;
      if (own.regen) total.regen += own.regen * lv;
      if (own.goldPct) total.goldPct += own.goldPct * lv;
      if (own.cdr) total.cdr += own.cdr; // 레벨 무관 고정 보유효과
    };
    for (const sk of SKINS) add(sk.own, s.skinLevels[sk.id] || 0);
    for (const pt of PETS) add(pt.own, s.ownedPets[pt.id] || 0);
    for (const kl of SKILLS) add(kl.own, s.ownedSkills[kl.id] || 0);
    if (typeof GEARS !== 'undefined') for (const g of GEARS) add(g.own, (s.ownedGears && s.ownedGears[g.id]) || 0);
    total.atk = Math.round(total.atk * 10) / 10;
    total.def = Math.floor(total.def);
    total.regen = Math.floor(total.regen);
    total.cdr = Math.min(5, Math.round(total.cdr * 10) / 10);
    return total;
  }

  function ensurePartyState() {
    if (!s.ownedAllies || typeof s.ownedAllies !== 'object') s.ownedAllies = {};
    for (const a of ALLIES) {
      const v = Number(s.ownedAllies[a.id]);
      if (!Number.isFinite(v) || v < 0) s.ownedAllies[a.id] = 0;
    }
    if (!Array.isArray(s.deployedAllies)) s.deployedAllies = [];
    s.deployedAllies = s.deployedAllies.filter(id => ALLY_MAP[id] && (s.ownedAllies[id] || 0) > 0).slice(0, MAX_DEPLOYED_ALLIES);
    if (!s.formation || typeof s.formation !== 'object') s.formation = { hero: 'back', luna: 'front', aria: 'back', kain: 'front' };
    s.formation.hero = s.formation.hero === 'front' ? 'front' : 'back';
    if (!s.formationRows || typeof s.formationRows !== 'object') s.formationRows = { hero: 1, luna: 1, aria: 0, kain: 2 };
    const normRow = v => Math.max(0, Math.min(2, Number.isInteger(v) ? v : 1));
    s.formationRows.hero = normRow(s.formationRows.hero);
    for (const a of ALLIES) {
      if (s.formation[a.id] !== 'front' && s.formation[a.id] !== 'back') {
        s.formation[a.id] = a.id === 'aria' ? 'back' : 'front';
      }
      s.formationRows[a.id] = normRow(s.formationRows[a.id]);
    }
  }

  function getAllyMaxHp(id) {
    const a = ALLY_MAP[id];
    if (!a) return 100;
    const b = getPetBonus();
    const col = getCollectionBonus();
    const heroBaseMax = Math.round((s.hp + col.hp) * (1 + b.hpPct / 100));
    const lv = (s.ownedAllies && s.ownedAllies[id]) || 1;
    const mult = (a.hpRatio || 1.0) + (lv - 1) * (a.hpStep || 0.06);
    return Math.max(50, Math.round(heroBaseMax * mult));
  }

  function ensureAllyHp() {
    if (!s.allyHp || typeof s.allyHp !== 'object') s.allyHp = {};
    for (const a of ALLIES) {
      const maxHp = getAllyMaxHp(a.id);
      if (!Number.isFinite(s.allyHp[a.id])) s.allyHp[a.id] = maxHp;
      s.allyHp[a.id] = Math.max(0, Math.min(maxHp, s.allyHp[a.id]));
    }
  }

  function restoreAlliesHp() {
    if (!s.allyHp || typeof s.allyHp !== 'object') s.allyHp = {};
    for (const a of ALLIES) s.allyHp[a.id] = getAllyMaxHp(a.id);
  }

  function getFormationPayload() {
    ensurePartyState();
    ensureAllyHp();
    const es = effStats();
    const heroMaxHp = Math.max(1, es.hp || 100);
    const heroHp = Math.max(0, Math.min(heroMaxHp, s.playerHp || 0));
    return {
      heroPos: s.formation.hero,
      heroRow: s.formationRows.hero,
      heroHp,
      heroMaxHp,
      heroDead: heroHp <= 0,
      allies: s.deployedAllies.map(id => {
        const maxHp = getAllyMaxHp(id);
        const hp = Math.max(0, Math.min(maxHp, Number.isFinite(s.allyHp[id]) ? s.allyHp[id] : maxHp));
        return {
          id,
          pos: s.formation[id] || 'front',
          row: s.formationRows[id] ?? 1,
          hp,
          maxHp,
          dead: hp <= 0
        };
      })
    };
  }

  function emitPartyChange() {
    const payload = getFormationPayload();
    window.RPG_PARTY = payload;
    dispatchEvent(new CustomEvent('partyChange', { detail: payload }));
    const badge = $('partyMenuBadge');
    if (badge) {
      const fCnt = (payload.heroPos === 'front' ? 1 : 0) + payload.allies.filter(a => a.pos === 'front').length;
      const bCnt = (payload.heroPos === 'back' ? 1 : 0) + payload.allies.filter(a => a.pos === 'back').length;
      badge.textContent = `전열 ${fCnt} · 후열 ${bCnt}`;
    }
  }

  function effStats() {
    ensurePartyState();
    const b = getPetBonus();
    const col = getCollectionBonus();
    const heroPos = s.formation.hero;
    const posAtkMult = heroPos === 'front' ? 1.10 : 1.0;
    const posDefMult = heroPos === 'front' ? 1.20 : 1.0;
    const posCrit = heroPos === 'back' ? 5 : 0;
    return {
      atk: Math.round((s.atk + col.atk) * (1 + b.atkPct / 100) * posAtkMult),
      hp: Math.round((s.hp + col.hp) * (1 + b.hpPct / 100)),
      crit: Math.min(85, s.crit + col.crit + b.crit + posCrit),
      def: Math.round((s.def + col.def + b.def) * posDefMult),
      regen: s.regen + col.regen + b.regen,
      goldMult: 1 + (b.goldPct + col.goldPct) / 100,
      cdr: col.cdr,
      bonus: b,
      collection: col,
      heroPos
    };
  }

  function showToast(msg) {
    const el = $('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }
  function showSkillPop(msg, color) {
    const el = $('skillPop'); if (!el) return;
    el.textContent = msg; el.style.color = color || '#fff9c4'; el.classList.add('show');
    clearTimeout(skillPopTimer); skillPopTimer = setTimeout(() => el.classList.remove('show'), 800);
  }
  function emitSkinChange() { const skin = getEquippedSkin(); window.RPG_EQUIPPED_SKIN = skin; dispatchEvent(new CustomEvent('skinChange', { detail: skin })); }
  function emitPetChange() { const pet = getEquippedPet(); window.RPG_EQUIPPED_PET = pet; dispatchEvent(new CustomEvent('petChange', { detail: pet })); }
  function emitThemeChange() { const t = getTheme(s.stage); window.RPG_THEME_ID = t.id; dispatchEvent(new CustomEvent('themeChange', { detail: t.id })); }

  let upMult = 1;
  let lastGachaCount = 1;
  const RARITY_RANK = { miss: 0, common: 1, uncommon: 2, rare: 3, epic: 4, legend: 5 };

  function calcUpgradeBatch(key, count) {
    let cost = 0;
    let cur = s.costs[key];
    let steps = 0;
    let simCrit = s.crit;
    for (let i = 0; i < count; i++) {
      if (key === 'book' && simCrit >= 45) break;
      cost += cur;
      cur = Math.ceil(cur * 1.55);
      steps++;
      if (key === 'book') simCrit = Math.min(45, simCrit + Math.max(0.35, 1.15 * (1 - simCrit / 50)));
    }
    return { cost, steps, nextUnitCost: cur };
  }

  function ensurePity() {
    if (!s.pity || typeof s.pity !== 'object') s.pity = { weapon: 0, armor: 0, pet: 0, skill: 0, skin: 0 };
    for (const k of Object.keys(PITY_MAX)) {
      if (!Number.isFinite(s.pity[k]) || s.pity[k] < 0) s.pity[k] = 0;
    }
    return s.pity;
  }

  function updatePityUI() {
    const p = ensurePity();
    for (const k of Object.keys(PITY_MAX)) {
      const max = PITY_MAX[k];
      const cur = Math.min(max, Math.floor(p[k] || 0));
      const pct = Math.min(100, (cur / max) * 100);
      const bar = $(`${k}PityBar`);
      const txt = $(`${k}PityText`);
      if (bar) {
        bar.style.width = `${pct}%`;
        bar.classList.toggle('near', pct >= 80);
      }
      if (txt) txt.textContent = cur >= max - 1 ? `전설 천장 ${cur} / ${max} (다음 확정!)` : `전설 천장 ${cur} / ${max}`;
    }
  }

  function skipGachaReveal() {
    if (!gachaRevealFn) return;
    clearTimeout(gachaTimer);
    const fn = gachaRevealFn;
    gachaRevealFn = null;
    fn();
  }

  const gachaOrbIcon = type => type === 'pet' ? '🥚' : type === 'skill' ? '📜' : type === 'weapon' ? '⚔️' : type === 'armor' ? '🛡️' : '🎁';

  function showGachaEffect(type, rarity, badgeText, previewHtml, name, desc) {
    lastGachaType = type; lastGachaCount = 1;
    const modal = $('gachaModal'), stage = $('gachaStage'), orb = $('gachaOrb'), res = $('gachaResult');
    const prevEl = $('gachaPreview'), gridEl = $('gachaMultiGrid'), againBtn = $('gachaAgainBtn'), skipHint = $('gachaSkipHint');
    if (!modal || !stage) return;
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    stage.className = `gacha-stage ${rarity}`;
    orb.classList.remove('hidden');
    orb.style.animation = 'none'; void orb.offsetWidth; orb.style.animation = '';
    orb.textContent = gachaOrbIcon(type);
    if (skipHint) skipHint.classList.remove('hidden');
    res.classList.add('hidden');
    clearTimeout(gachaTimer);
    if (window.SFX) window.SFX.gachaOpen();
    gachaRevealFn = () => {
      gachaRevealFn = null;
      if (window.SFX) window.SFX.gachaReveal(rarity);
      orb.classList.add('hidden');
      if (skipHint) skipHint.classList.add('hidden');
      $('gachaBadge').textContent = badgeText;
      if (prevEl) { prevEl.classList.remove('hidden'); prevEl.innerHTML = previewHtml; }
      if (gridEl) { gridEl.classList.add('hidden'); gridEl.innerHTML = ''; }
      $('gachaName').textContent = name;
      $('gachaDesc').textContent = desc;
      if (againBtn) againBtn.textContent = '한 번 더 뽑기 · 💎 10';
      res.classList.remove('hidden');
    };
    gachaTimer = setTimeout(() => { if (gachaRevealFn) gachaRevealFn(); }, 520);
  }

  function showGachaMultiEffect(type, topRarity, badgeText, items, title, desc) {
    lastGachaType = type; lastGachaCount = 10;
    const modal = $('gachaModal'), stage = $('gachaStage'), orb = $('gachaOrb'), res = $('gachaResult');
    const prevEl = $('gachaPreview'), gridEl = $('gachaMultiGrid'), againBtn = $('gachaAgainBtn'), skipHint = $('gachaSkipHint');
    if (!modal || !stage) return;
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    stage.className = `gacha-stage ${topRarity}`;
    orb.classList.remove('hidden');
    orb.style.animation = 'none'; void orb.offsetWidth; orb.style.animation = '';
    orb.textContent = gachaOrbIcon(type);
    if (skipHint) skipHint.classList.remove('hidden');
    res.classList.add('hidden');
    clearTimeout(gachaTimer);
    if (window.SFX) window.SFX.gachaOpen();
    gachaRevealFn = () => {
      gachaRevealFn = null;
      if (window.SFX) window.SFX.gachaReveal(topRarity);
      orb.classList.add('hidden');
      if (skipHint) skipHint.classList.add('hidden');
      $('gachaBadge').textContent = badgeText;
      if (prevEl) { prevEl.classList.add('hidden'); prevEl.innerHTML = ''; }
      if (gridEl) {
        gridEl.innerHTML = items.map(it =>
          `<div class="gm-cell ${it.tier}">${it.img ? `<img src="${it.img}" alt="" />` : `<span class="gm-ico">${it.ico}</span>`}<b>${it.label}</b><span>${it.sub}</span></div>`
        ).join('');
        gridEl.classList.remove('hidden');
      }
      $('gachaName').textContent = title;
      $('gachaDesc').textContent = desc;
      if (againBtn) againBtn.textContent = '10회 다시 뽑기 · 💎 100';
      res.classList.remove('hidden');
    };
    gachaTimer = setTimeout(() => { if (gachaRevealFn) gachaRevealFn(); }, 560);
  }

  function renderSkillSlots() {
    for (let i = 0; i < 3; i++) {
      const btn = $('skillSlot' + i); if (!btn) continue;
      const id = s.equippedSkills[i], sk = id ? SKILL_MAP[id] : null;
      if (!sk) { btn.className = 'skill-slot empty'; btn.innerHTML = `<span class="sk-ico" style="font-size:15px;opacity:.5">+</span>`; btn.disabled = true; continue; }
      const lv = s.ownedSkills[sk.id] || 1, cd = Math.max(0, skillCooldowns[sk.id] || 0), ready = cd <= 0.01;
      btn.className = `skill-slot${ready ? ' ready' : ''}`; btn.disabled = false;
      btn.innerHTML = `<span class="sk-ico">${sk.icon}</span><span class="sk-lv">Lv.${lv}</span><span class="sk-cd${ready ? ' hidden' : ''}">${cd.toFixed(1)}</span>`;
    }
    const autoBtn = $('autoSkillBtn');
    if (autoBtn) { autoBtn.textContent = `자동: ${s.autoSkill ? 'ON' : 'OFF'}`; autoBtn.classList.toggle('on', s.autoSkill); }
  }

  function renderPets() {
    const grid = $('petGrid'), countEl = $('petCount'); if (!grid || !countEl) return;
    const ownedIds = Object.keys(s.ownedPets).filter(id => PET_MAP[id]);
    countEl.textContent = `보유 ${ownedIds.length} / ${PETS.length} · 중복 획득 시 레벨업 & 보유효과 강화`;
    if ($('petMenuBadge')) $('petMenuBadge').textContent = `보유 ${ownedIds.length} / ${PETS.length}`;
    grid.innerHTML = '';
    for (const pet of PETS) {
      const lv = s.ownedPets[pet.id] || 0, has = lv > 0, eq = s.equippedPet === pet.id;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = `pet-item${eq ? ' equipped' : ''}${has ? '' : ' locked'}`; btn.disabled = !has;
      const thumb = document.createElement('span'); thumb.className = 'pet-thumb';
      const img = document.createElement('img'); img.src = `assets/pet-${pet.id}.png`; img.alt = has ? pet.name : '미보유 펫'; thumb.appendChild(img);
      const title = document.createElement('b'); title.textContent = has ? `${pet.name} Lv.${lv}` : '미보유 펫';
      const desc = document.createElement('small'); desc.textContent = pet.desc(Math.max(1, lv));
      const own = document.createElement('span'); own.className = 'own-effect'; own.textContent = pet.ownDesc(Math.max(1, lv));
      const badge = document.createElement('span'); badge.className = 'skin-badge';
      if (eq) { badge.classList.add('equipped-tag'); badge.textContent = '동행 중'; }
      else { if (pet.rarity === 'rare') badge.classList.add('rare'); if (pet.rarity === 'legend') badge.classList.add('legend'); badge.textContent = has ? `${pet.rarityLabel} · 장착하기` : pet.rarityLabel; }
      btn.append(thumb, title, desc, own, badge);
      if (has) btn.onclick = () => {
        s.equippedPet = eq ? null : pet.id;
        s.playerHp = Math.min(effStats().hp, s.playerHp);
        emitPetChange(); save();
        showToast(eq ? `'${pet.name}' 동행을 해제했어요.` : `🐾 '${pet.name}' 펫과 함께합니다!`);
      };
      grid.appendChild(btn);
    }
  }

  function renderSkills() {
    const grid = $('skillGrid'), countEl = $('skillCount'); if (!grid || !countEl) return;
    const ownedIds = Object.keys(s.ownedSkills).filter(id => SKILL_MAP[id]);
    countEl.textContent = `보유 ${ownedIds.length} / ${SKILLS.length} · 중복 획득 시 레벨업 & 보유효과 강화`;
    if ($('skillMenuBadge')) $('skillMenuBadge').textContent = `보유 ${ownedIds.length} / ${SKILLS.length}`;
    grid.innerHTML = '';
    for (const sk of SKILLS) {
      const lv = s.ownedSkills[sk.id] || 0, has = lv > 0, slotIdx = s.equippedSkills.indexOf(sk.id), eq = slotIdx !== -1;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = `skill-item${eq ? ' equipped' : ''}${has ? '' : ' locked'}`; btn.disabled = !has;
      const ico = document.createElement('span'); ico.className = 'skill-icon'; ico.textContent = has ? sk.icon : '🔒';
      const title = document.createElement('b'); title.textContent = has ? `${sk.name} Lv.${lv}` : sk.name;
      const desc = document.createElement('small'); desc.textContent = `${sk.desc(Math.max(1, lv))} · ${sk.cd.toFixed(1)}초`;
      const own = document.createElement('span'); own.className = 'own-effect'; own.textContent = sk.ownDesc(Math.max(1, lv));
      const badge = document.createElement('span'); badge.className = 'skin-badge';
      if (eq) { badge.classList.add('equipped-tag'); badge.textContent = `슬롯 ${slotIdx + 1} 장착`; }
      else { if (sk.rarity === 'rare') badge.classList.add('rare'); if (sk.rarity === 'legend') badge.classList.add('legend'); badge.textContent = has ? `${sk.rarityLabel} · 장착하기` : sk.rarityLabel; }
      btn.append(ico, title, desc, own, badge);
      if (has) btn.onclick = () => toggleEquipSkill(sk.id);
      grid.appendChild(btn);
    }
    renderSkillSlots();
  }

  function toggleEquipSkill(skillId) {
    const idx = s.equippedSkills.indexOf(skillId), sk = SKILL_MAP[skillId];
    if (idx !== -1) { s.equippedSkills[idx] = null; save(); showToast(`'${sk.name}' 해제`); return; }
    const emptyIdx = s.equippedSkills.indexOf(null);
    if (emptyIdx === -1) { showToast('슬롯 3개가 가득 찼어요!'); return; }
    s.equippedSkills[emptyIdx] = skillId; save(); showToast(`'${sk.name}' 슬롯 ${emptyIdx + 1} 장착!`);
  }

  function renderSkins() {
    const grid = $('skinGrid'), countEl = $('skinCount'); if (!grid || !countEl) return;
    const ownedCount = SKINS.filter(sk => (s.skinLevels[sk.id] || 0) > 0).length;
    countEl.textContent = `보유 ${ownedCount} / ${SKINS.length} · 중복 획득 시 레벨업 & 보유효과 강화`;
    if ($('skinMenuBadge')) $('skinMenuBadge').textContent = `보유 ${ownedCount} / ${SKINS.length}`;
    grid.innerHTML = '';
    for (const skin of SKINS) {
      const lv = s.skinLevels[skin.id] || 0, has = lv > 0, eq = s.equippedSkin === skin.id;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = `skin-item${eq ? ' equipped' : ''}${has ? '' : ' locked'}`; btn.disabled = !has;
      const swatch = document.createElement('span'); swatch.className = 'skin-swatch';
      const img = document.createElement('img'); img.src = `assets/hero-${skin.id}.png`; img.alt = has ? skin.name : '미보유 스킨'; swatch.appendChild(img);
      const title = document.createElement('b'); title.textContent = has ? `${skin.name} Lv.${lv}` : '미보유 스킨';
      const own = document.createElement('span'); own.className = 'own-effect'; own.textContent = skin.ownDesc(Math.max(1, lv));
      const badge = document.createElement('span'); badge.className = 'skin-badge';
      if (eq) { badge.classList.add('equipped-tag'); badge.textContent = '착용 중'; }
      else { if (skin.rarity === 'rare') badge.classList.add('rare'); if (skin.rarity === 'legend') badge.classList.add('legend'); badge.textContent = has ? `${skin.rarityLabel} · 입기` : skin.rarityLabel; }
      btn.append(swatch, title, own, badge);
      if (has) btn.onclick = () => { if (eq) return; s.equippedSkin = skin.id; emitSkinChange(); save(); showToast(`'${skin.name}' 스킨 착용!`); };
      grid.appendChild(btn);
    }
  }

  function render() {
    const es = effStats(), theme = getTheme(s.stage);
    $('gold').textContent = fmt(s.gold); $('gem').textContent = s.gem;
    $('atk').textContent = es.atk; $('hp').textContent = es.hp; $('def').textContent = es.def; $('regen').textContent = es.regen;
    $('crit').textContent = es.crit.toFixed(1) + '%';
    if ($('heroLevel')) $('heroLevel').textContent = 'Lv. ' + s.level;
    if ($('statMenuBadge')) $('statMenuBadge').textContent = 'Lv. ' + s.level;
    if ($('dps')) $('dps').textContent = es.atk;

    const eqPet = getEquippedPet();
    if ($('petBonusLine')) {
      $('petBonusLine').textContent = eqPet ? `🐾 ${eqPet.name} Lv.${s.ownedPets[eqPet.id]} 적용: ${eqPet.desc(s.ownedPets[eqPet.id])}` : '현재 동행 중인 펫 보너스 없음';
    }
    if ($('collectionBonusLine')) {
      const c = es.collection;
      const parts = [];
      if (c.atk > 0) parts.push(`공 +${c.atk}`);
      if (c.hp > 0) parts.push(`체 +${c.hp}`);
      if (c.crit > 0) parts.push(`치명 +${c.crit.toFixed(1)}%`);
      if (c.def > 0) parts.push(`방 +${c.def}`);
      if (c.regen > 0) parts.push(`회복 +${c.regen}`);
      if (c.goldPct > 0) parts.push(`골드 +${c.goldPct}%`);
      if (c.cdr > 0) parts.push(`쿨감 +${c.cdr.toFixed(1)}%`);
      $('collectionBonusLine').textContent = parts.length ? `✨ 보유효과 합계: ${parts.join(' · ')}` : '';
    }
    if ($('heroTitle')) $('heroTitle').textContent = getEquippedSkin().name;

    const alive = getLivingEnemies();
    const tgt = getPrimaryTarget() || (s.enemies && s.enemies[0]);
    const curHp = tgt ? Math.max(0, Math.ceil(tgt.hp)) : 0;
    const maxHp = tgt ? Math.max(1, tgt.maxHp) : 1;
    s.enemy = curHp; s.maxEnemy = maxHp;

    if (guardianMode) {
      $('enemyHpText').textContent = 'HP ∞';
      $('enemyHp').style.width = '100%';
      if ($('playerHpText')) $('playerHpText').textContent = `${Math.ceil(s.playerHp)} / ${es.hp}`;
      if ($('playerHp')) $('playerHp').style.width = Math.max(0, (s.playerHp / es.hp) * 100) + '%';
      emitPartyChange();
      $('stageName').textContent = '🏛️ 고대 수호신의 성소 (주간 딜체크)';
      const eSpan = document.querySelector('.enemy-hud>span');
      if (eSpan) eSpan.textContent = '고대 수호신';
      const enemyBar = document.querySelector('.bar.enemy');
      if (enemyBar) enemyBar.classList.add('is-boss');
    } else {
      $('enemyHpText').textContent = `${curHp} / ${maxHp}`;
      $('enemyHp').style.width = (curHp / maxHp) * 100 + '%';
      if ($('playerHpText')) $('playerHpText').textContent = `${Math.ceil(s.playerHp)} / ${es.hp}`;
      if ($('playerHp')) $('playerHp').style.width = Math.max(0, (s.playerHp / es.hp) * 100) + '%';
      emitPartyChange();

      const sub = Math.max(1, Math.min(MAX_SUB_STAGE, s.subStage || 1));
      const stageLabel = `${s.stage}-${sub}`;
      const stageTag = s.bossActive ? 'BOSS!' : s.repeatStage ? '반복' : '';
      $('stageName').textContent = `${stageLabel} · ${theme.name}${stageTag ? ` (${stageTag})` : ''}`;

      const baseName = tgt ? tgt.name : names[s.monsterIndex % names.length];
      const extraCount = Math.max(0, alive.length - 1);
      const labelName = tgt && tgt.isBoss ? `👑 [보스] ${baseName}` : baseName;
      document.querySelector('.enemy-hud>span').textContent = extraCount > 0 ? `${labelName} 외 ${extraCount}` : labelName;
      const enemyBar = document.querySelector('.bar.enemy'); if (enemyBar) enemyBar.classList.toggle('is-boss', Boolean(tgt && tgt.isBoss));

      const gemAmt = stageBossGem(s.stage), cleared = isStageCleared(s.stage);
      const rewardLabel = cleared
        ? `${s.stage}-${MAX_SUB_STAGE} 재클리어 시 💎 ${gemAmt} (20%)`
        : `${s.stage}-${MAX_SUB_STAGE} 최초 클리어 시 💎 ${gemAmt} 지급`;
      const bossBar = $('bossQuestBar'), bossPill = $('bossRewardText');
      if (bossBar) bossBar.classList.toggle('is-boss', s.bossActive);
      if (s.bossActive) {
        if ($('killsText')) $('killsText').textContent = `👑 ${s.stage}-${MAX_SUB_STAGE} 보스 라운드! (남은 적 ${alive.length}마리)`;
        if ($('questProgress')) $('questProgress').style.width = '100%';
        if (bossPill) { bossPill.textContent = rewardLabel; bossPill.classList.add('active'); }
      } else {
        if ($('killsText')) $('killsText').textContent = `${stageLabel} / ${s.stage}-${MAX_SUB_STAGE}`;
        if ($('questProgress')) $('questProgress').style.width = Math.min((sub / MAX_SUB_STAGE) * 100, 100) + '%';
        if (bossPill) { bossPill.textContent = rewardLabel; bossPill.classList.remove('active'); }
      }
    }

    if ($('previousStage')) $('previousStage').disabled = s.stage <= 1;
    if ($('nextStage')) $('nextStage').disabled = s.stage >= s.maxStage;
    if ($('repeatStage')) { $('repeatStage').textContent = `↻ 반복: ${s.repeatStage ? 'ON' : 'OFF'}`; $('repeatStage').classList.toggle('on', s.repeatStage); }
    if ($('stageModal') && !$('stageModal').classList.contains('hidden')) renderStageModal();

    if ($('upMult1')) $('upMult1').classList.toggle('active', upMult === 1);
    if ($('upMult10')) $('upMult10').classList.toggle('active', upMult === 10);

    const upMeta = {
      wand: n => `공격력 +${3 * n}`,
      robe: n => `체력 +${20 * n}`,
      book: n => (s.crit >= 45 ? '최대치 도달' : `치명타 +${n}회`),
      shield: n => `방어력 +${n}`,
      herb: n => `초당 회복 +${n}`
    };
    for (const k of Object.keys(s.costs)) {
      const batch = calcUpgradeBatch(k, upMult);
      const costEl = $(k + 'Cost');
      if (costEl) costEl.textContent = batch.steps > 0 ? `🪙 ${fmt(batch.cost)}${batch.steps > 1 ? ` (×${batch.steps})` : ''}` : 'MAX';
      const descEl = $(k + 'Desc');
      if (descEl && upMeta[k]) descEl.textContent = upMeta[k](Math.max(1, batch.steps));
      const upBtn = document.querySelector(`.upgrade[data-upgrade="${k}"]`);
      if (upBtn) upBtn.disabled = batch.steps === 0 || s.gold < batch.cost;
    }
    renderPets(); renderSkills(); renderSkins();
    if (typeof renderGears === 'function') renderGears();
    if (typeof updateQuestBadge === 'function') updateQuestBadge();
    if (typeof updateCodexSummary === 'function') updateCodexSummary();
    if (typeof updatePityUI === 'function') updatePityUI();
    if (typeof updateScarecrowBadge === 'function') updateScarecrowBadge();
  }

  function save() {
    s.lastSeenAt = Date.now();
    render();
    localStorage.setItem('rpg-make-save', JSON.stringify(s));
  }

  function spawn(reset, forceBoss = false) {
    if (guardianMode) return;
    clearTimeout(spawnTimer);
    spawnTimer = null;
    s.dead = false; s.bossActive = Boolean(forceBoss); focusedUid = null;
    s.monsterIndex = reset ? 0 : s.monsterIndex + 1;
    s.enemies = buildWave(s.stage, s.bossActive);
    s.playerHp = effStats().hp;
    restoreAlliesHp();
    emitPartyChange();
    emitThemeChange();
    save();
    if (s.bossActive) {
      const g = stageBossGem(s.stage), tag = isStageCleared(s.stage) ? '재클리어 20%' : '최초 클리어';
      showToast(`👑 ${s.stage}-${MAX_SUB_STAGE} 보스 + 호위대 등장! (${tag} 💎 ${g})`);
    }
    syncBattleCanvas(true);
  }

  function changeStage(nextStage) {
    const clamped = Math.max(1, Math.min(s.maxStage, nextStage));
    if (clamped === s.stage) return;
    s.stage = clamped; s.subStage = 1; s.bossActive = false;
    spawn(true, false);
    showToast(`${s.stage}-1 · ${getTheme(s.stage).name} 이동!`);
  }

  function checkWaveCleared() {
    if (guardianMode) return;
    if (getLivingEnemies().length > 0) return;
    if (window.SFX) window.SFX.kill();
    s.dead = true; s.kills++; focusedUid = null;
    if (typeof ensureQuestState === 'function') {
      const q = ensureQuestState();
      q.waves += 1;
      q.kills += (s.enemies && s.enemies.length) || 1;
    }
    if (!s.seenMonsters || typeof s.seenMonsters !== 'object') s.seenMonsters = {};
    if (Array.isArray(s.enemies)) {
      for (const e of s.enemies) {
        if (typeof e.type === 'number') s.seenMonsters[e.type] = (s.seenMonsters[e.type] || 0) + 1;
      }
    }
    const mult = effStats().goldMult;
    const baseGold = Math.round((34 + s.stage * 9) * mult);
    if (s.bossActive) {
      const firstClear = !isStageCleared(s.stage);
      const gemGain = stageBossGem(s.stage);
      const goldGain = baseGold * 3;
      if (firstClear) {
        if (!Array.isArray(s.clearedStages)) s.clearedStages = [];
        s.clearedStages.push(s.stage);
      }
      s.gold += goldGain; s.gem += gemGain; s.subStage = 1; s.bossActive = false;
      const clearTag = firstClear ? '최초 클리어' : '재클리어 20%';
      if (!s.repeatStage) {
        s.stage++; s.maxStage = Math.max(s.maxStage, s.stage);
        showToast(`👑 ${clearTag}! 💎 +${gemGain} · 🪙 +${goldGain} · ${s.stage}-1 진입!`);
      } else {
        showToast(`👑 ${clearTag}! 💎 +${gemGain} · 🪙 +${goldGain} (${s.stage}-1 반복)`);
      }
      scheduleSpawn(false, false, 1150);
      return;
    }
    s.gold += baseGold;
    s.subStage = Math.min(MAX_SUB_STAGE, (s.subStage || 1) + 1);
    const nextIsBoss = s.subStage >= MAX_SUB_STAGE;
    scheduleSpawn(nextIsBoss, nextIsBoss, 900);
  }

  function hit() {
    if (s.dead || s.playerHp <= 0) return;
    if (guardianMode && !scRunning) return;
    const target = getPrimaryTarget();
    if (!target) return;
    const es = effStats();
    let d = es.atk * (0.9 + Math.random() * 0.2);
    const crit = Math.random() * 100 < es.crit;
    if (crit) d *= 1.75;
    const dmg = Math.ceil(d);
    if (window.SFX) (crit ? window.SFX.crit() : window.SFX.hit());
    if (guardianMode && target.isGuardian) {
      if (typeof recordGuardianDmg === 'function') recordGuardianDmg(dmg);
      dispatchEvent(new CustomEvent('battleHit', { detail: { uid: target.uid, damage: dmg, crit, dead: false } }));
      syncBattleCanvas(false);
      return;
    }
    target.hp = Math.max(0, target.hp - dmg);
    const dead = target.hp <= 0;
    if (dead) {
      target.dead = true;
      if (focusedUid === target.uid) focusedUid = null;
    }
    dispatchEvent(new CustomEvent('battleHit', { detail: { uid: target.uid, damage: dmg, crit, dead } }));
    checkWaveCleared();
    syncBattleCanvas(false);
    save();
  }

  function castSkill(skillId, isAuto = false) {
    const sk = SKILL_MAP[skillId]; if (!sk || s.dead || s.playerHp <= 0) return;
    if (guardianMode && !scRunning) return;
    const lv = s.ownedSkills[skillId] || 0; if (!lv) return;
    if ((skillCooldowns[skillId] || 0) > 0.01) return;
    const es = effStats();
    if (isAuto && sk.kind === 'heal' && s.playerHp >= es.hp * 0.85) return;
    const targets = resolveTargets(sk.target, sk.maxTargets);
    if (sk.kind === 'damage' && !targets.length) return;

    skillCooldowns[skillId] = +(sk.cd * (1 - (es.cdr || 0) / 100)).toFixed(2);
    let healAmount = 0;
    const hits = [];

    if (sk.healRatio > 0) {
      const ratio = sk.healRatio + (lv - 1) * (sk.kind === 'heal' ? 0.04 : 0.05);
      healAmount = Math.ceil(es.hp * ratio);
      s.playerHp = Math.min(es.hp, s.playerHp + healAmount);
    }

    if (sk.mult > 0) {
      for (const t of targets) {
        let d = es.atk * (sk.mult + (lv - 1) * sk.mult * 0.12) * (0.95 + Math.random() * 0.1);
        const crit = Math.random() * 100 < es.crit + 10;
        if (crit) d *= 1.75;
        const dmg = Math.ceil(d);
        if (guardianMode && t.isGuardian) {
          if (typeof recordGuardianDmg === 'function') recordGuardianDmg(dmg);
          hits.push({ uid: t.uid, damage: dmg, crit, dead: false });
          continue;
        }
        t.hp = Math.max(0, t.hp - dmg);
        const dead = t.hp <= 0;
        if (dead) {
          t.dead = true;
          if (focusedUid === t.uid) focusedUid = null;
        }
        hits.push({ uid: t.uid, damage: dmg, crit, dead });
      }
    }

    if (window.SFX) window.SFX.skill();
    dispatchEvent(new CustomEvent('skillCast', { detail: { id: sk.id, name: sk.name, icon: sk.icon, color: sk.color, heal: healAmount, hits } }));
    if (guardianMode) { syncBattleCanvas(false); return; }
    checkWaveCleared();
    syncBattleCanvas(false);
    save();
  }

  function tickAllies(dt) {
    if (s.dead) return;
    if (guardianMode && !scRunning) return;
    ensurePartyState();
    const target = getPrimaryTarget();
    if (!target) return;
    const es = effStats();
    let anyChanged = false;
    for (const id of s.deployedAllies) {
      const ally = ALLY_MAP[id];
      if (!ally) continue;
      ensureAllyHp();
      if ((s.allyHp[id] || 0) <= 0) continue; // 기절한 동료는 공격/스킬 불가
      const lv = Math.min(ally.maxLv || 10, s.ownedAllies[id] || 1);
      const posMult = s.formation[id] === 'front' ? 1.10 : 1.0;
      const critBonus = (s.formation[id] === 'back' ? 5 : 0) + (ally.critBonus || 0);

      // 동료 고유 자동 스킬
      if (ally.skillCd) {
        allySkillCooldowns[id] = (allySkillCooldowns[id] ?? ally.skillCd) - dt;
        if (allySkillCooldowns[id] <= 0) {
          allySkillCooldowns[id] = ally.skillCd;
          const skMult = ally.skillMult + (lv - 1) * ally.skillStep;
          let rawSk = es.atk * skMult * posMult * (0.95 + Math.random() * 0.1);
          const skCrit = ally.skillGuaranteedCrit ? true : (Math.random() * 100 < (es.crit + critBonus + (ally.id === 'aria' ? 15 : 0)));
          if (skCrit) rawSk *= 1.75;
          const dmg = Math.max(1, Math.ceil(rawSk));
          const heroHeal = ally.skillHealPct ? Math.ceil(es.hp * ally.skillHealPct) : 0;
          const allyMax = getAllyMaxHp(id);
          const allyHeal = ally.skillHealPct ? Math.ceil(allyMax * ally.skillHealPct) : 0;
          if (heroHeal > 0) s.playerHp = Math.min(es.hp, s.playerHp + heroHeal);
          if (allyHeal > 0) s.allyHp[id] = Math.min(allyMax, (s.allyHp[id] || 0) + allyHeal);
          if (window.SFX) window.SFX.skill();
          if (guardianMode && target.isGuardian) {
            if (typeof recordGuardianDmg === 'function') recordGuardianDmg(dmg);
            dispatchEvent(new CustomEvent('allySkill', { detail: { allyId: id, uid: target.uid, skillName: ally.skillName, damage: dmg, heal: allyHeal, dead: false } }));
            emitPartyChange();
            syncBattleCanvas(false);
          } else {
            target.hp = Math.max(0, target.hp - dmg);
            const dead = target.hp <= 0;
            if (dead) {
              target.dead = true;
              if (focusedUid === target.uid) focusedUid = null;
            }
            dispatchEvent(new CustomEvent('allySkill', { detail: { allyId: id, uid: target.uid, skillName: ally.skillName, damage: dmg, heal: allyHeal, dead } }));
            checkWaveCleared();
            emitPartyChange();
            syncBattleCanvas(false);
            anyChanged = true;
          }
          continue;
        }
      }

      allyCooldowns[id] = (allyCooldowns[id] || ally.interval) - dt;
      if (allyCooldowns[id] > 0) continue;
      allyCooldowns[id] = ally.interval;
      let d = es.atk * (ally.atkRatio + (lv - 1) * ally.atkStep) * posMult * (0.9 + Math.random() * 0.2);
      const crit = Math.random() * 100 < (es.crit + critBonus);
      if (crit) d *= 1.75;
      const dmg = Math.max(1, Math.ceil(d));
      if (guardianMode && target.isGuardian) {
        if (typeof recordGuardianDmg === 'function') recordGuardianDmg(dmg);
        dispatchEvent(new CustomEvent('allyAttack', { detail: { allyId: id, uid: target.uid, damage: dmg, crit, dead: false } }));
        syncBattleCanvas(false);
        continue;
      }
      target.hp = Math.max(0, target.hp - dmg);
      const dead = target.hp <= 0;
      if (dead) {
        target.dead = true;
        if (focusedUid === target.uid) focusedUid = null;
      }
      dispatchEvent(new CustomEvent('allyAttack', { detail: { allyId: id, uid: target.uid, damage: dmg, crit, dead } }));
      checkWaveCleared();
      syncBattleCanvas(false);
      anyChanged = true;
    }
    if (anyChanged) save();
  }

  function tickEnemyAttacks(dt) {
    if (s.dead || guardianMode) return;
    const alive = getLivingEnemies();
    if (!alive.length) return;
    ensurePartyState();
    ensureAllyHp();
    const es = effStats();
    let changed = false;

    for (const en of alive) {
      const aliveFrontAllies = s.deployedAllies.filter(id => s.formation[id] === 'front' && (s.allyHp[id] || 0) > 0);
      const aliveBackAllies = s.deployedAllies.filter(id => s.formation[id] === 'back' && (s.allyHp[id] || 0) > 0);
      const heroAlive = s.playerHp > 0;
      const heroInFront = s.formation.hero === 'front' && heroAlive;
      const heroInBack = s.formation.hero === 'back' && heroAlive;

      // 보스 고유 스킬 발동 체크
      if (en.isBoss && !en.isGuardian && typeof en.skillTimer === 'number') {
        en.skillTimer -= dt;
        if (en.skillTimer <= 0) {
          const sk = BOSS_SKILLS[en.type % 10] || BOSS_SKILLS[0];
          en.skillTimer = sk.cd;
          en.atkTimer = Math.max(en.atkTimer, 0.9);

          const frontTargets = [];
          if (heroInFront) frontTargets.push({ target: 'hero', allyId: null });
          for (const aid of aliveFrontAllies) frontTargets.push({ target: 'ally', allyId: aid });
          const backTargets = [];
          if (heroInBack) backTargets.push({ target: 'hero', allyId: null });
          for (const aid of aliveBackAllies) backTargets.push({ target: 'ally', allyId: aid });

          let skillTargets = [];
          if (sk.target === 'all') {
            skillTargets = [...frontTargets, ...backTargets];
          } else if (sk.target === 'front') {
            skillTargets = frontTargets.length ? frontTargets : backTargets;
          } else if (sk.target === 'back') {
            skillTargets = backTargets.length ? backTargets : frontTargets;
          }

          if (skillTargets.length > 0) {
            const hits = [];
            const fallenAllies = [];
            let heroFell = false;
            const rawBase = Math.max(1, Math.round(en.atk * sk.mult) - es.def);

            for (const tgt of skillTargets) {
              if (tgt.target === 'ally' && tgt.allyId) {
                const allyDef = ALLY_MAP[tgt.allyId];
                const mitigate = (allyDef && allyDef.frontMitigate) ? (1 - allyDef.frontMitigate) : 1.0;
                const dmg = Math.max(1, Math.round(rawBase * mitigate));
                const prevHp = s.allyHp[tgt.allyId] || 0;
                s.allyHp[tgt.allyId] = Math.max(0, prevHp - dmg);
                hits.push({ target: 'ally', allyId: tgt.allyId, damage: dmg });
                if (prevHp > 0 && s.allyHp[tgt.allyId] <= 0) fallenAllies.push(tgt.allyId);
              } else {
                const dmg = Math.max(1, rawBase);
                const prevHeroHp = s.playerHp;
                s.playerHp = Math.max(0, prevHeroHp - dmg);
                hits.push({ target: 'hero', allyId: null, damage: dmg });
                if (prevHeroHp > 0 && s.playerHp <= 0) heroFell = true;
              }
            }

            changed = true;
            emitPartyChange();
            dispatchEvent(new CustomEvent('bossSkill', {
              detail: {
                uid: en.uid,
                type: en.type,
                name: sk.name,
                icon: sk.icon,
                color: sk.color,
                targetMode: sk.target,
                hits
              }
            }));

            const anyAliveNow = s.playerHp > 0 || s.deployedAllies.some(id => (s.allyHp[id] || 0) > 0);
            if (!anyAliveNow) {
              s.dead = true;
              const wasBoss = s.bossActive;
              s.bossActive = false;
              s.subStage = 1;
              showToast(wasBoss ? `보스 스킬 [${sk.name}]에 파티가 전멸해 ${s.stage}-1부터 다시 도전합니다.` : `파티 전멸! ${s.stage}-1부터 다시 도전합니다.`);
              scheduleSpawn(true, false, 1200);
              break;
            }
            for (const aid of fallenAllies) {
              const a = ALLY_MAP[aid];
              showToast(`🛡️ ${a ? a.name : '동료'}이(가) [${sk.name}]에 쓰러졌습니다! (다음 웨이브에서 부활)`);
            }
            if (heroFell) {
              showToast(`주인공이 [${sk.name}]에 쓰러졌습니다! 살아 있는 동료가 라운드를 이어갑니다.`);
            }
            continue;
          }
        }
      }

      en.atkTimer -= dt;
      if (en.atkTimer > 0) continue;
      en.atkTimer = en.atkInterval;

      if (!heroAlive && !aliveFrontAllies.length && !aliveBackAllies.length) {
        s.dead = true;
        const wasBoss = s.bossActive;
        s.bossActive = false;
        s.subStage = 1;
        showToast(wasBoss ? `파티 전멸! ${s.stage}-1부터 다시 도전합니다.` : `파티 전멸! ${s.stage}-1부터 다시 도전합니다.`);
        scheduleSpawn(true, false, 1200);
        break;
      }

      let hitTarget = 'hero';
      let hitAllyId = null;
      let mitigate = 1.0;

      if (aliveFrontAllies.length > 0 && (!heroInFront || Math.random() < 0.65)) {
        hitTarget = 'ally';
        hitAllyId = aliveFrontAllies[Math.floor(Math.random() * aliveFrontAllies.length)];
        const allyDef = ALLY_MAP[hitAllyId];
        if (allyDef && allyDef.frontMitigate) mitigate = 1 - allyDef.frontMitigate;
      } else if (heroInFront) {
        hitTarget = 'hero';
      } else if (aliveBackAllies.length > 0 && (!heroAlive || Math.random() < 0.35)) {
        hitTarget = 'ally';
        hitAllyId = aliveBackAllies[Math.floor(Math.random() * aliveBackAllies.length)];
      } else if (heroAlive) {
        hitTarget = 'hero';
      } else if (aliveFrontAllies.length > 0) {
        hitTarget = 'ally';
        hitAllyId = aliveFrontAllies[0];
      } else if (aliveBackAllies.length > 0) {
        hitTarget = 'ally';
        hitAllyId = aliveBackAllies[0];
      }

      const rawDmg = Math.max(1, Math.round(en.atk) - es.def);
      const dmg = Math.max(1, Math.round(rawDmg * mitigate));

      if (hitTarget === 'ally' && hitAllyId) {
        const prevHp = s.allyHp[hitAllyId] || 0;
        s.allyHp[hitAllyId] = Math.max(0, prevHp - dmg);
        changed = true;
        emitPartyChange();
        dispatchEvent(new CustomEvent('enemyAttack', { detail: { uid: en.uid, damage: dmg, isBoss: Boolean(en.isBoss), target: 'ally', allyId: hitAllyId } }));
        if (prevHp > 0 && s.allyHp[hitAllyId] <= 0) {
          const a = ALLY_MAP[hitAllyId];
          const anyAliveNow = s.playerHp > 0 || s.deployedAllies.some(id => (s.allyHp[id] || 0) > 0);
          if (!anyAliveNow) {
            s.dead = true;
            const wasBoss = s.bossActive;
            s.bossActive = false;
            s.subStage = 1;
            showToast(wasBoss ? `파티 전멸! ${s.stage}-1부터 다시 도전합니다.` : `파티 전멸! ${s.stage}-1부터 다시 도전합니다.`);
            scheduleSpawn(true, false, 1200);
            break;
          }
          showToast(`🛡️ ${a ? a.name : '동료'}이(가) 쓰러졌습니다! (다음 웨이브에서 부활)`);
        }
        continue;
      }

      const prevHeroHp = s.playerHp;
      s.playerHp = Math.max(0, prevHeroHp - dmg);
      changed = true;
      emitPartyChange();
      dispatchEvent(new CustomEvent('enemyAttack', { detail: { uid: en.uid, damage: dmg, isBoss: Boolean(en.isBoss), target: 'hero', allyId: null } }));
      if (prevHeroHp > 0 && s.playerHp <= 0) {
        const anyAllyAlive = s.deployedAllies.some(id => (s.allyHp[id] || 0) > 0);
        if (!anyAllyAlive) {
          s.dead = true;
          const wasBoss = s.bossActive;
          s.bossActive = false;
          s.subStage = 1;
          showToast(wasBoss ? `보스 라운드 실패! 파티가 전멸해 ${s.stage}-1부터 다시 도전합니다.` : `파티 전멸! ${s.stage}-1부터 다시 도전합니다.`);
          scheduleSpawn(true, false, 1200);
          break;
        } else {
          showToast('주인공이 쓰러졌습니다! 살아 있는 동료가 라운드를 이어갑니다.');
        }
      }
    }
    if (changed) save();
  }

  function summonPet(count = 1) {
    const cost = 10 * count;
    if (s.gem < cost) { showToast(`보석이 부족해요! (💎 ${cost} 필요)`); return; }
    s.gem -= cost;
    const pity = ensurePity();
    const rollOne = () => {
      pity.pet += 1;
      const hitPity = pity.pet >= PITY_MAX.pet;
      let tier;
      if (hitPity) {
        tier = 'legend';
      } else {
        const r = Math.random();
        if (r < 0.35) return { tier: 'miss', ico: '💨', label: '꽝', sub: '빈 알' };
        tier = r < 0.767 ? 'common' : r < 0.927 ? 'uncommon' : r < 0.982 ? 'rare' : r < 0.997 ? 'epic' : 'legend';
      }
      if (tier === 'legend') pity.pet = 0;
      const pet = pickRandom(PET_POOL[tier]), prev = s.ownedPets[pet.id] || 0, next = prev + 1;
      s.ownedPets[pet.id] = next;
      if (prev === 0 && !s.equippedPet) { s.equippedPet = pet.id; emitPetChange(); }
      return { tier, pet, prev, next, hitPity, img: `assets/pet-${pet.id}.png`, label: pet.name, sub: hitPity ? '천장!' : prev === 0 ? 'NEW' : `Lv.${next}` };
    };
    if (count === 1) {
      const res = rollOne();
      if (res.tier === 'miss') {
        $('petSummonResult').textContent = '꽝! 빈 알이었어요... 다음 기회에!';
        showGachaEffect('pet', 'miss', '꽝', '<span>💨</span>', '빈 알...', '아쉽지만 알이 부화하지 않았어요. 다음 기회에!');
      } else {
        const desc = `${res.hitPity ? '천장 확정! ' : ''}` + (res.prev === 0 ? `NEW! ${res.pet.desc(res.next)} · ${res.pet.ownDesc(res.next)}` : `Lv.${res.prev} → Lv.${res.next} 강화! (${res.pet.ownDesc(res.next)})`);
        $('petSummonResult').textContent = `[${res.pet.rarityLabel}] ${res.pet.name} Lv.${res.next}`;
        showGachaEffect('pet', res.tier, res.hitPity ? `천장 · ${res.pet.rarityLabel}` : res.pet.rarityLabel, `<img src="${res.img}" alt="${res.pet.name}" />`, res.pet.name, desc);
      }
      save(); return;
    }
    const items = []; let top = 'miss', hits = 0, news = 0;
    for (let i = 0; i < count; i++) {
      const res = rollOne(); items.push(res);
      if (RARITY_RANK[res.tier] > RARITY_RANK[top]) top = res.tier;
      if (res.tier !== 'miss') { hits++; if (res.prev === 0) news++; }
    }
    $('petSummonResult').textContent = `10회 완료! 획득 ${hits} · 신규 ${news}`;
    showGachaMultiEffect('pet', top, '펫 10회 결과', items, `펫 알 10회 개봉`, `획득 ${hits}개 · 신규 ${news}개 · 꽝 ${count - hits}개`);
    save();
  }

  function summonSkill(count = 1) {
    const cost = 10 * count;
    if (s.gem < cost) { showToast(`보석이 부족해요! (💎 ${cost} 필요)`); return; }
    s.gem -= cost;
    const pity = ensurePity();
    const rollOne = () => {
      pity.skill += 1;
      const hitPity = pity.skill >= PITY_MAX.skill;
      let tier;
      if (hitPity) {
        tier = 'legend';
      } else {
        const r = Math.random();
        if (r < 0.35) return { tier: 'miss', ico: '💨', label: '꽝', sub: '백지' };
        tier = r < 0.767 ? 'common' : r < 0.927 ? 'uncommon' : r < 0.982 ? 'rare' : r < 0.997 ? 'epic' : 'legend';
      }
      if (tier === 'legend') pity.skill = 0;
      const sk = pickRandom(SKILL_POOL[tier]), prev = s.ownedSkills[sk.id] || 0, next = prev + 1;
      s.ownedSkills[sk.id] = next;
      if (prev === 0) { const empty = s.equippedSkills.indexOf(null); if (empty !== -1) s.equippedSkills[empty] = sk.id; }
      return { tier, sk, prev, next, hitPity, ico: sk.icon, label: sk.name, sub: hitPity ? '천장!' : prev === 0 ? 'NEW' : `Lv.${next}` };
    };
    if (count === 1) {
      const res = rollOne();
      if (res.tier === 'miss') {
        $('skillSummonResult').textContent = '꽝! 백지 주문서였어요... 다음 기회에!';
        showGachaEffect('skill', 'miss', '꽝', '<span>💨</span>', '백지 주문서...', '아쉽지만 아무 주문도 적혀 있지 않았어요!');
      } else {
        const desc = `${res.hitPity ? '천장 확정! ' : ''}` + (res.prev === 0 ? `NEW! ${res.sk.desc(res.next)} · ${res.sk.ownDesc(res.next)}` : `Lv.${res.prev} → Lv.${res.next} 강화! (${res.sk.ownDesc(res.next)})`);
        $('skillSummonResult').textContent = `[${res.sk.rarityLabel}] ${res.sk.icon} ${res.sk.name} Lv.${res.next}`;
        showGachaEffect('skill', res.tier, res.hitPity ? `천장 · ${res.sk.rarityLabel}` : res.sk.rarityLabel, `<span>${res.sk.icon}</span>`, res.sk.name, desc);
      }
      save(); return;
    }
    const items = []; let top = 'miss', hits = 0, news = 0;
    for (let i = 0; i < count; i++) {
      const res = rollOne(); items.push(res);
      if (RARITY_RANK[res.tier] > RARITY_RANK[top]) top = res.tier;
      if (res.tier !== 'miss') { hits++; if (res.prev === 0) news++; }
    }
    $('skillSummonResult').textContent = `10회 완료! 획득 ${hits} · 신규 ${news}`;
    showGachaMultiEffect('skill', top, '스킬 10회 결과', items, `스킬 상자 10회 개봉`, `획득 ${hits}개 · 신규 ${news}개 · 꽝 ${count - hits}개`);
    save();
  }

  function loot(count = 1) {
    const cost = 10 * count;
    if (s.gem < cost) { showToast(`보석이 부족해요! (💎 ${cost} 필요)`); return; }
    s.gem -= cost;
    const pity = ensurePity();
    const rollOne = () => {
      pity.skin += 1;
      const hitPity = pity.skin >= PITY_MAX.skin;
      let tier;
      if (hitPity) {
        tier = 'legend';
      } else {
        const r = Math.random();
        if (r < 0.65) return { tier: 'miss', ico: '💨', label: '꽝', sub: '빈 상자' };
        tier = r < 0.877 ? 'common' : r < 0.957 ? 'uncommon' : r < 0.987 ? 'rare' : r < 0.997 ? 'epic' : 'legend';
      }
      if (tier === 'legend') pity.skin = 0;
      const skin = pickRandom(SKIN_POOL[tier]), prev = s.skinLevels[skin.id] || 0, next = prev + 1;
      s.skinLevels[skin.id] = next;
      if (!s.ownedSkins.includes(skin.id)) s.ownedSkins.push(skin.id);
      let refund = 0;
      if (prev === 0) {
        if (count === 1 || !s.equippedSkin || s.equippedSkin === 'default') { s.equippedSkin = skin.id; emitSkinChange(); }
      } else {
        refund = DUPLICATE_REFUND[tier]; s.gold += refund;
      }
      return { tier, skin, prev, next, refund, hitPity, img: `assets/hero-${skin.id}.png`, label: skin.name, sub: hitPity ? '천장!' : prev === 0 ? 'NEW' : `Lv.${next}` };
    };
    if (count === 1) {
      const res = rollOne();
      if (res.tier === 'miss') {
        $('summonResult').textContent = '꽝! 빈 상자였어요... 다음 기회에!';
        showGachaEffect('skin', 'miss', '꽝', '<span>💨</span>', '빈 상자...', '아쉽지만 다음 기회에 다시 도전해 보세요!');
      } else if (res.prev === 0) {
        $('summonResult').textContent = `[${res.skin.rarityLabel}] ${res.skin.name} 획득!`;
        showGachaEffect('skin', res.tier, res.hitPity ? `천장 · ${res.skin.rarityLabel}` : res.skin.rarityLabel, `<img src="${res.img}" alt="${res.skin.name}" />`, res.skin.name, `${res.hitPity ? '천장 확정! ' : ''}NEW! ${res.skin.ownDesc(res.next)} · 자동 착용 완료`);
      } else {
        $('summonResult').textContent = `중복! ${res.skin.name} Lv.${res.next} (+🪙${res.refund})`;
        showGachaEffect('skin', res.tier, `${res.hitPity ? '천장 · ' : ''}레벨업 · ${res.skin.rarityLabel}`, `<img src="${res.img}" alt="${res.skin.name}" />`, res.skin.name, `${res.hitPity ? '천장 확정! ' : ''}Lv.${res.prev} → Lv.${res.next} 강화! (${res.skin.ownDesc(res.next)}) · 🪙 +${res.refund}`);
      }
      save(); return;
    }
    const items = []; let top = 'miss', hits = 0, news = 0, totalRefund = 0;
    for (let i = 0; i < count; i++) {
      const res = rollOne(); items.push(res);
      if (RARITY_RANK[res.tier] > RARITY_RANK[top]) top = res.tier;
      if (res.tier !== 'miss') { hits++; if (res.prev === 0) news++; else totalRefund += res.refund; }
    }
    $('summonResult').textContent = `10회 완료! 획득 ${hits} · 신규 ${news}${totalRefund ? ` (+🪙${totalRefund})` : ''}`;
    showGachaMultiEffect('skin', top, '스킨 10회 결과', items, `스킨 상자 10회 개봉`, `획득 ${hits}개 · 신규 ${news}개${totalRefund ? ` · 중복 환급 🪙 +${totalRefund}` : ''}`);
    save();
  }

  addEventListener('selectTarget', ({ detail }) => {
    if (!detail) return;
    const found = getLivingEnemies().find(e => e.uid === detail.uid);
    if (found) {
      focusedUid = found.uid;
      syncBattleCanvas(false);
      render();
      showToast(`🎯 ${found.name} 집중 타겟 지정!`);
    }
  });

  let prevLastSeenAt = 0;
  try {
    const v = JSON.parse(localStorage.getItem('rpg-make-save'));
    if (v) {
      prevLastSeenAt = Number(v.lastSeenAt) || 0;
      s = { ...s, ...v, costs: { ...s.costs, ...v.costs } };
    }
    s.stage = Math.max(1, Number(s.stage) || 1);
    s.maxStage = Math.max(s.stage, Number(s.maxStage) || s.stage);
    s.subStage = Number(s.subStage);
    if (!Number.isFinite(s.subStage) || s.subStage < 1) {
      const legacy = Number(v && (v.roundKills ?? v.stageKills)) || 0;
      s.subStage = Math.min(MAX_SUB_STAGE, Math.max(1, Math.floor(legacy / 2) + 1));
    } else {
      s.subStage = Math.min(MAX_SUB_STAGE, Math.max(1, Math.floor(s.subStage)));
    }
    s.bossActive = s.subStage >= MAX_SUB_STAGE;
    s.repeatStage = Boolean(s.repeatStage);
    if (Array.isArray(s.clearedStages)) {
      s.clearedStages = Array.from(new Set(s.clearedStages.filter(n => Number.isInteger(n) && n >= 1)));
    } else {
      s.clearedStages = [];
      for (let st = 1; st < s.maxStage; st++) s.clearedStages.push(st);
    }

    s.ownedSkins = Array.isArray(s.ownedSkins) ? Array.from(new Set(['default', ...s.ownedSkins.filter(id => SKIN_MAP[id])])) : ['default'];
    s.skinLevels = s.skinLevels && typeof s.skinLevels === 'object' ? s.skinLevels : {};
    for (const id of s.ownedSkins) {
      if (!s.skinLevels[id] || s.skinLevels[id] < 1) s.skinLevels[id] = 1;
    }
    for (const k of Object.keys(s.skinLevels)) {
      if (!SKIN_MAP[k] || !(s.skinLevels[k] > 0)) delete s.skinLevels[k];
    }
    if (!s.skinLevels.default) s.skinLevels.default = 1;
    if (!s.skinLevels[s.equippedSkin]) s.equippedSkin = 'default';

    s.ownedPets = s.ownedPets && typeof s.ownedPets === 'object' ? s.ownedPets : {};
    for (const k of Object.keys(s.ownedPets)) { if (!PET_MAP[k] || !(s.ownedPets[k] > 0)) delete s.ownedPets[k]; }
    if (!s.ownedPets[s.equippedPet]) s.equippedPet = null;

    s.ownedSkills = s.ownedSkills && typeof s.ownedSkills === 'object' ? s.ownedSkills : {};
    for (const k of Object.keys(s.ownedSkills)) { if (!SKILL_MAP[k] || !(s.ownedSkills[k] > 0)) delete s.ownedSkills[k]; }
    if (!Array.isArray(s.equippedSkills) || s.equippedSkills.length !== 3) s.equippedSkills = [null, null, null];
    s.equippedSkills = s.equippedSkills.map(id => (id && s.ownedSkills[id] ? id : null));
    s.autoSkill = s.autoSkill !== false;
    s.crit = Math.min(45, Number(s.crit) || 3);

    if (!Array.isArray(s.enemies) || !s.enemies.length || s.dead) {
      s.dead = false;
      s.enemies = buildWave(s.stage, s.bossActive);
      s.playerHp = effStats().hp;
    } else {
      s.enemies.forEach((e, idx) => {
        ensureEnemyCombatFields(e, idx);
        if (typeof e.uid === 'number' && e.uid >= nextEnemyUid) nextEnemyUid = e.uid + 1;
      });
      if (!getLivingEnemies().length) {
        s.dead = false;
        s.enemies = buildWave(s.stage, s.bossActive);
      }
    }
  } catch {
    s.skinLevels = { default: 1 };
    s.enemies = buildWave(s.stage, s.bossActive);
  }

  // ===== 2배속 시스템 (나중에 패키지/광고 연동용 게이트 포함) =====
  // 정책 변경: 'free' (테스트 무료) | 'ad' (광고 시청 기간권) | 'pack' (영구 패키지)
  const SPEED2X_POLICY = 'free';

  function isSpeed2xUnlocked() {
    if (SPEED2X_POLICY === 'free') return true;
    if (s.speed2xOwned) return true;
    if ((s.speed2xPassUntil || 0) > Date.now()) return true;
    return false;
  }

  function getSpeedMult() {
    return (s.speed2x && isSpeed2xUnlocked()) ? 2 : 1;
  }

  function updateSpeed2xBtn() {
    const btn = $('speed2xBtn');
    if (!btn) return;
    const unlocked = isSpeed2xUnlocked();
    const active = unlocked && Boolean(s.speed2x);
    btn.classList.toggle('on', active);
    btn.classList.toggle('locked', !unlocked);
    if (!unlocked) {
      btn.textContent = SPEED2X_POLICY === 'pack' ? '🔒 2배속 패키지' : '📺 2배속 광고';
    } else if (active) {
      btn.textContent = '⚡ 2배속: ON';
    } else {
      btn.textContent = '⏩ 1배속';
    }
  }

  function toggleSpeed2x() {
    if (!isSpeed2xUnlocked()) {
      showToast(SPEED2X_POLICY === 'pack'
        ? '2배속 패키지를 구매하면 영구적으로 사용할 수 있어요!'
        : '광고 시청 후 2배속을 사용할 수 있어요!');
      return;
    }
    s.speed2x = !s.speed2x;
    updateSpeed2xBtn();
    dispatchEvent(new CustomEvent('speedChange', { detail: { mult: getSpeedMult() } }));
    save();
  }

  window.RPG_SPEED2X = {
    policy: SPEED2X_POLICY,
    isUnlocked: isSpeed2xUnlocked,
    getMult: getSpeedMult,
    getState: () => ({
      policy: SPEED2X_POLICY,
      active: Boolean(s.speed2x && isSpeed2xUnlocked()),
      owned: Boolean(s.speed2xOwned),
      passUntil: s.speed2xPassUntil || 0
    }),
    grantPermanent: () => {
      s.speed2xOwned = true;
      s.speed2x = true;
      updateSpeed2xBtn();
      dispatchEvent(new CustomEvent('speedChange', { detail: { mult: getSpeedMult() } }));
      showToast('⚡ 2배속 영구 패스가 활성화되었습니다!');
      save();
    },
    grantPassMinutes: (minutes = 120) => {
      const base = Math.max(Date.now(), s.speed2xPassUntil || 0);
      s.speed2xPassUntil = base + minutes * 60000;
      s.speed2x = true;
      updateSpeed2xBtn();
      dispatchEvent(new CustomEvent('speedChange', { detail: { mult: getSpeedMult() } }));
      showToast(`⚡ ${minutes}분 동안 2배속이 활성화되었습니다!`);
      save();
    }
  };

  if ($('speed2xBtn')) $('speed2xBtn').onclick = toggleSpeed2x;
  updateSpeed2xBtn();

  emitSkinChange(); emitPetChange(); emitPartyChange(); emitThemeChange();
  syncBattleCanvas(true);

  let heroHitTimer = 1.0;
  let regenTimer = 1.0;
  setInterval(() => {
    const dt = 0.1 * getSpeedMult();

    // 주인공 기본 공격
    heroHitTimer -= dt;
    if (heroHitTimer <= 0) {
      heroHitTimer += 1.0;
      hit();
    }

    // 적·동료 전투 틱
    tickEnemyAttacks(dt);
    tickAllies(dt);

    // 체력 자연 회복 틱
    regenTimer -= dt;
    if (regenTimer <= 0) {
      regenTimer += 1.0;
      const es = effStats();
      let hpChanged = false;
      if (!s.dead && s.playerHp > 0 && s.playerHp < es.hp) { s.playerHp = Math.min(es.hp, s.playerHp + es.regen); hpChanged = true; }
      if (!s.dead) {
        ensureAllyHp();
        const allyRegen = Math.max(1, Math.round(es.regen * 0.8));
        for (const id of s.deployedAllies) {
          const mhp = getAllyMaxHp(id);
          if (s.allyHp[id] > 0 && s.allyHp[id] < mhp) {
            s.allyHp[id] = Math.min(mhp, s.allyHp[id] + allyRegen);
            hpChanged = true;
          }
        }
        if (hpChanged) emitPartyChange();
      }
      if (hpChanged) save();
    }

    // 스킬 쿨타임 및 자동 시전
    for (const id of Object.keys(skillCooldowns)) skillCooldowns[id] = Math.max(0, skillCooldowns[id] - dt);
    if (s.autoSkill && !s.dead) {
      for (const id of s.equippedSkills) {
        if (id && (skillCooldowns[id] || 0) <= 0.01) { castSkill(id, true); break; }
      }
    }
    renderSkillSlots();
  }, 100);

  document.querySelectorAll('.upgrade').forEach(b => b.onclick = () => {
    const t = b.dataset.upgrade;
    const batch = calcUpgradeBatch(t, upMult);
    if (batch.steps === 0 || s.gold < batch.cost) return;
    s.gold -= batch.cost;
    s.costs[t] = batch.nextUnitCost;
    for (let i = 0; i < batch.steps; i++) {
      if (t === 'wand') s.atk += 3;
      if (t === 'robe') { s.hp += 20; s.playerHp += 20; }
      if (t === 'book') s.crit = Math.min(45, s.crit + Math.max(0.35, 1.15 * (1 - s.crit / 50)));
      if (t === 'shield') s.def += 1;
      if (t === 'herb') s.regen += 1;
    }
    s.level += batch.steps;
    if (window.SFX) window.SFX.upgrade();
    if (typeof ensureQuestState === 'function') ensureQuestState().upgrades += batch.steps;
    save();
  });

  if ($('upMult1')) $('upMult1').onclick = () => { upMult = 1; render(); };
  if ($('upMult10')) $('upMult10').onclick = () => { upMult = 10; render(); };

  for (let i = 0; i < 3; i++) {
    const btn = $('skillSlot' + i);
    if (btn) btn.onclick = () => { const id = s.equippedSkills[i]; if (id) castSkill(id, false); };
  }
  if ($('autoSkillBtn')) $('autoSkillBtn').onclick = () => { s.autoSkill = !s.autoSkill; save(); showToast(`자동 스킬 ${s.autoSkill ? 'ON' : 'OFF'}`); };
  if ($('previousStage')) $('previousStage').onclick = () => changeStage(s.stage - 1);
  if ($('nextStage')) $('nextStage').onclick = () => changeStage(s.stage + 1);
  if ($('repeatStage')) $('repeatStage').onclick = () => { s.repeatStage = !s.repeatStage; save(); showToast(`반복 사냥 ${s.repeatStage ? 'ON' : 'OFF'}`); };
  if ($('petSummon')) $('petSummon').onclick = () => summonPet(1);
  if ($('petSummon10')) $('petSummon10').onclick = () => summonPet(10);
  if ($('skillSummon')) $('skillSummon').onclick = () => summonSkill(1);
  if ($('skillSummon10')) $('skillSummon10').onclick = () => summonSkill(10);
  $('summon').onclick = () => loot(1);
  if ($('summon10')) $('summon10').onclick = () => loot(10);

  function renderStageModal() {
    const grid = $('stageGrid');
    if (!grid) return;
    const countEl = $('stageModalCount');
    if (countEl) countEl.textContent = `최고 도달 ${s.maxStage}R · 원하는 스테이지를 선택해 바로 이동하세요`;
    const frag = document.createDocumentFragment();
    for (let st = 1; st <= s.maxStage; st++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isCur = st === s.stage;
      const cleared = isStageCleared(st);
      btn.className = `stage-card${isCur ? ' current' : ''}${cleared ? ' cleared' : ''}`;
      const badge = isCur ? '현재' : cleared ? '클리어' : st === s.maxStage ? '도전 중' : '미클리어';
      const theme = getTheme(st);
      const reward = stageBossGem(st);
      const rewardLabel = cleared ? `재클리어 💎 ${reward}` : `최초 💎 ${reward}`;
      btn.innerHTML = `<div class="stage-card-top"><span class="stage-card-num">${st}R</span><span class="stage-badge">${badge}</span></div><div class="stage-card-theme">${theme.name}</div><div class="stage-card-reward">${rewardLabel}</div>`;
      if (isCur) {
        btn.disabled = true;
      } else {
        btn.onclick = () => { changeStage(st); closeModal('stageModal'); };
      }
      frag.appendChild(btn);
    }
    grid.replaceChildren(frag);
  }

  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  function ensureQuestState() {
    const tk = todayKey();
    if (!s.quest || typeof s.quest !== 'object') {
      s.quest = { date: tk, kills: 0, waves: 0, upgrades: 0, summons: 0, claimedDaily: [], claimedAch: [], achTier: {}, loginDays: 1, lastLoginDate: tk };
    }
    if (!Array.isArray(s.quest.claimedDaily)) s.quest.claimedDaily = [];
    if (!Array.isArray(s.quest.claimedAch)) s.quest.claimedAch = [];
    if (!s.quest.achTier || typeof s.quest.achTier !== 'object') s.quest.achTier = {};
    // 기존 1회성 업적 완료 기록 → 1회차 완료로 자동 마이그레이션
    for (const id of s.quest.claimedAch) {
      if (!s.quest.achTier[id]) s.quest.achTier[id] = 1;
    }
    if (!Number.isFinite(s.quest.loginDays) || s.quest.loginDays < 1) s.quest.loginDays = 1;
    if (s.quest.lastLoginDate !== tk) {
      if (s.quest.lastLoginDate) s.quest.loginDays += 1;
      s.quest.lastLoginDate = tk;
    }
    if (s.quest.date !== tk) {
      s.quest.date = tk;
      s.quest.kills = 0;
      s.quest.waves = 0;
      s.quest.upgrades = 0;
      s.quest.summons = 0;
      s.quest.claimedDaily = [];
    }
    return s.quest;
  }

  const DAILY_QUESTS = [
    { id: 'd_kills', title: '몬스터 15마리 처치', goal: 15, val: q => q.kills, gem: 5, gold: 0 },
    { id: 'd_waves', title: '스테이지 5웨이브 클리어', goal: 5, val: q => q.waves, gem: 0, gold: 250 },
    { id: 'd_up', title: '능력치 강화 3회', goal: 3, val: q => q.upgrades, gem: 5, gold: 0 },
    { id: 'd_sum', title: '뽑기 1회 진행', goal: 1, val: q => q.summons, gem: 5, gold: 0 }
  ];
  const ACHIEVEMENTS = [
    { id: 'a_login', title: '성실한 용사', desc: g => `누적 출석 ${g}일 달성`, goal: t => [1, 3, 7, 14, 30, 60, 100][t] ?? (100 + (t - 6) * 50), val: () => ensureQuestState().loginDays || 1, gem: t => 10 + t * 5, gold: () => 0 },
    { id: 'a_guardian', title: '수호신의 심판자', desc: g => `고대 수호신 최고 피해 ${g.toLocaleString()}`, goal: t => [1000, 5000, 20000, 100000, 500000, 2000000, 5000000][t] ?? (5000000 + (t - 6) * 5000000), val: () => Math.max(Number(s.guardianBestAllTime) || 0, (s.scarecrow && Number(s.scarecrow.bestDmg)) || 0), gem: t => 15 + t * 5, gold: () => 0 },
    { id: 'a_stage', title: '스테이지 돌파', desc: g => `최고 ${g}R 도달`, goal: t => 5 * (t + 1), val: () => s.maxStage, gem: t => 10 + t * 5, gold: () => 0 },
    { id: 'a_clear', title: '보스 토벌가', desc: g => `클리어 스테이지 ${g}개`, goal: t => 1 + t * 3, val: () => (s.clearedStages || []).length, gem: t => 10 + t * 5, gold: () => 0 },
    { id: 'a_waves', title: '베테랑 사냥꾼', desc: g => `누적 ${g}웨이브 클리어`, goal: t => 50 * (t + 1), val: () => s.kills, gem: () => 0, gold: t => 300 + t * 150 },
    { id: 'a_pet', title: '펫 수집가', desc: g => `펫 ${g}종 보유`, goal: t => Math.min(PETS.length, 2 + t * 2), maxTier: Math.ceil((PETS.length - 2) / 2) + 1, val: () => Object.keys(s.ownedPets || {}).length, gem: t => 10 + t * 5, gold: () => 0 },
    { id: 'a_skill', title: '스킬 마스터', desc: g => `스킬 ${g}종 보유`, goal: t => Math.min(SKILLS.length, 2 + t * 2), maxTier: Math.ceil((SKILLS.length - 2) / 2) + 1, val: () => Object.keys(s.ownedSkills || {}).length, gem: t => 10 + t * 5, gold: () => 0 },
    { id: 'a_skin', title: '패션 리더', desc: g => `스킨 ${g}종 보유`, goal: t => Math.min(SKINS.length, 2 + t * 2), maxTier: Math.ceil((SKINS.length - 2) / 2) + 1, val: () => (s.ownedSkins || []).length, gem: t => 10 + t * 5, gold: () => 0 },
    { id: 'a_gear', title: '장비 수집가', desc: g => `장비 ${g}종 보유`, goal: t => Math.min(GEARS.length, 4 + t * 4), maxTier: Math.ceil((GEARS.length - 4) / 4) + 1, val: () => Object.keys(s.ownedGears || {}).length, gem: t => 15 + t * 5, gold: () => 0 }
  ];

  function countClaimableQuests() {
    const q = ensureQuestState();
    let n = 0;
    for (const it of DAILY_QUESTS) {
      if (!q.claimedDaily.includes(it.id) && it.val(q) >= it.goal) n++;
    }
    for (const it of ACHIEVEMENTS) {
      const tier = q.achTier[it.id] || 0;
      if (it.maxTier && tier >= it.maxTier) continue;
      if (it.val() >= it.goal(tier)) n++;
    }
    return n;
  }

  function updateQuestBadge() {
    const badge = $('questNotifBadge');
    if (!badge) return;
    const n = countClaimableQuests();
    badge.textContent = String(n);
    badge.classList.toggle('hidden', n === 0);
  }

  function buildQuestRows(list, claimedArr, isDaily) {
    const q = ensureQuestState();
    const frag = document.createDocumentFragment();
    for (const it of list) {
      if (isDaily) {
        const cur = Math.min(it.goal, it.val(q));
        const done = claimedArr.includes(it.id);
        const ready = !done && cur >= it.goal;
        const pct = Math.min(100, Math.round((cur / it.goal) * 100));
        const rewardTxt = it.gem > 0 ? `보상: 💎 ${it.gem}` : `보상: 🪙 ${fmt(it.gold)}`;

        const row = document.createElement('div');
        row.className = `q-row${done ? ' done' : ''}`;
        row.innerHTML = `<div class="q-info"><div class="q-top"><b>${it.title}</b><span>${cur} / ${it.goal}</span></div><div class="q-bar"><i style="width:${pct}%"></i></div><div class="q-reward">${rewardTxt}</div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `q-claim-btn${done ? ' done' : ready ? ' ready' : ''}`;
        btn.textContent = done ? '완료' : ready ? '받기' : '진행 중';
        if (ready) {
          btn.onclick = () => {
            if (claimedArr.includes(it.id)) return;
            claimedArr.push(it.id);
            if (it.gem > 0) s.gem += it.gem;
            if (it.gold > 0) s.gold += it.gold;
            showToast(`${it.title} 달성! ${it.gem > 0 ? `💎 +${it.gem}` : `🪙 +${fmt(it.gold)}`}`);
            save();
            renderQuestModal();
          };
        } else {
          btn.disabled = true;
        }
        row.appendChild(btn);
        frag.appendChild(row);
      } else {
        const tier = q.achTier[it.id] || 0;
        const maxed = Boolean(it.maxTier && tier >= it.maxTier);
        const target = it.goal(maxed ? Math.max(0, tier - 1) : tier);
        const rawVal = it.val();
        const cur = Math.min(target, rawVal);
        const ready = !maxed && rawVal >= target;
        const pct = Math.min(100, Math.round((cur / target) * 100));
        const gemR = it.gem(tier);
        const goldR = it.gold(tier);
        const rewardTxt = maxed ? '모든 회차 달성 완료' : gemR > 0 ? `보상: 💎 ${gemR}` : `보상: 🪙 ${fmt(goldR)}`;
        const titleTxt = maxed ? `${it.title} (MAX)` : `${it.title} · ${tier + 1}회차 (${it.desc(target)})`;

        const row = document.createElement('div');
        row.className = `q-row${maxed ? ' done' : ''}`;
        row.innerHTML = `<div class="q-info"><div class="q-top"><b>${titleTxt}</b><span>${cur} / ${target}</span></div><div class="q-bar"><i style="width:${pct}%"></i></div><div class="q-reward">${rewardTxt}</div></div>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `q-claim-btn${maxed ? ' done' : ready ? ' ready' : ''}`;
        btn.textContent = maxed ? '완료' : ready ? '받기' : '진행 중';
        if (ready) {
          btn.onclick = () => {
            const curTier = q.achTier[it.id] || 0;
            if (it.maxTier && curTier >= it.maxTier) return;
            const gNow = it.goal(curTier);
            if (it.val() < gNow) return;
            const gR = it.gem(curTier);
            const auR = it.gold(curTier);
            q.achTier[it.id] = curTier + 1;
            if (gR > 0) s.gem += gR;
            if (auR > 0) s.gold += auR;
            showToast(`${it.title} ${curTier + 1}회차 달성! ${gR > 0 ? `💎 +${gR}` : `🪙 +${fmt(auR)}`}`);
            save();
            renderQuestModal();
          };
        } else {
          btn.disabled = true;
        }
        row.appendChild(btn);
        frag.appendChild(row);
      }
    }
    return frag;
  }

  function countClaimableDaily(q) {
    let n = 0;
    for (const it of DAILY_QUESTS) {
      if (!q.claimedDaily.includes(it.id) && it.val(q) >= it.goal) n++;
    }
    return n;
  }

  function countClaimableAchTiers(q) {
    let n = 0;
    for (const it of ACHIEVEMENTS) {
      let tier = q.achTier[it.id] || 0;
      const val = it.val();
      while ((!it.maxTier || tier < it.maxTier) && val >= it.goal(tier)) {
        n++;
        tier++;
      }
    }
    return n;
  }

  function claimAllDaily() {
    const q = ensureQuestState();
    let count = 0;
    let totalGem = 0;
    let totalGold = 0;
    for (const it of DAILY_QUESTS) {
      if (!q.claimedDaily.includes(it.id) && it.val(q) >= it.goal) {
        q.claimedDaily.push(it.id);
        totalGem += it.gem || 0;
        totalGold += it.gold || 0;
        count++;
      }
    }
    if (count === 0) return;
    if (totalGem > 0) s.gem += totalGem;
    if (totalGold > 0) s.gold += totalGold;
    const rewards = [];
    if (totalGem > 0) rewards.push(`💎 +${totalGem}`);
    if (totalGold > 0) rewards.push(`🪙 +${fmt(totalGold)}`);
    showToast(`일일 퀘스트 ${count}개 일괄 수령! ${rewards.join(' · ')}`);
    save();
    renderQuestModal();
  }

  function claimAllAch() {
    const q = ensureQuestState();
    let count = 0;
    let totalGem = 0;
    let totalGold = 0;
    for (const it of ACHIEVEMENTS) {
      let tier = q.achTier[it.id] || 0;
      const val = it.val();
      while ((!it.maxTier || tier < it.maxTier) && val >= it.goal(tier)) {
        totalGem += it.gem(tier) || 0;
        totalGold += it.gold(tier) || 0;
        tier++;
        count++;
      }
      q.achTier[it.id] = tier;
    }
    if (count === 0) return;
    if (totalGem > 0) s.gem += totalGem;
    if (totalGold > 0) s.gold += totalGold;
    const rewards = [];
    if (totalGem > 0) rewards.push(`💎 +${totalGem}`);
    if (totalGold > 0) rewards.push(`🪙 +${fmt(totalGold)}`);
    showToast(`업적 ${count}회분 일괄 수령! ${rewards.join(' · ')}`);
    save();
    renderQuestModal();
  }

  if ($('claimAllDailyBtn')) $('claimAllDailyBtn').onclick = claimAllDaily;
  if ($('claimAllAchBtn')) $('claimAllAchBtn').onclick = claimAllAch;

  function renderQuestModal() {
    const q = ensureQuestState();
    const dEl = $('dailyQuestList');
    const aEl = $('achList');
    if (dEl) dEl.replaceChildren(buildQuestRows(DAILY_QUESTS, q.claimedDaily, true));
    if (aEl) aEl.replaceChildren(buildQuestRows(ACHIEVEMENTS, q.claimedAch, false));
    const dReady = countClaimableDaily(q);
    const aReady = countClaimableAchTiers(q);
    const dBtn = $('claimAllDailyBtn');
    const aBtn = $('claimAllAchBtn');
    if (dBtn) {
      dBtn.disabled = dReady === 0;
      dBtn.classList.toggle('ready', dReady > 0);
      dBtn.textContent = dReady > 0 ? `전체 받기 (${dReady})` : '전체 받기';
    }
    if (aBtn) {
      aBtn.disabled = aReady === 0;
      aBtn.classList.toggle('ready', aReady > 0);
      aBtn.textContent = aReady > 0 ? `전체 받기 (${aReady})` : '전체 받기';
    }
    updateQuestBadge();
  }

  function getAllyUpgradeCost(ally, lv) {
    return Math.round(ally.baseCost * Math.pow(2.37, Math.max(0, lv - 1)));
  }

  function moveUnitToTile(unitId, targetPos, targetRow) {
    ensurePartyState();
    const curPos = s.formation[unitId];
    const curRow = s.formationRows[unitId] ?? 1;
    if (curPos === targetPos && curRow === targetRow) return;

    const deployedIds = ['hero', ...s.deployedAllies];
    const occupant = deployedIds.find(id => id !== unitId && s.formation[id] === targetPos && (s.formationRows[id] ?? 1) === targetRow);
    if (occupant) {
      s.formation[occupant] = curPos;
      s.formationRows[occupant] = curRow;
    }
    s.formation[unitId] = targetPos;
    s.formationRows[unitId] = targetRow;
    selectedTileUnitId = null;
    emitPartyChange();
    renderPartyModal();
    save();
  }

  function renderPartyModal() {
    ensurePartyState();
    const grid = $('formationTileGrid');
    const hint = $('formationHint');
    const roster = $('allyRoster');
    const countText = $('allyCountText');
    if (countText) {
      const ownedCnt = ALLIES.filter(a => (s.ownedAllies[a.id] || 0) > 0).length;
      countText.textContent = `출전 ${s.deployedAllies.length + 1} / ${MAX_DEPLOYED_ALLIES + 1}명 · 보유 ${ownedCnt} / ${ALLIES.length}`;
    }

    const skin = getEquippedSkin();
    const units = [
      { id: 'hero', isHero: true, name: `${skin.name}`, role: '내 캐릭터', img: `assets/hero-${skin.id}.png`, pos: s.formation.hero, row: s.formationRows.hero ?? 1 }
    ];
    for (const id of s.deployedAllies) {
      const a = ALLY_MAP[id];
      if (!a) continue;
      units.push({ id: a.id, isHero: false, name: a.name, role: `Lv.${s.ownedAllies[id] || 1}`, img: a.img, pos: s.formation[id] || 'front', row: s.formationRows[id] ?? 1 });
    }
    if (selectedTileUnitId && !units.some(u => u.id === selectedTileUnitId)) selectedTileUnitId = null;
    if (hint) {
      const selUnit = units.find(u => u.id === selectedTileUnitId);
      hint.textContent = selUnit ? `✨ ${selUnit.name} 선택됨 — 이동할 타일을 클릭하세요` : '유닛을 클릭하거나 끌어다 원하는 타일에 배치하세요';
    }

    if (grid) {
      const rowLabels = ['상단', '중단', '하단'];
      const cols = ['back', 'front'];
      const html = [];
      for (let r = 0; r < 3; r++) {
        for (const col of cols) {
          const u = units.find(x => x.pos === col && x.row === r);
          const coordText = `${col === 'front' ? '전열' : '후열'} · ${rowLabels[r]}`;
          const moveReady = selectedTileUnitId && (!u || u.id !== selectedTileUnitId);
          html.push(`<div class="map-tile is-${col}${moveReady ? ' move-ready' : ''}" data-tile-pos="${col}" data-tile-row="${r}">
            <span class="map-tile-coord">${coordText}</span>
            ${u ? `<div class="tile-unit ${u.isHero ? 'is-hero' : 'is-ally'}${selectedTileUnitId === u.id ? ' selected' : ''}" draggable="true" data-unit-id="${u.id}">
              <img class="tile-unit-img" src="${u.img}" alt="${u.name}" />
              <div class="tile-unit-info"><b>${u.name}</b><small>${u.role}</small></div>
            </div>` : ''}
          </div>`);
        }
      }
      grid.innerHTML = html.join('');

      grid.querySelectorAll('.map-tile').forEach(tile => {
        const pos = tile.dataset.tilePos;
        const row = Number(tile.dataset.tileRow);

        tile.onclick = () => {
          const uEl = tile.querySelector('.tile-unit');
          const tileUnitId = uEl ? uEl.dataset.unitId : null;
          if (!selectedTileUnitId) {
            if (tileUnitId) {
              selectedTileUnitId = tileUnitId;
              renderPartyModal();
            }
            return;
          }
          if (selectedTileUnitId === tileUnitId) {
            selectedTileUnitId = null;
            renderPartyModal();
            return;
          }
          moveUnitToTile(selectedTileUnitId, pos, row);
        };

        tile.ondragover = e => {
          e.preventDefault();
          tile.classList.add('drop-target');
        };
        tile.ondragleave = () => tile.classList.remove('drop-target');
        tile.ondrop = e => {
          e.preventDefault();
          tile.classList.remove('drop-target');
          const dragUnitId = e.dataTransfer.getData('text/plain');
          if (dragUnitId && units.some(u => u.id === dragUnitId)) {
            moveUnitToTile(dragUnitId, pos, row);
          }
        };
      });

      grid.querySelectorAll('.tile-unit').forEach(uEl => {
        uEl.ondragstart = e => {
          e.dataTransfer.setData('text/plain', uEl.dataset.unitId);
          e.dataTransfer.effectAllowed = 'move';
        };
      });
    }

    if (roster) {
      const es = effStats();
      roster.innerHTML = ALLIES.map(a => {
        const maxLv = a.maxLv || 10;
        const rawLv = s.ownedAllies[a.id] || 0;
        const unlocked = rawLv > 0;
        const lv = unlocked ? Math.min(maxLv, rawLv) : 1;
        const isMax = unlocked && lv >= maxLv;
        const deployed = unlocked && s.deployedAllies.includes(a.id);
        const cost = getAllyUpgradeCost(a, lv);
        const unlockGem = a.unlockGem || 100;
        const atkMult = a.atkRatio + (lv - 1) * a.atkStep;
        const hpMult = a.hpRatio + (lv - 1) * a.hpStep;
        const estDmg = Math.max(1, Math.round(es.atk * atkMult));
        return `<div class="ally-card${unlocked ? '' : ' locked'}">
          <img class="ally-card-img" src="${a.img}" alt="${a.name}" />
          <div>
            <div class="ally-card-head">
              <b>${a.name}</b>
              <span class="ally-role-badge">${a.role}</span>
              <span class="ally-role-badge">${!unlocked ? '미개방' : isMax ? `MAX Lv.${maxLv}` : `Lv.${lv} / ${maxLv}`}</span>
            </div>
            <div class="ally-card-desc">${a.desc}</div>
            ${a.skillName ? `<div class="ally-skill-box"><b>${a.skillName}</b> (${a.skillCd}초 자동) — ${a.skillDesc(lv)}</div>` : ''}
            <div class="ally-card-stats">💚 체력 ${unlocked ? `${Math.round(s.allyHp?.[a.id] ?? getAllyMaxHp(a.id)).toLocaleString()} / ` : ''}${getAllyMaxHp(a.id).toLocaleString()} (주인공 ×${Math.round(hpMult * 100)}%) · ⚔️ 공격 약 ${estDmg.toLocaleString()} (×${Math.round(atkMult * 100)}%)${unlocked ? ` · ${deployed ? (s.formation[a.id] === 'front' ? '전열' : '후열') : '대기'}` : ''}</div>
            <div class="ally-card-actions">
              ${unlocked
                ? `<button type="button" class="ally-up-btn" data-up-ally="${a.id}" ${(isMax || s.gold < cost) ? 'disabled' : ''}>${isMax ? '✨ MAX 레벨' : `강화 · 💰 ${cost.toLocaleString()}`}</button>
                   <button type="button" class="ally-deploy-btn ${deployed ? 'active' : ''}" data-toggle-ally="${a.id}">${deployed ? '대기시키기' : '출전시키기'}</button>`
                : `<button type="button" class="ally-unlock-btn" data-unlock-ally="${a.id}" ${s.gem < unlockGem ? 'disabled' : ''}>🔓 개방 · 💎 ${unlockGem}</button>`}
            </div>
          </div>
        </div>`;
      }).join('');

      roster.querySelectorAll('[data-unlock-ally]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.unlockAlly;
          const a = ALLY_MAP[id];
          const gemCost = a.unlockGem || 100;
          if (s.gem < gemCost) { showToast(`보석이 부족해요! (💎 ${gemCost} 필요)`); return; }
          s.gem -= gemCost;
          s.ownedAllies[id] = 1;
          s.allyHp[id] = getAllyMaxHp(id);
          if (s.deployedAllies.length < MAX_DEPLOYED_ALLIES) {
            s.deployedAllies.push(id);
            const occupied = (s.formation.hero === s.formation[id] && (s.formationRows.hero ?? 1) === (s.formationRows[id] ?? 1));
            if (occupied) s.formationRows[id] = ((s.formationRows.hero ?? 1) + 1) % 3;
          }
          if (window.SFX) window.SFX.reward();
          showToast(`🎉 ${a.name} 동료 개방 완료!`);
          emitPartyChange();
          renderPartyModal();
          save();
        };
      });

      roster.querySelectorAll('[data-up-ally]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.upAlly;
          const a = ALLY_MAP[id];
          const maxLv = a.maxLv || 10;
          const lv = s.ownedAllies[id] || 0;
          if (lv < 1) { showToast('먼저 동료를 개방해 주세요!'); return; }
          if (lv >= maxLv) { showToast('이미 최대 레벨입니다!'); return; }
          const cost = getAllyUpgradeCost(a, lv);
          if (s.gold < cost) { showToast('골드가 부족해요!'); return; }
          s.gold -= cost;
          s.ownedAllies[id] = Math.min(maxLv, lv + 1);
          if (window.SFX) window.SFX.upgrade();
          showToast(`${a.name} Lv.${s.ownedAllies[id]} / ${maxLv} 강화 완료!`);
          emitPartyChange();
          renderPartyModal();
          save();
        };
      });

      roster.querySelectorAll('[data-toggle-ally]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.toggleAlly;
          const idx = s.deployedAllies.indexOf(id);
          if (idx >= 0) s.deployedAllies.splice(idx, 1);
          else {
            if (s.deployedAllies.length >= MAX_DEPLOYED_ALLIES) {
              showToast(`최대 ${MAX_DEPLOYED_ALLIES + 1}명(주인공 + 동료 ${MAX_DEPLOYED_ALLIES}명)까지 배치할 수 있어요! 먼저 출전 중인 동료를 대기시켜 주세요.`);
              return;
            }
            s.deployedAllies.push(id);
            const occupied = (s.formation.hero === s.formation[id] && (s.formationRows.hero ?? 1) === (s.formationRows[id] ?? 1));
            if (occupied) s.formationRows[id] = ((s.formationRows.hero ?? 1) + 1) % 3;
          }
          emitPartyChange();
          renderPartyModal();
          save();
        };
      });
    }
  }

  if ($('swapFormationBtn')) {
    $('swapFormationBtn').onclick = () => {
      ensurePartyState();
      s.formation.hero = s.formation.hero === 'front' ? 'back' : 'front';
      for (const a of ALLIES) {
        s.formation[a.id] = s.formation[a.id] === 'front' ? 'back' : 'front';
      }
      emitPartyChange();
      renderPartyModal();
      save();
      showToast('앞↔뒤 진형을 교대했습니다!');
    };
  }

  function openModal(id) {
    const el = $(id);
    if (!el) return;
    if (id === 'stageModal') renderStageModal();
    if (id === 'questModal') renderQuestModal();
    if (id === 'partyModal') renderPartyModal();
    el.classList.remove('hidden');
    document.body.classList.add('modal-open');
  }
  function closeModal(id) { const el = $(id); if (!el) return; el.classList.add('hidden'); if (!document.querySelector('.modal-backdrop:not(.hidden)')) document.body.classList.remove('modal-open'); }

  if ($('openStatModal')) $('openStatModal').onclick = () => openModal('statModal');
  if ($('openGearModal')) $('openGearModal').onclick = () => openModal('gearModal');
  if ($('openPetModal')) $('openPetModal').onclick = () => openModal('petModal');
  if ($('openSkillModal')) $('openSkillModal').onclick = () => openModal('skillModal');
  if ($('openSkinModal')) $('openSkinModal').onclick = () => openModal('skinModal');
  if ($('openPartyModal')) $('openPartyModal').onclick = () => openModal('partyModal');
  if ($('openStageModal')) $('openStageModal').onclick = () => openModal('stageModal');
  if ($('openQuestModal')) $('openQuestModal').onclick = () => openModal('questModal');

  function renderGearList(gridId, list) {
    const grid = $(gridId);
    if (!grid) return;
    const frag = document.createDocumentFragment();
    for (const g of list) {
      const lv = s.ownedGears[g.id] || 0;
      const has = lv > 0;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `gear-tile r-${g.rarity}${has ? '' : ' locked'}`;
      el.title = `[${g.rarityLabel}] ${g.name} (${has ? `Lv.${lv}` : '미보유'})\n${g.ownDesc(has ? lv : 1)}`;
      el.setAttribute('aria-label', `${g.rarityLabel} ${g.name} ${has ? `레벨 ${lv}` : '미보유'}`);
      el.innerHTML = `<span class="tile-ico">${g.icon}</span>${has ? `<span class="tile-lv">${lv}</span>` : ''}`;
      el.onclick = () => showToast(`[${g.rarityLabel}] ${g.name} · ${has ? `Lv.${lv} ` : '(미보유) '}${g.ownDesc(has ? lv : 1)}`);
      frag.appendChild(el);
    }
    grid.replaceChildren(frag);
  }

  function renderGears() {
    if (!s.ownedGears || typeof s.ownedGears !== 'object') s.ownedGears = {};
    const weaponOwned = WEAPONS.filter(g => (s.ownedGears[g.id] || 0) > 0).length;
    const armorOwned = ARMORS.filter(g => (s.ownedGears[g.id] || 0) > 0).length;
    const ownedCount = weaponOwned + armorOwned;
    if ($('gearCount')) $('gearCount').textContent = `보유 ${ownedCount} / ${GEARS.length} · 보유효과만 상시 적용`;
    if ($('gearMenuBadge')) $('gearMenuBadge').textContent = `보유 ${ownedCount} / ${GEARS.length}`;
    if ($('weaponCount')) $('weaponCount').textContent = `${weaponOwned} / ${WEAPONS.length}`;
    if ($('armorCount')) $('armorCount').textContent = `${armorOwned} / ${ARMORS.length}`;
    renderGearList('weaponGrid', WEAPONS);
    renderGearList('armorGrid', ARMORS);
  }

  function summonGear(count = 1, kind = 'weapon') {
    const cost = 10 * count;
    if (s.gem < cost) { showToast(`보석이 부족해요! (💎 ${cost} 필요)`); return; }
    if (!s.ownedGears || typeof s.ownedGears !== 'object') s.ownedGears = {};
    s.gem -= cost;
    ensureQuestState().summons += count;
    const isWeapon = kind === 'weapon';
    const gType = isWeapon ? 'weapon' : 'armor';
    const labelKo = isWeapon ? '무기' : '방어구';
    const resultEl = $(isWeapon ? 'weaponSummonResult' : 'armorSummonResult');
    const pool = GEAR_POOL[isWeapon ? 'weapon' : 'armor'];
    const pity = ensurePity();
    const maxPity = PITY_MAX[gType];
    const rollOne = () => {
      pity[gType] = (pity[gType] || 0) + 1;
      const hitPity = pity[gType] >= maxPity;
      let tier;
      if (hitPity) {
        tier = 'legend';
      } else {
        const r = Math.random();
        if (r < 0.25) return { tier: 'miss', ico: '💨', label: '꽝', sub: '빈 상자' };
        tier = r < 0.75 ? 'common' : r < 0.93 ? 'uncommon' : r < 0.98 ? 'rare' : r < 0.997 ? 'epic' : 'legend';
      }
      if (tier === 'legend') pity[gType] = 0;
      const gear = pickRandom(pool[tier]);
      const prev = s.ownedGears[gear.id] || 0;
      const next = prev + 1;
      s.ownedGears[gear.id] = next;
      return { tier, gear, prev, next, hitPity, ico: gear.icon, label: gear.name, sub: prev === 0 ? 'NEW' : `Lv.${next}` };
    };
    lastGachaType = gType;
    lastGachaCount = count;
    if (count === 1) {
      const res = rollOne();
      if (res.tier === 'miss') {
        if (resultEl) resultEl.textContent = `꽝! 빈 ${labelKo} 상자였어요...`;
        showGachaEffect(gType, 'miss', '꽝!', '💨', `빈 ${labelKo} 상자`, '아쉽지만 다음 기회에!');
      } else {
        const g = res.gear;
        const pityNote = res.hitPity ? ' [천장 확정!]' : '';
        if (resultEl) resultEl.textContent = `[${g.rarityLabel}] ${g.name} ${res.prev === 0 ? '획득!' : `Lv.${res.next}!`}${pityNote}`;
        showGachaEffect(gType, res.tier, `${g.kindLabel} · ${g.rarityLabel}${pityNote}`, g.icon, g.name, `${res.prev === 0 ? '신규 수집!' : `중복 Lv.${res.next}!`} ${g.ownDesc(res.next)}`);
      }
    } else {
      const results = Array.from({ length: count }, rollOne);
      const got = results.filter(x => x.tier !== 'miss').length;
      const pityCount = results.filter(x => x.hitPity).length;
      if (resultEl) resultEl.textContent = `10회 뽑기: ${labelKo} ${got}개 획득!${pityCount ? ' (천장 확정 포함!)' : ''}`;
      const bestTier = results.reduce((best, x) => (TIER_RANK[x.tier] || 0) > (TIER_RANK[best] || 0) ? x.tier : best, 'miss');
      showGachaMultiEffect(gType, bestTier, `${labelKo} 10회 뽑기`, results, `${labelKo} ${got}개 획득!`, got ? (pityCount ? '천장 확정 전설을 포함해 보유효과가 즉시 합산되었습니다!' : '보유효과가 즉시 합산되었습니다.') : '아쉽지만 다음 기회에!');
    }
    save();
  }

  if ($('weaponSummon')) $('weaponSummon').onclick = () => summonGear(1, 'weapon');
  if ($('weaponSummon10')) $('weaponSummon10').onclick = () => summonGear(10, 'weapon');
  if ($('armorSummon')) $('armorSummon').onclick = () => summonGear(1, 'armor');
  if ($('armorSummon10')) $('armorSummon10').onclick = () => summonGear(10, 'armor');
  if ($('petSummon')) { const prev = $('petSummon').onclick; $('petSummon').onclick = () => { if (s.gem >= 10) ensureQuestState().summons += 1; if (prev) prev(); }; }
  if ($('petSummon10')) { const prev = $('petSummon10').onclick; $('petSummon10').onclick = () => { if (s.gem >= 100) ensureQuestState().summons += 10; if (prev) prev(); }; }
  if ($('skillSummon')) { const prev = $('skillSummon').onclick; $('skillSummon').onclick = () => { if (s.gem >= 10) ensureQuestState().summons += 1; if (prev) prev(); }; }
  if ($('skillSummon10')) { const prev = $('skillSummon10').onclick; $('skillSummon10').onclick = () => { if (s.gem >= 100) ensureQuestState().summons += 10; if (prev) prev(); }; }
  if ($('summon')) { const prev = $('summon').onclick; $('summon').onclick = () => { if (s.gem >= 10) ensureQuestState().summons += 1; if (prev) prev(); }; }
  if ($('summon10')) { const prev = $('summon10').onclick; $('summon10').onclick = () => { if (s.gem >= 100) ensureQuestState().summons += 10; if (prev) prev(); }; }

  if ($('gachaCloseBtn')) $('gachaCloseBtn').onclick = () => closeModal('gachaModal');
  if ($('gachaAgainBtn')) $('gachaAgainBtn').onclick = e => {
    e.stopPropagation();
    const cnt = lastGachaCount === 10 ? 10 : 1;
    if (lastGachaType === 'pet') summonPet(cnt);
    else if (lastGachaType === 'skill') summonSkill(cnt);
    else if (lastGachaType === 'weapon') summonGear(cnt, 'weapon');
    else if (lastGachaType === 'armor') summonGear(cnt, 'armor');
    else loot(cnt);
  };
  const MONSTER_CODEX = [
    { type: 0, img: 'assets/monster-slime.png', name: names[0], rarity: 'common', desc: '초원의 말랑한 기본 몬스터' },
    { type: 1, img: 'assets/monster-mushroom.png', name: names[1], rarity: 'common', desc: '노을 버섯 숲의 장난꾸러기' },
    { type: 2, img: 'assets/monster-boar.png', name: names[2], rarity: 'uncommon', desc: '단단한 뿔로 돌진하는 멧돼지' },
    { type: 3, img: 'assets/monster-chestnut.png', name: names[3], rarity: 'rare', desc: '따가운 가시 갑옷을 두른 정령' },
    { type: 4, img: 'assets/monster-penguin.png', name: names[4], rarity: 'epic', desc: '설산 유적을 지키는 얼음 기사' },
    { type: 5, img: 'assets/monster-pumpkin.png', name: names[5], rarity: 'legend', desc: '달빛 아래 떠도는 호박 유령' },
    { type: 6, img: 'assets/monster-crystal.png', name: names[6], rarity: 'epic', desc: '빛나는 수정 조각으로 빚어진 골렘' },
    { type: 7, img: 'assets/monster-firefox.png', name: names[7], rarity: 'rare', desc: '타오르는 꼬리를 흔드는 불꽃 여우' },
    { type: 8, img: 'assets/monster-moth.png', name: names[8], rarity: 'epic', desc: '은은한 인분을 흩날리는 달빛 나방' },
    { type: 9, img: 'assets/monster-angler.png', name: names[9], rarity: 'legend', desc: '심해의 빛으로 먹이를 유혹하는 등불물고기' }
  ];
  let activeCodexTab = 'monster';

  function getCodexCounts() {
    const seenM = s.seenMonsters && typeof s.seenMonsters === 'object' ? s.seenMonsters : {};
    const m = MONSTER_CODEX.filter(v => (seenM[v.type] || 0) > 0).length;
    const g = GEARS.filter(v => (s.ownedGears && s.ownedGears[v.id] > 0)).length;
    const sk = SKINS.filter(v => Array.isArray(s.ownedSkins) && s.ownedSkins.includes(v.id)).length;
    const skl = SKILLS.filter(v => (s.ownedSkills && s.ownedSkills[v.id] > 0)).length;
    const p = PETS.filter(v => (s.ownedPets && s.ownedPets[v.id] > 0)).length;
    const total = MONSTER_CODEX.length + GEARS.length + SKINS.length + SKILLS.length + PETS.length;
    return { m, g, sk, skl, p, done: m + g + sk + skl + p, total };
  }

  function updateCodexSummary() {
    const c = getCodexCounts();
    const pct = Math.round((c.done / c.total) * 100);
    if ($('codexBtnCount')) $('codexBtnCount').textContent = `${c.done} / ${c.total}`;
    if ($('codexModalSub')) $('codexModalSub').textContent = `수집률 ${c.done} / ${c.total} (${pct}%)`;
    if ($('codexCntMonster')) $('codexCntMonster').textContent = `${c.m}/${MONSTER_CODEX.length}`;
    if ($('codexCntGear')) $('codexCntGear').textContent = `${c.g}/${GEARS.length}`;
    if ($('codexCntSkin')) $('codexCntSkin').textContent = `${c.sk}/${SKINS.length}`;
    if ($('codexCntSkill')) $('codexCntSkill').textContent = `${c.skl}/${SKILLS.length}`;
    if ($('codexCntPet')) $('codexCntPet').textContent = `${c.p}/${PETS.length}`;
  }

  function renderCodex(tab = activeCodexTab) {
    activeCodexTab = tab;
    updateCodexSummary();
    document.querySelectorAll('.codex-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.codexTab === tab));
    const box = $('codexContent');
    if (!box) return;
    if (tab === 'monster') {
      const seenM = s.seenMonsters && typeof s.seenMonsters === 'object' ? s.seenMonsters : {};
      box.innerHTML = `<div class="codex-grid">${MONSTER_CODEX.map(m => {
        const cnt = seenM[m.type] || 0;
        const has = cnt > 0;
        return `<div class="codex-card r-${m.rarity}${has ? '' : ' locked'}" title="${has ? `${m.name} · ${m.desc} (처치 ${cnt}회)` : '미발견 몬스터'}"><div class="codex-thumb"><img src="${m.img}" alt="${has ? m.name : '미발견'}" /></div><b>${has ? m.name : '???'}</b><small>${has ? `처치 ${cnt}회` : '미발견'}</small></div>`;
      }).join('')}</div>`;
    } else if (tab === 'gear') {
      const renderTiles = list => list.map(g => {
        const lv = (s.ownedGears && s.ownedGears[g.id]) || 0;
        const has = lv > 0;
        const tip = `[${g.rarityLabel}] ${g.name} (${has ? `Lv.${lv}` : '미보유'}) · ${g.ownDesc(has ? lv : 1)}`;
        return `<button type="button" class="gear-tile r-${g.rarity}${has ? '' : ' locked'}" title="${tip}" data-codex-tip="${tip}"><span class="tile-ico">${g.icon}</span>${has ? `<span class="tile-lv">${lv}</span>` : ''}</button>`;
      }).join('');
      const wOwned = WEAPONS.filter(g => s.ownedGears && s.ownedGears[g.id] > 0).length;
      const aOwned = ARMORS.filter(g => s.ownedGears && s.ownedGears[g.id] > 0).length;
      box.innerHTML = `<div class="codex-subhead"><span>⚔️ 무기</span><small>${wOwned} / ${WEAPONS.length}</small></div><div class="gear-icon-grid">${renderTiles(WEAPONS)}</div><div class="codex-subhead gap"><span>🛡️ 방어구</span><small>${aOwned} / ${ARMORS.length}</small></div><div class="gear-icon-grid">${renderTiles(ARMORS)}</div>`;
      box.querySelectorAll('[data-codex-tip]').forEach(el => el.onclick = () => showToast(el.dataset.codexTip));
    } else if (tab === 'skin') {
      box.innerHTML = `<div class="codex-grid">${SKINS.map(sk => {
        const has = Array.isArray(s.ownedSkins) && s.ownedSkins.includes(sk.id);
        const lv = (s.skinLevels && s.skinLevels[sk.id]) || 0;
        return `<div class="codex-card r-${sk.rarity}${has ? '' : ' locked'}" title="[${sk.rarityLabel}] ${sk.name} · ${sk.ownDesc(has ? lv : 1)}"><div class="codex-thumb"><img src="assets/hero-${sk.id}.png" alt="${sk.name}" /></div><b>${has ? sk.name : '???'}</b><small>${has ? `Lv.${lv} · ${sk.rarityLabel}` : sk.rarityLabel}</small></div>`;
      }).join('')}</div>`;
    } else if (tab === 'skill') {
      box.innerHTML = `<div class="codex-grid">${SKILLS.map(kl => {
        const lv = (s.ownedSkills && s.ownedSkills[kl.id]) || 0;
        const has = lv > 0;
        return `<div class="codex-card r-${kl.rarity}${has ? '' : ' locked'}" title="[${kl.rarityLabel}] ${kl.name} · ${kl.ownDesc(has ? lv : 1)}"><div class="codex-thumb">${kl.icon}</div><b>${has ? kl.name : '???'}</b><small>${has ? `Lv.${lv} · ${kl.rarityLabel}` : kl.rarityLabel}</small></div>`;
      }).join('')}</div>`;
    } else if (tab === 'pet') {
      box.innerHTML = `<div class="codex-grid">${PETS.map(p => {
        const lv = (s.ownedPets && s.ownedPets[p.id]) || 0;
        const has = lv > 0;
        return `<div class="codex-card r-${p.rarity}${has ? '' : ' locked'}" title="[${p.rarityLabel}] ${p.name} · ${p.ownDesc(has ? lv : 1)}"><div class="codex-thumb"><img src="assets/pet-${p.id}.png" alt="${p.name}" /></div><b>${has ? p.name : '???'}</b><small>${has ? `Lv.${lv} · ${p.rarityLabel}` : p.rarityLabel}</small></div>`;
      }).join('')}</div>`;
    }
  }

  document.querySelectorAll('.codex-tab').forEach(btn => btn.onclick = () => renderCodex(btn.dataset.codexTab));
  if ($('openCodexModal')) $('openCodexModal').onclick = () => { renderCodex(activeCodexTab); openModal('codexModal'); };
  document.querySelectorAll('.modal-close').forEach(btn => btn.onclick = () => closeModal(btn.dataset.close));
  // ===== 뽑기 연출 클릭 스킵 =====
  if ($('gachaStage')) {
    $('gachaStage').addEventListener('click', e => {
      if (e.target && e.target.closest('button')) return;
      if (gachaRevealFn) skipGachaReveal();
    });
  }
  document.querySelectorAll('.modal-backdrop').forEach(b => b.onclick = e => {
    if (b.id === 'gachaModal' && gachaRevealFn) { skipGachaReveal(); return; }
    if (e.target === b) closeModal(b.id);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (gachaRevealFn) { skipGachaReveal(); return; }
      document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(m => closeModal(m.id));
    }
  });

  // ===== 주간 허수아비 보스 (30초 DPS 체크) =====
  const SCARECROW_DURATION = 30;
  const SCARECROW_TIERS = [
    { id: 'bronze', name: '브론즈', need: 1000, gem: 10 },
    { id: 'silver', name: '실버', need: 5000, gem: 15 },
    { id: 'gold', name: '골드', need: 20000, gem: 25 },
    { id: 'platinum', name: '플래티넘', need: 100000, gem: 40 },
    { id: 'diamond', name: '다이아', need: 500000, gem: 60 },
    { id: 'challenger', name: '챌린저', need: 2000000, gem: 100 }
  ];

  function getWeekKey(d = new Date()) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const day = (x.getDay() + 6) % 7; // 월요일 = 0
    x.setDate(x.getDate() - day);
    const y = x.getFullYear();
    const m = String(x.getMonth() + 1).padStart(2, '0');
    const dd = String(x.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  function ensureScarecrowState() {
    const wk = getWeekKey();
    if (!s.scarecrow || typeof s.scarecrow !== 'object' || s.scarecrow.weekKey !== wk) {
      s.scarecrow = { weekKey: wk, bestDmg: 0, claimed: {} };
    }
    if (!s.scarecrow.claimed || typeof s.scarecrow.claimed !== 'object') s.scarecrow.claimed = {};
    if (!Number.isFinite(s.scarecrow.bestDmg) || s.scarecrow.bestDmg < 0) s.scarecrow.bestDmg = 0;
    return s.scarecrow;
  }

  function updateScarecrowBadge() {
    const badge = $('scarecrowNotifBadge');
    if (!badge) return;
    const sc = ensureScarecrowState();
    const claimable = SCARECROW_TIERS.filter(t => sc.bestDmg >= t.need && !sc.claimed[t.id]).length;
    badge.textContent = claimable;
    badge.classList.toggle('hidden', claimable === 0);
  }

  let scRunning = false;
  let scStartAt = 0;
  let scTotalDmg = 0;
  let scTickTimer = null;

  function renderGuardianHudStats() {
    const sc = ensureScarecrowState();
    const elapsed = scStartAt > 0 ? Math.max(0.1, (Date.now() - scStartAt) / 1000) : 0.1;
    if ($('gTotalDmg')) $('gTotalDmg').textContent = scTotalDmg.toLocaleString();
    if ($('gDps')) $('gDps').textContent = (scRunning || scTotalDmg > 0) ? Math.round(scTotalDmg / elapsed).toLocaleString() : '0';
    if ($('gBestDmg')) $('gBestDmg').textContent = sc.bestDmg.toLocaleString();
    if (guardianMode) {
      if ($('stageName')) $('stageName').textContent = '🏛️ 고대 수호신의 성소 (주간 딜체크)';
      const eName = document.querySelector('.enemy-hud > span');
      if (eName) eName.textContent = '고대 수호신';
      if ($('enemyHp')) $('enemyHp').style.width = '100%';
      if ($('enemyHpText')) $('enemyHpText').textContent = 'HP ∞';
      if ($('questCardTitle')) $('questCardTitle').innerHTML = '🏆 주간 고대 수호신 보상 <small>매주 월요일 초기화</small>';
    }
  }

  function renderGuardianTierBar() {
    const sc = ensureScarecrowState();
    const bar = $('guardianTierBar');
    if (bar) {
      bar.innerHTML = SCARECROW_TIERS.map(t => {
        const claimed = Boolean(sc.claimed[t.id]);
        const reached = sc.bestDmg >= t.need;
        const cls = claimed ? 'done' : reached ? 'ready' : '';
        const label = claimed ? '수령완료' : reached ? `💎 ${t.gem} 받기` : t.need.toLocaleString();
        return `<button type="button" class="g-tier-chip ${cls}" data-g-tier="${t.id}" ${!reached || claimed ? 'disabled' : ''}><b>${t.name}</b><small>${label}</small></button>`;
      }).join('');
      bar.querySelectorAll('button[data-g-tier]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.gTier;
          const tier = SCARECROW_TIERS.find(x => x.id === id);
          if (!tier) return;
          const cur = ensureScarecrowState();
          if (cur.claimed[id] || cur.bestDmg < tier.need) return;
          cur.claimed[id] = true;
          s.gem += tier.gem;
          if (window.SFX) window.SFX.reward();
          showToast(`🏆 ${tier.name} 보상 💎 ${tier.gem} 획득!`);
          save();
          renderGuardianTierBar();
          updateScarecrowBadge();
        };
      });
    }
    updateScarecrowBadge();
  }

  function recordGuardianDmg(dmg) {
    if (!guardianMode || !scRunning) return;
    scTotalDmg += dmg;
    const sc = ensureScarecrowState();
    if (scTotalDmg > sc.bestDmg) sc.bestDmg = scTotalDmg;
    if (scTotalDmg > (Number(s.guardianBestAllTime) || 0)) s.guardianBestAllTime = scTotalDmg;
    renderGuardianHudStats();
    renderGuardianTierBar();
  }

  function stopGuardianTimer(finished = false) {
    clearInterval(scTickTimer);
    scTickTimer = null;
    if (!scRunning && !finished) return;
    scRunning = false;
    if ($('gTimer')) $('gTimer').textContent = finished ? '0.0s' : `${SCARECROW_DURATION.toFixed(1)}s`;
    if (finished) {
      showToast(`🏛️ 고대 수호신 종료! 누적 피해 ${scTotalDmg.toLocaleString()}`);
      save();
      renderGuardianTierBar();
      renderGuardianHudStats();
      const sc = ensureScarecrowState();
      if (window.GuardianRank && window.GuardianRank.isSignedIn()) {
        window.GuardianRank.submitScore(sc.weekKey, sc.bestDmg, s.equippedSkin || 'default', s.maxStage || 1);
      }
    }
  }

  async function renderRankModal() {
    const sc = ensureScarecrowState();
    const listEl = $('rankList');
    const weekEl = $('rankWeekInfo');
    const myEl = $('rankMyScore');
    const noteEl = $('rankAuthNote');
    if (weekEl) weekEl.textContent = `${sc.weekKey} 주차 · 매주 월요일 00:00 초기화`;
    if (myEl) myEl.textContent = sc.bestDmg.toLocaleString();
    const signedIn = Boolean(window.GuardianRank && window.GuardianRank.isSignedIn());
    if (noteEl) {
      noteEl.textContent = signedIn
        ? '내 이번 주 최고 기록이 랭킹에 자동 반영됩니다.'
        : 'Google 로그인 시 내 최고 기록이 랭킹에 등록됩니다.';
    }
    if (!listEl) return;
    if (!window.GuardianRank) {
      listEl.innerHTML = '<div class="rank-empty">랭킹 모듈을 불러오지 못했습니다. (localhost 또는 배포 환경에서 실행해주세요)</div>';
      return;
    }
    listEl.innerHTML = '<div class="rank-empty">랭킹 불러오는 중...</div>';
    try {
      if (signedIn && sc.bestDmg > 0) {
        await window.GuardianRank.submitScore(sc.weekKey, sc.bestDmg, s.equippedSkin || 'default', s.maxStage || 1);
      }
      const rows = await window.GuardianRank.fetchTop20(sc.weekKey);
      const myUid = window.GuardianRank.getMyUid();
      if (!rows.length) {
        listEl.innerHTML = '<div class="rank-empty">아직 이번 주 등록된 기록이 없습니다.<br/>첫 번째 랭커가 되어보세요!</div>';
        return;
      }
      listEl.innerHTML = rows.map((r, i) => {
        const rank = i + 1;
        const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;
        const cls = [
          'rank-row',
          rank <= 3 ? `top${rank}` : '',
          myUid && r.uid === myUid ? 'me' : ''
        ].filter(Boolean).join(' ');
        const safeName = String(r.name || '익명 용사').replace(/[<>&"']/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[ch]));
        const avatar = r.photoURL || `assets/hero-${r.skinId || 'default'}.png`;
        const dmgText = Math.floor(Number(r.bestDmg) || 0).toLocaleString();
        const stText = Math.max(1, Math.floor(Number(r.stage) || 1));
        return `<div class="${cls}">
          <span class="rank-medal">${medal}</span>
          <img class="rank-avatar" src="${avatar}" alt="" onerror="this.src='assets/hero-default.png'" />
          <div class="rank-info"><b>${safeName}${myUid && r.uid === myUid ? ' (나)' : ''}</b><small>최고 ${stText}R</small></div>
          <span class="rank-score">${dmgText}</span>
        </div>`;
      }).join('');
    } catch (err) {
      listEl.innerHTML = '<div class="rank-empty">랭킹을 불러오지 못했습니다.<br/>Firestore 보안 규칙(firestore.rules) 게시 상태를 확인해주세요.</div>';
    }
  }

  if ($('openRankModal')) $('openRankModal').onclick = () => { openModal('rankModal'); renderRankModal(); };
  if ($('rankRefreshBtn')) $('rankRefreshBtn').onclick = () => renderRankModal();

  function startGuardianTimer() {
    stopGuardianTimer(false);
    scRunning = true;
    scTotalDmg = 0;
    scStartAt = Date.now();
    if ($('gTimer')) $('gTimer').textContent = `${SCARECROW_DURATION.toFixed(1)}s`;
    renderGuardianHudStats();
    renderGuardianTierBar();
    scTickTimer = setInterval(() => {
      if (!guardianMode) { stopGuardianTimer(false); return; }
      const elapsed = (Date.now() - scStartAt) / 1000;
      const left = Math.max(0, SCARECROW_DURATION - elapsed);
      if ($('gTimer')) $('gTimer').textContent = `${left.toFixed(1)}s`;
      renderGuardianHudStats();
      if (left <= 0) stopGuardianTimer(true);
    }, 100);
  }

  function enterGuardianMode() {
    if (guardianMode) return;
    clearTimeout(spawnTimer);
    spawnTimer = null;
    savedStageEnemies = Array.isArray(s.enemies)
      ? s.enemies.filter(e => e && !e.isGuardian).map(e => ({ ...e }))
      : null;
    savedStageDead = Boolean(s.dead);
    savedFocusedUid = focusedUid;
    guardianMode = true;
    s.dead = false;
    focusedUid = null;
    document.body.classList.add('guardian-mode');
    if ($('guardianControls')) $('guardianControls').classList.remove('hidden');
    if ($('guardianTierBar')) $('guardianTierBar').classList.remove('hidden');
    if ($('openScarecrowModal')) $('openScarecrowModal').innerHTML = '← 사냥터 복귀';

    s.enemies = [{
      uid: 999999,
      type: 6,
      name: '고대 수호신',
      isBoss: true,
      isGuardian: true,
      hp: 1e15,
      maxHp: 1e15,
      dead: false,
      slot: 0,
      atk: 0,
      atkTimer: 9999,
      atkInterval: 9999
    }];
    startGuardianTimer();
    syncBattleCanvas(true);
    showToast('🏛️ 고대 수호신의 성소에 입장했습니다! (30초 딜체크)');
  }

  function exitGuardianMode() {
    if (!guardianMode) return;
    clearTimeout(spawnTimer);
    spawnTimer = null;
    stopGuardianTimer(false);
    guardianMode = false;
    document.body.classList.remove('guardian-mode');
    if ($('guardianControls')) $('guardianControls').classList.add('hidden');
    if ($('guardianTierBar')) $('guardianTierBar').classList.add('hidden');
    if ($('openScarecrowModal')) $('openScarecrowModal').innerHTML = '🏛️ 고대 수호신 <span class="quest-badge hidden" id="scarecrowNotifBadge">0</span>';
    if ($('questCardTitle')) $('questCardTitle').innerHTML = '👑 라운드 진행 <small id="killsText"></small>';

    const restored = Array.isArray(savedStageEnemies)
      ? savedStageEnemies.filter(e => e && !e.isGuardian)
      : [];
    const hasAlive = restored.some(e => !e.dead && Number(e.hp) > 0);
    savedStageEnemies = null;

    if (hasAlive && !savedStageDead) {
      s.enemies = restored;
      s.dead = false;
      focusedUid = savedFocusedUid;
      emitThemeChange();
      updateScarecrowBadge();
      syncBattleCanvas(true);
      render();
    } else {
      // 이전 웨이브가 이미 끝난 상태거나 비어 있었으면 즉시 새 웨이브 소환
      spawn(false, s.bossActive);
      updateScarecrowBadge();
    }
    showToast('사냥터로 돌아왔습니다.');
  }

  if ($('openScarecrowModal')) {
    $('openScarecrowModal').onclick = () => { if (guardianMode) exitGuardianMode(); else enterGuardianMode(); };
  }
  if ($('guardianExitBtn')) $('guardianExitBtn').onclick = () => exitGuardianMode();
  if ($('guardianRetryBtn')) $('guardianRetryBtn').onclick = () => { if (guardianMode) startGuardianTimer(); };
  if ($('battleCanvas')) {
    $('battleCanvas').addEventListener('click', () => {
      if (!guardianMode || !scRunning) return;
      const target = s.enemies[0];
      if (!target || !target.isGuardian) return;
      const st = effStats();
      const crit = Math.random() * 100 < st.crit;
      const dmg = Math.max(1, Math.round(st.atk * 0.55 * (0.9 + Math.random() * 0.2) * (crit ? 1.75 : 1)));
      recordGuardianDmg(dmg);
      dispatchEvent(new CustomEvent('battleHit', { detail: { uid: target.uid, damage: dmg, crit, dead: false } }));
    });
  }

  // ===== 오프라인 방치 보상 (최대 8시간) =====
  function calcEstimatedDps() {
    ensurePartyState();
    const st = effStats();
    const critFactor = 1 + (st.crit / 100) * 0.85;
    const heroDps = st.atk * critFactor * (1000 / 650);
    let allyDps = 0;
    for (const id of s.deployedAllies) {
      const a = ALLY_MAP[id];
      if (!a) continue;
      const lv = s.ownedAllies[id] || 1;
      const posMult = s.formation[id] === 'front' ? 1.10 : 1.0;
      allyDps += st.atk * (a.atkRatio + (lv - 1) * a.atkStep) * posMult * critFactor * (1 / a.interval);
    }
    return Math.max(1, Math.round(heroDps + allyDps));
  }

  function formatOfflineDuration(ms) {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    if (h > 0) return `${h}시간 ${m}분`;
    return `${Math.max(1, m)}분`;
  }

  let pendingOfflineGold = 0;
  function checkOfflineReward(lastSeen) {
    if (!lastSeen || lastSeen <= 0) return;
    const now = Date.now();
    const rawMs = now - lastSeen;
    if (rawMs < 60 * 1000) return; // 최소 1분 이상 자리 비움
    const cappedMs = Math.min(MAX_OFFLINE_MS, rawMs);
    const seconds = cappedMs / 1000;
    const dps = calcEstimatedDps();
    const unitHp = Math.max(1, stageUnitHp(s.stage));
    const kills = Math.max(1, Math.floor((dps * seconds) / unitHp));
    const st = effStats();
    const baseWaveGold = Math.round((34 + s.stage * 9) * st.goldMult);
    const perMonsterGold = Math.max(1, baseWaveGold / (s.stage <= 1 ? 2 : 3));
    const gold = Math.max(1, Math.round(kills * perMonsterGold * 0.4)); // 오프라인 효율 40%
    pendingOfflineGold = gold;

    const durText = formatOfflineDuration(cappedMs);
    if ($('offlineTimeSub')) $('offlineTimeSub').textContent = rawMs >= MAX_OFFLINE_MS ? '최대 8시간치 보상이 누적되었습니다!' : `${durText} 동안 열심히 사냥했어요!`;
    if ($('offlineDuration')) $('offlineDuration').textContent = durText;
    if ($('offlineKills')) $('offlineKills').textContent = `${kills.toLocaleString()}마리`;
    if ($('offlineDps')) $('offlineDps').textContent = `${dps.toLocaleString()}/초`;
    if ($('offlineGold')) $('offlineGold').textContent = `💰 ${gold.toLocaleString()}`;
    openModal('offlineModal');
  }

  if ($('offlineClaimBtn')) {
    $('offlineClaimBtn').onclick = () => {
      if (pendingOfflineGold > 0) {
        s.gold += pendingOfflineGold;
        if (window.SFX) window.SFX.reward();
        showToast(`오프라인 보상 💰 ${pendingOfflineGold.toLocaleString()} 획득!`);
        pendingOfflineGold = 0;
        save();
      }
      closeModal('offlineModal');
    };
  }

  const touchLastSeen = () => { s.lastSeenAt = Date.now(); try { localStorage.setItem('rpg-make-save', JSON.stringify(s)); } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (document.hidden) touchLastSeen(); });
  addEventListener('beforeunload', touchLastSeen);

  checkOfflineReward(prevLastSeenAt);
  updateScarecrowBadge();
  save();
})();
