(() => {
  const c = document.getElementById('battleCanvas');
  const x = c.getContext('2d');
  const pop = document.getElementById('attackPop');

  function loadImg(src) {
    const img = new Image();
    img.src = src;
    return img;
  }

  const bgImgs = {
    meadow: loadImg('assets/bg-meadow.jpg'),
    forest: loadImg('assets/bg-forest.jpg'),
    snow: loadImg('assets/bg-snow.jpg'),
    citadel: loadImg('assets/bg-citadel.jpg'),
    guardian: loadImg('assets/bg-guardian.jpg')
  };

  const SKIN_IDS = ['default', 'sprout', 'strawberry', 'ocean', 'clover', 'starlight', 'fox', 'knight', 'witch', 'sun', 'cat', 'angel'];
  function loadOptionalImg(src) {
    const img = new Image();
    img.dataset.ok = '0';
    img.onload = () => { img.dataset.ok = '1'; };
    img.onerror = () => { img.dataset.ok = '0'; };
    img.src = src;
    return img;
  }
  const heroImgs = Object.fromEntries(SKIN_IDS.map(id => [id, loadImg(`assets/hero-${id}.png`)]));
  const heroAttackImgs = Object.fromEntries(SKIN_IDS.map(id => [id, loadOptionalImg(`assets/hero-${id}-attack.png`)]));
  const heroHitImgs = Object.fromEntries(SKIN_IDS.map(id => [id, loadOptionalImg(`assets/hero-${id}-hit.png`)]));
  function getHeroSprite(skinId, pose) {
    const base = heroImgs[skinId] || heroImgs.default;
    if (pose === 'attack') {
      const a = heroAttackImgs[skinId];
      if (a && a.dataset.ok === '1' && a.naturalWidth > 0) return a;
    } else if (pose === 'hit') {
      const h = heroHitImgs[skinId];
      if (h && h.dataset.ok === '1' && h.naturalWidth > 0) return h;
    }
    return base;
  }

  const petImgs = {
    leafy: loadImg('assets/pet-leafy.png'),
    puchi: loadImg('assets/pet-puchi.png'),
    drop: loadImg('assets/pet-drop.png'),
    chick: loadImg('assets/pet-chick.png'),
    amber: loadImg('assets/pet-amber.png'),
    owl: loadImg('assets/pet-owl.png'),
    bunny: loadImg('assets/pet-bunny.png'),
    unicorn: loadImg('assets/pet-unicorn.png'),
    dragon: loadImg('assets/pet-dragon.png'),
    phoenix: loadImg('assets/pet-phoenix.png')
  };

  const monsterImgs = [
    loadImg('assets/monster-slime.png'),
    loadImg('assets/monster-mushroom.png'),
    loadImg('assets/monster-boar.png'),
    loadImg('assets/monster-chestnut.png'),
    loadImg('assets/monster-penguin.png'),
    loadImg('assets/monster-pumpkin.png'),
    loadImg('assets/monster-crystal.png'),
    loadImg('assets/monster-firefox.png'),
    loadImg('assets/monster-moth.png'),
    loadImg('assets/monster-angler.png')
  ];
  const guardianImg = loadImg('assets/boss-guardian.png');

  // 2.5D 사선 진형(대각선) 슬롯 좌표: wx(-1=좌 ~ +1=우), wz(0=원경 ~ 1=근경)
  const ALLY_SLOTS = [
    { wx: -0.24, wz: 0.54 }, // 0: 메인 용사 (선두)
    { wx: -0.50, wz: 0.28 }, // 1: 동행 펫 (대각 후방)
    { wx: -0.62, wz: 0.72 }, // 2: 확장 아군 슬롯 A
    { wx: -0.82, wz: 0.40 }  // 3: 확장 아군 슬롯 B
  ];

  const ENEMY_SLOTS = [
    { wx: 0.22, wz: 0.66 },  // 0: 전열 (근경)
    { wx: 0.46, wz: 0.40 },  // 1: 중열
    { wx: 0.70, wz: 0.16 },  // 2: 후열 (원경)
    { wx: 0.60, wz: 0.72 },  // 3: 확장 슬롯
    { wx: 0.84, wz: 0.42 }   // 4: 확장 슬롯
  ];

  const BOSS_SLOT = { wx: 0.30, wz: 0.56 };

  let themeId = window.RPG_THEME_ID || 'meadow';
  let skin = window.RPG_EQUIPPED_SKIN || { id: 'default' };
  let pet = window.RPG_EQUIPPED_PET || null;

  const ALLY_IDS = ['luna', 'aria', 'kain'];
  const allyImgs = Object.fromEntries(ALLY_IDS.map(id => [id, loadImg(`assets/ally-${id}.png`)]));
  const allyAttackImgs = Object.fromEntries(ALLY_IDS.map(id => [id, loadOptionalImg(`assets/ally-${id}-attack.png`)]));
  const allyHitImgs = Object.fromEntries(ALLY_IDS.map(id => [id, loadOptionalImg(`assets/ally-${id}-hit.png`)]));
  const allySkillImgs = Object.fromEntries(ALLY_IDS.map(id => [id, loadOptionalImg(`assets/ally-${id}-skill.png`)]));
  function getAllySprite(id, pose) {
    const base = allyImgs[id];
    if (pose === 'skill') {
      const sk = allySkillImgs[id];
      if (sk && sk.dataset.ok === '1' && sk.naturalWidth > 0) return sk;
      const a = allyAttackImgs[id];
      if (a && a.dataset.ok === '1' && a.naturalWidth > 0) return a;
    } else if (pose === 'attack') {
      const a = allyAttackImgs[id];
      if (a && a.dataset.ok === '1' && a.naturalWidth > 0) return a;
    } else if (pose === 'hit') {
      const h = allyHitImgs[id];
      if (h && h.dataset.ok === '1' && h.naturalWidth > 0) return h;
    }
    return base;
  }

  let partyState = window.RPG_PARTY || {
    heroPos: 'back',
    heroRow: 1,
    allies: [{ id: 'luna', pos: 'front', row: 1 }]
  };
  const allyAnimMap = new Map();
  function ensureAllyAnim(id) {
    let st = allyAnimMap.get(id);
    if (!st) {
      st = { wx: -0.22, wz: 0.50, lunge: 0, lungeDur: 0.28, cast: 0, castDur: 0.62, castColor: '#59f2c8', hurt: 0, hurtDur: 0.24, recoil: 0 };
      allyAnimMap.set(id, st);
    }
    return st;
  }
  const TILE_ROW_WZ = [0.22, 0.50, 0.78];
  const TILE_ROW_WX_SLANT = [-0.14, 0.00, 0.14]; // \\ 사선 배치로 겹침 최소화
  function getTileSlot(pos, row) {
    const isFront = pos === 'front';
    const r = Math.max(0, Math.min(2, Number.isInteger(row) ? row : 1));
    return {
      wx: (isFront ? -0.22 : -0.60) + TILE_ROW_WX_SLANT[r],
      wz: TILE_ROW_WZ[r]
    };
  }
  function getHeroTargetSlot() {
    const hPos = partyState.heroPos === 'front' ? 'front' : 'back';
    return getTileSlot(hPos, partyState.heroRow ?? 1);
  }
  function getAllyTargetSlot(ally) {
    const aPos = ally.pos === 'front' ? 'front' : 'back';
    return getTileSlot(aPos, ally.row ?? 1);
  }

  const heroState = {
    wx: -0.58,
    wz: 0.54,
    lunge: 0,
    lungeDur: 0.28,
    cast: 0,
    castDur: 0.62,
    castColor: '#b7a6ff',
    hurt: 0,
    hurtDur: 0.24,
    recoil: 0
  };
  let enemies = [];
  let targetUid = null;

  let slashes = [];
  let shake = 0;
  let flashAlpha = 0;
  let flashColor = '#fff';
  let last = performance.now();
  let effects = [];
  let particles = [];
  let floaters = [];
  let afterimages = [];

  function size() {
    const r = c.getBoundingClientRect();
    const d = devicePixelRatio || 1;
    c.width = r.width * d;
    c.height = r.height * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', size);
  size();

  function project(wx, wz, wy = 0, W = c.clientWidth, H = c.clientHeight) {
    const clampedZ = Math.max(0, Math.min(1.15, wz));
    const horizonY = H * 0.68;
    const floorSpan = H * 0.25;
    const sy = horizonY + clampedZ * floorSpan;
    const persp = 0.72 + clampedZ * 0.40;
    const sx = W * 0.5 + wx * W * 0.46 * persp;
    const scale = (0.72 + clampedZ * 0.36) * Math.min(1.06, Math.max(0.72, W / 960));
    return { sx, sy: sy - wy * scale, groundY: sy, scale };
  }

  function addParticle(opts) {
    if (particles.length > 260) particles.shift();
    particles.push({
      kind: 'dot', // dot | spark | star | ring | smoke | shard | plus
      x: 0, y: 0,
      vx: 0, vy: 0,
      gravity: 110,
      drag: 0.985,
      life: 0.5,
      maxLife: 0.5,
      r: 4,
      rEnd: null,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 8,
      color: '#fff',
      glow: false,
      ...opts
    });
  }

  function spawnBurst(sx, sy, color, count = 12, scale = 1, kind = 'spark', speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.45 + Math.random() * 0.75) * scale;
      const life = kind === 'flare' ? (0.22 + Math.random() * 0.16) : (0.30 + Math.random() * 0.24);
      addParticle({
        kind,
        x: sx,
        y: sy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 24 * scale,
        gravity: kind === 'star' ? 20 : kind === 'smoke' ? -30 : kind === 'flare' ? 0 : 140,
        life,
        maxLife: life,
        r: (kind === 'star' ? 6 : 3.5 + Math.random() * 3.5) * scale,
        color,
        glow: kind !== 'smoke'
      });
    }
  }

  function spawnImpactRing(sx, sy, color, maxR = 64, lineWidth = 5) {
    addParticle({
      kind: 'ring',
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      gravity: 0,
      life: 0.32,
      maxLife: 0.32,
      r: 8,
      rEnd: maxR,
      lineWidth,
      color,
      glow: true
    });
  }

  function syncWave(list, activeTargetUid) {
    const prevMap = new Map(enemies.map(e => [e.uid, e]));
    targetUid = activeTargetUid ?? null;
    enemies = (list || []).map((u, idx) => {
      const slot = u.isBoss ? BOSS_SLOT : ENEMY_SLOTS[Math.min(ENEMY_SLOTS.length - 1, u.slot ?? idx)];
      const prev = prevMap.get(u.uid);
      if (prev) {
        return {
          ...prev,
          hp: u.hp,
          maxHp: u.maxHp,
          dead: u.dead,
          isBoss: Boolean(u.isBoss),
          isGuardian: Boolean(u.isGuardian),
          type: u.isGuardian ? -1 : u.type % monsterImgs.length,
          name: u.name,
          targetWx: slot.wx,
          targetWz: slot.wz
        };
      }
      return {
        uid: u.uid,
        type: u.isGuardian ? -1 : u.type % monsterImgs.length,
        name: u.name,
        isBoss: Boolean(u.isBoss),
        isGuardian: Boolean(u.isGuardian),
        hp: u.hp,
        maxHp: u.maxHp,
        dead: Boolean(u.dead),
        slot: u.slot ?? idx,
        wx: slot.wx + 0.55,
        wz: slot.wz,
        targetWx: slot.wx,
        targetWz: slot.wz,
        hurt: 0,
        hurtDur: 0.24,
        knock: 0,
        lunge: 0,
        lungeDur: 0.32,
        deathTimer: u.dead ? 0 : 0.45,
        deathPopped: false
      };
    });
  }

  function spawnFloater(wx, wz, wy, text, color = '#fff8b5', sizePx = 22) {
    floaters.push({ wx, wz, wy, text, color, sizePx, life: 0.78, maxLife: 0.78 });
  }

  function spawnSkillBanner(wx, wz, wy, text, color = '#ffe680') {
    floaters.push({ wx, wz, wy, text, color, sizePx: 14, life: 1.25, maxLife: 1.25, pill: true });
  }

  function spawnPop(text, color = '#fff8b5') {
    if (!pop) return;
    pop.textContent = text;
    pop.style.color = color;
    pop.style.opacity = 1;
    setTimeout(() => (pop.style.opacity = 0), 500);
  }

  // 캔버스 클릭으로 개별 적 단일 타겟팅 지정
  c.addEventListener('click', e => {
    const rect = c.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const W = c.clientWidth, H = c.clientHeight;
    let best = null;
    let bestDist = Infinity;
    for (const en of enemies) {
      if (en.dead) continue;
      const p = project(en.wx, en.wz, 62, W, H);
      const radius = (en.isBoss ? 86 : 64) * p.scale;
      const d = Math.hypot(mx - p.sx, my - p.sy);
      if (d <= radius && d < bestDist) {
        best = en;
        bestDist = d;
      }
    }
    if (best) {
      targetUid = best.uid;
      dispatchEvent(new CustomEvent('selectTarget', { detail: { uid: best.uid } }));
    }
  });

  addEventListener('skinChange', ({ detail }) => { if (detail) skin = detail; });
  addEventListener('petChange', ({ detail }) => { pet = detail || null; });
  addEventListener('partyChange', ({ detail }) => { if (detail) partyState = detail; });
  addEventListener('themeChange', ({ detail }) => { if (detail && bgImgs[detail]) themeId = detail; });

  addEventListener('allyAttack', ({ detail }) => {
    if (!detail || !detail.allyId) return;
    const st = ensureAllyAnim(detail.allyId);
    st.lunge = st.lungeDur;
    const hitEnemy = enemies.find(e => e.uid === detail.uid) || enemies.find(e => !e.dead) || enemies[0];
    if (hitEnemy) {
      hitEnemy.hurt = hitEnemy.hurtDur;
      hitEnemy.knock = detail.crit ? 0.08 : 0.045;
      const ep = project(hitEnemy.wx, hitEnemy.wz, hitEnemy.isBoss ? 86 : 62);
      if (detail.dead) {
        hitEnemy.dead = true;
        hitEnemy.deathTimer = 0.45;
      }
      slashes.push({
        wx: hitEnemy.wx,
        wz: hitEnemy.wz,
        wy: hitEnemy.isBoss ? 82 : 60,
        t: 0.25,
        dur: 0.25,
        crit: Boolean(detail.crit),
        angle: 0.25 + (Math.random() - 0.5) * 0.4
      });
      spawnBurst(ep.sx, ep.sy, detail.crit ? '#9ef5d8' : '#d5fff0', detail.crit ? 10 : 6, ep.scale, 'spark', 150);
      spawnFloater(
        hitEnemy.wx + (Math.random() - 0.5) * 0.08,
        hitEnemy.wz,
        hitEnemy.isBoss ? 132 : 98,
        (detail.crit ? 'CRIT! ' : '') + detail.damage,
        detail.crit ? '#6bf7c8' : '#c6ffea',
        detail.crit ? 22 : 18
      );
    }
  });

  addEventListener('allySkill', ({ detail }) => {
    if (!detail || !detail.allyId) return;
    const aid = detail.allyId;
    const st = ensureAllyAnim(aid);
    const ap = project(st.wx, st.wz, 62);
    const themeColor = aid === 'aria' ? '#4ade80' : aid === 'kain' ? '#c084fc' : '#59f2c8';
    const accentColor = aid === 'aria' ? '#bbf7d0' : aid === 'kain' ? '#fb7185' : '#ffe47a';
    const hitIcon = aid === 'aria' ? '🏹' : aid === 'kain' ? '🗡️' : '🛡️';
    st.cast = st.castDur;
    st.castColor = themeColor;
    st.lunge = 0;

    spawnImpactRing(ap.sx, ap.sy, themeColor, 86 * ap.scale, 5.5);
    if (aid === 'aria') {
      spawnBurst(ap.sx, ap.sy, '#86efac', 10, ap.scale, 'leaf', 145);
      spawnBurst(ap.sx, ap.sy, '#d9f99d', 8, ap.scale, 'spark', 175);
    } else if (aid === 'kain') {
      spawnBurst(ap.sx, ap.sy, '#a855f7', 10, ap.scale, 'smoke', 110);
      spawnBurst(ap.sx, ap.sy, '#fb7185', 10, ap.scale, 'flare', 180);
    } else {
      spawnBurst(ap.sx, ap.sy, '#ffe47a', 12, ap.scale, 'star', 160);
      spawnBurst(ap.sx, ap.sy, '#6ee7b7', 6, ap.scale, 'plus', 115);
    }

    if (detail.skillName) {
      spawnSkillBanner(st.wx, st.wz, 180, detail.skillName, themeColor);
    }
    if (detail.heal > 0) {
      spawnFloater(st.wx, st.wz, 128, `+${detail.heal} HP`, '#7dffb2', 20);
      for (let i = 0; i < 6; i++) {
        addParticle({
          kind: 'plus',
          x: ap.sx + (Math.random() - 0.5) * 44 * ap.scale,
          y: ap.groundY - 12 * ap.scale,
          vx: (Math.random() - 0.5) * 24,
          vy: -(68 + Math.random() * 55) * ap.scale,
          gravity: -15,
          drag: 0.97,
          life: 0.58 + Math.random() * 0.25,
          maxLife: 0.83,
          r: 6.5 * ap.scale,
          color: '#7dffb2',
          glow: true
        });
      }
    }
    const hitEnemy = enemies.find(e => e.uid === detail.uid) || enemies.find(e => !e.dead) || enemies[0];
    if (hitEnemy) {
      hitEnemy.hurt = hitEnemy.hurtDur;
      hitEnemy.knock = aid === 'luna' ? 0.115 : 0.085;
      const ep = project(hitEnemy.wx, hitEnemy.wz, hitEnemy.isBoss ? 86 : 62);
      if (detail.dead) {
        hitEnemy.dead = true;
        hitEnemy.deathTimer = 0.45;
      }
      effects.push({
        id: `ally_${aid}`,
        color: themeColor,
        accent: accentColor,
        t: 0,
        dur: aid === 'aria' ? 0.62 : 0.54,
        hx: st.wx,
        hz: st.wz,
        impacts: new Set(),
        targets: [{ wx: hitEnemy.wx, wz: hitEnemy.wz, isBoss: hitEnemy.isBoss }]
      });
      spawnImpactRing(ep.sx, ep.sy, themeColor, 92 * ep.scale, 6.5);
      spawnBurst(ep.sx, ep.sy, accentColor, 14, ep.scale, aid === 'kain' ? 'flare' : aid === 'aria' ? 'spark' : 'star', 195);
      shake = Math.max(shake, aid === 'luna' ? 0.19 : 0.16);
      if (aid === 'kain') {
        flashAlpha = Math.max(flashAlpha, 0.12);
        flashColor = '#e9d5ff';
      }
      spawnFloater(
        hitEnemy.wx,
        hitEnemy.wz,
        hitEnemy.isBoss ? 156 : 120,
        `${hitIcon} ${detail.damage}`,
        accentColor,
        25
      );
    }
  });

  addEventListener('waveSync', ({ detail }) => {
    if (!detail) return;
    if (detail.theme && bgImgs[detail.theme]) themeId = detail.theme;
    syncWave(detail.enemies, detail.targetUid);
  });

  addEventListener('monsterSpawn', ({ detail }) => {
    if (detail && detail.theme && bgImgs[detail.theme]) themeId = detail.theme;
    if (detail && Array.isArray(detail.enemies)) syncWave(detail.enemies, detail.targetUid);
  });

  addEventListener('battleHit', ({ detail }) => {
    heroState.lunge = heroState.lungeDur;
    const hp = project(heroState.wx, heroState.wz, 64);
    afterimages.push({ sx: hp.sx, sy: hp.groundY, scale: hp.scale, skinId: skin.id, life: 0.22, maxLife: 0.22 });

    const hitEnemy = enemies.find(e => e.uid === detail.uid) || enemies.find(e => !e.dead) || enemies[0];
    if (hitEnemy) {
      hitEnemy.hurt = hitEnemy.hurtDur;
      hitEnemy.knock = detail.crit ? 0.095 : 0.055;
      const ep = project(hitEnemy.wx, hitEnemy.wz, hitEnemy.isBoss ? 86 : 62);
      if (detail.dead) {
        hitEnemy.dead = true;
        hitEnemy.deathTimer = 0.45;
      }
      slashes.push({
        wx: hitEnemy.wx,
        wz: hitEnemy.wz,
        wy: hitEnemy.isBoss ? 84 : 62,
        t: 0.28,
        dur: 0.28,
        crit: Boolean(detail.crit),
        angle: -0.65 + (Math.random() - 0.5) * 0.5
      });
      if (detail.crit) {
        shake = Math.max(shake, 0.16);
        flashAlpha = 0.14;
        flashColor = '#fff0a8';
        spawnImpactRing(ep.sx, ep.sy, '#ffe066', 76 * ep.scale, 6);
        spawnBurst(ep.sx, ep.sy, '#ffe26a', 12, ep.scale, 'star', 190);
      } else {
        spawnBurst(ep.sx, ep.sy, '#fff5b8', 7, ep.scale, 'spark', 145);
      }
      spawnFloater(
        hitEnemy.wx + (Math.random() - 0.5) * 0.06,
        hitEnemy.wz,
        hitEnemy.isBoss ? 148 : 112,
        (detail.crit ? 'CRIT! ' : '') + detail.damage,
        detail.crit ? '#ffe169' : '#fff8b5',
        detail.crit ? 26 : 21
      );
    } else {
      spawnPop((detail.crit ? 'CRIT! ' : '') + detail.damage, detail.crit ? '#ffe169' : '#fff8b5');
    }
  });

  // 적 개별 공격 연출 + 아군 머리 위 개별 데미지 플로터
  addEventListener('enemyAttack', ({ detail }) => {
    const en = enemies.find(e => e.uid === detail.uid);
    if (en) en.lunge = en.lungeDur;
    const isAllyHit = detail.target === 'ally' && detail.allyId;
    const targetState = isAllyHit ? ensureAllyAnim(detail.allyId) : heroState;
    targetState.hurt = targetState.hurtDur;
    targetState.recoil = detail.isBoss ? 0.075 : 0.045;
    if (detail.isBoss) shake = Math.max(shake, 0.18);

    const tp = project(targetState.wx, targetState.wz, 68);
    slashes.push({
      wx: targetState.wx,
      wz: targetState.wz,
      wy: 66,
      t: 0.22,
      dur: 0.22,
      crit: false,
      enemyHit: true,
      angle: 0.55 + (Math.random() - 0.5) * 0.35
    });
    spawnBurst(tp.sx, tp.sy, isAllyHit ? '#8be8dc' : (detail.isBoss ? '#ff7c98' : '#ffb8c6'), detail.isBoss ? 9 : 5, tp.scale, 'spark', 120);

    const offsetX = (Math.random() - 0.5) * 0.12;
    spawnFloater(
      targetState.wx + offsetX,
      targetState.wz,
      128 + Math.random() * 24,
      isAllyHit ? `🛡️ -${detail.damage}` : `-${detail.damage}`,
      isAllyHit ? '#8be8dc' : (detail.isBoss ? '#ff7c98' : '#ffb8c6'),
      detail.isBoss ? 25 : 19
    );
  });

  // 보스 고유 스킬 연출 (충격파 링 + 테마 파티클 + 화면 흔들림 + 개별 데미지 플로터)
  addEventListener('bossSkill', ({ detail }) => {
    const en = enemies.find(e => e.uid === detail.uid);
    const col = detail.color || '#ff7c98';
    const bType = ((detail.type ?? (en ? en.type : 0)) % 10 + 10) % 10;
    const Wc = c.clientWidth || 720, Hc = c.clientHeight || 400;
    shake = Math.max(shake, detail.targetMode === 'all' ? 0.36 : 0.28);
    flashAlpha = Math.max(flashAlpha, 0.13);
    flashColor = col;

    const bossParticleKind = [
      'bubble', 'dot', 'spark', 'shard', 'shard',
      'smoke', 'shard', 'flare', 'star', 'flare'
    ][bType] || 'star';

    if (en) {
      en.lunge = en.lungeDur;
      const ep = project(en.wx, en.wz, 0, Wc, Hc);
      addParticle({
        kind: 'ring',
        x: ep.sx,
        y: ep.groundY,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 1,
        life: 0.52,
        maxLife: 0.52,
        r: 22 * ep.scale,
        rEnd: 132 * ep.scale,
        lineWidth: 5.5,
        color: col,
        glow: true
      });
      spawnBurst(ep.sx, ep.sy - 54 * ep.scale, col, 16, ep.scale, bossParticleKind, 175);
      if (detail.name) {
        spawnSkillBanner(en.wx, en.wz, en.isBoss ? 198 : 150, `${detail.icon || '💥'} ${detail.name}`, col);
      }
    }

    const hitList = Array.isArray(detail.hits) ? detail.hits : [];
    const targetCoords = [];
    for (const h of hitList) {
      const isAllyHit = h.target === 'ally' && h.allyId;
      const targetState = isAllyHit ? ensureAllyAnim(h.allyId) : heroState;
      targetState.hurt = targetState.hurtDur;
      targetState.recoil = 0.085;
      targetCoords.push({ wx: targetState.wx, wz: targetState.wz });

      const tp = project(targetState.wx, targetState.wz, 68, Wc, Hc);
      addParticle({
        kind: 'ring',
        x: tp.sx,
        y: tp.groundY,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 1,
        life: 0.42,
        maxLife: 0.42,
        r: 18 * tp.scale,
        rEnd: 88 * tp.scale,
        lineWidth: 4,
        color: col,
        glow: true
      });
      spawnBurst(tp.sx, tp.sy, col, 14, tp.scale, bossParticleKind, 165);
      slashes.push({
        wx: targetState.wx,
        wz: targetState.wz,
        wy: 68,
        t: 0.28,
        dur: 0.28,
        crit: true,
        enemyHit: true,
        angle: 0.45 + (Math.random() - 0.5) * 0.6
      });

      const offsetX = (Math.random() - 0.5) * 0.14;
      spawnFloater(
        targetState.wx + offsetX,
        targetState.wz,
        142 + Math.random() * 22,
        `${detail.icon || '💥'} -${h.damage}`,
        col,
        28
      );
    }

    if (en && targetCoords.length > 0) {
      effects.push({
        id: `boss_${bType}`,
        color: col,
        t: 0,
        dur: 0.68,
        hx: en.wx,
        hz: en.wz,
        impacts: new Set(),
        targets: targetCoords
      });
    }
  });

  addEventListener('skillCast', ({ detail }) => {
    const { id, name, icon, color, heal, hits } = detail;
    const hitList = Array.isArray(hits) ? hits : [];
    const leadTarget = (hitList.length && enemies.find(e => e.uid === hitList[0].uid)) || enemies.find(e => !e.dead) || { wx: 0.30, wz: 0.52 };
    heroState.cast = heroState.castDur;
    heroState.castColor = color || '#b7a6ff';
    if (name) {
      spawnSkillBanner(heroState.wx, heroState.wz, 188, `${icon ? icon + ' ' : ''}${name}`, heroState.castColor);
    }
    {
      const Wc = c.clientWidth || 720, Hc = c.clientHeight || 400;
      const hp = project(heroState.wx, heroState.wz, 0, Wc, Hc);
      const col = heroState.castColor;
      addParticle({
        kind: 'ring',
        x: hp.sx,
        y: hp.groundY,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 1,
        life: 0.45,
        maxLife: 0.45,
        r: 22 * hp.scale,
        rEnd: 98 * hp.scale,
        lineWidth: 4.5,
        color: col,
        glow: true
      });
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
        const dist = (26 + Math.random() * 34) * hp.scale;
        addParticle({
          kind: i % 3 === 0 ? 'star' : 'spark',
          x: hp.sx + Math.cos(ang) * dist,
          y: hp.groundY - 8 * hp.scale + Math.sin(ang) * dist * 0.35,
          vx: Math.cos(ang) * 18 * hp.scale,
          vy: -(95 + Math.random() * 110) * hp.scale,
          r: (i % 3 === 0 ? 7.5 : 4.5) * hp.scale,
          color: i % 2 === 0 ? col : '#ffffff',
          life: 0.42 + Math.random() * 0.28,
          maxLife: 0.7,
          gravity: -25,
          drag: 0.96,
          glow: true
        });
      }
    }

    effects.push({
      id,
      color,
      t: 0,
      dur: id === 'meteor' ? 1.05 : id === 'blessing' ? 0.92 : 0.72,
      hx: heroState.wx,
      hz: heroState.wz,
      impacts: new Set(),
      targets: hitList.length
        ? hitList.map(h => {
            const en = enemies.find(e => e.uid === h.uid);
            return en ? { wx: en.wx, wz: en.wz, isBoss: en.isBoss } : { wx: leadTarget.wx, wz: leadTarget.wz, isBoss: false };
          })
        : [{ wx: leadTarget.wx, wz: leadTarget.wz, isBoss: false }]
    });

    if (id === 'meteor') {
      shake = 0.42;
      flashAlpha = 0.22;
      flashColor = '#dfd0ff';
    } else if (id === 'void') {
      shake = 0.30;
      flashAlpha = 0.18;
      flashColor = '#d2b4ff';
    } else if (id === 'frost') {
      shake = 0.28;
      flashAlpha = 0.18;
      flashColor = '#c8f6ff';
    } else if (id === 'thunder') {
      shake = 0.26;
      flashAlpha = 0.20;
      flashColor = '#fff9c4';
    } else if (id === 'blessing') {
      flashAlpha = 0.16;
      flashColor = '#fff3b0';
    }

    const hp0 = project(heroState.wx, heroState.wz, 62);
    spawnImpactRing(hp0.sx, hp0.groundY - 4, color, 62 * hp0.scale, 4);

    for (const h of hitList) {
      const en = enemies.find(e => e.uid === h.uid);
      if (!en) continue;
      en.hurt = 0.30;
      en.knock = h.crit ? 0.11 : 0.07;
      if (h.dead) { en.dead = true; en.deathTimer = 0.45; }
      spawnFloater(en.wx, en.wz, en.isBoss ? 156 : 118, (h.crit ? 'CRIT! ' : '') + h.damage, color, h.crit ? 26 : 22);
      const p = project(en.wx, en.wz, en.isBoss ? 82 : 66);
      if (id === 'fireball') {
        spawnBurst(p.sx, p.sy, '#ff9838', 14, p.scale, 'spark', 200);
        spawnBurst(p.sx, p.sy, '#ffe28a', 6, p.scale, 'flare', 140);
        spawnBurst(p.sx, p.sy, '#5c4b51', 5, p.scale, 'smoke', 70);
      } else if (id === 'wind') {
        spawnBurst(p.sx, p.sy, '#72f7d0', 12, p.scale, 'spark', 220);
        spawnBurst(p.sx, p.sy, '#e4fff6', 5, p.scale, 'flare', 160);
      } else if (id === 'leaf') {
        spawnBurst(p.sx, p.sy, '#5be887', 12, p.scale, 'leaf', 175);
        spawnBurst(p.sx, p.sy, '#d8ff99', 6, p.scale, 'flare', 150);
        spawnImpactRing(p.sx, p.groundY - 4, '#6ee892', 64 * p.scale, 4);
      } else if (id === 'ice') {
        spawnBurst(p.sx, p.sy, '#b8f2ff', 12, p.scale, 'shard', 190);
        spawnBurst(p.sx, p.sy, '#ffffff', 5, p.scale, 'flare', 150);
        spawnImpactRing(p.sx, p.groundY - 4, '#8de4ff', 72 * p.scale, 4.5);
      } else if (id === 'thunder') {
        spawnBurst(p.sx, p.sy, '#fff59d', 14, p.scale, 'spark', 250);
        spawnBurst(p.sx, p.sy, '#a8e6ff', 6, p.scale, 'flare', 180);
        spawnImpactRing(p.sx, p.groundY - 4, '#ffe066', 78 * p.scale, 5);
      } else if (id === 'poison') {
        spawnBurst(p.sx, p.sy, '#82ff70', 10, p.scale, 'bubble', 130);
        spawnBurst(p.sx, p.sy, '#42b84a', 8, p.scale, 'shard', 160);
        spawnImpactRing(p.sx, p.groundY - 4, '#70f566', 64 * p.scale, 4);
      } else if (id === 'void') {
        spawnBurst(p.sx, p.sy, '#c28aff', 14, p.scale, 'flare', 210);
        spawnBurst(p.sx, p.sy, '#6a28d9', 10, p.scale, 'shard', 180);
        spawnImpactRing(p.sx, p.groundY - 4, '#b484f2', 88 * p.scale, 5.5);
      } else if (id === 'frost') {
        spawnBurst(p.sx, p.sy, '#dcf9ff', 14, p.scale, 'shard', 220);
        spawnBurst(p.sx, p.sy, '#8ae8ff', 8, p.scale, 'flare', 180);
        spawnImpactRing(p.sx, p.groundY - 4, '#8ae8ff', 92 * p.scale, 5.5);
      } else if (id === 'meteor') {
        spawnBurst(p.sx, p.sy, '#ffd666', 16, p.scale, 'star', 220);
        spawnBurst(p.sx, p.sy, '#b98cff', 12, p.scale, 'shard', 210);
        spawnBurst(p.sx, p.sy, '#fff8cc', 6, p.scale, 'flare', 190);
        spawnImpactRing(p.sx, p.groundY - 4, '#c9a6ff', 102 * p.scale, 6.5);
      } else {
        spawnBurst(p.sx, p.sy, color, 12, p.scale, 'star', 175);
      }
    }

    if (heal > 0) {
      const hp = project(heroState.wx, heroState.wz, 54);
      for (let i = 0; i < 14; i++) {
        addParticle({
          kind: i % 3 === 0 ? 'plus' : 'star',
          x: hp.sx + (Math.random() - 0.5) * 90 * hp.scale,
          y: hp.sy + (Math.random() - 0.5) * 44 * hp.scale,
          vx: (Math.random() - 0.5) * 26,
          vy: -65 - Math.random() * 65,
          gravity: -15,
          life: 0.72 + Math.random() * 0.34,
          maxLife: 1.06,
          r: (5 + Math.random() * 3.5) * hp.scale,
          color: i % 2 === 0 ? '#86ffb4' : '#e6ff9e',
          glow: true
        });
      }
      spawnFloater(heroState.wx, heroState.wz, 134, `+${heal} HP`, '#94ffb8', 21);
    }
  });

  function drawBackground(W, H) {
    const img = bgImgs[themeId] || bgImgs.meadow;
    if (img && img.complete && img.naturalWidth > 0) {
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale, dh = ih * scale;
      x.drawImage(img, (W - dw) / 2, H - dh, dw, dh);
      const topShade = x.createLinearGradient(0, 0, 0, H * 0.34);
      topShade.addColorStop(0, 'rgba(12, 18, 42, 0.38)');
      topShade.addColorStop(1, 'rgba(12, 18, 42, 0)');
      x.fillStyle = topShade;
      x.fillRect(0, 0, W, H * 0.34);
    } else {
      const sky = x.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#78d1e8');
      sky.addColorStop(1, '#d0f5d8');
      x.fillStyle = sky;
      x.fillRect(0, 0, W, H);
    }

    const horizonY = H * 0.66;
    const floorGrad = x.createLinearGradient(0, horizonY, 0, H);
    floorGrad.addColorStop(0, 'rgba(18, 28, 56, 0.0)');
    floorGrad.addColorStop(1, 'rgba(14, 22, 46, 0.26)');
    x.fillStyle = floorGrad;
    x.fillRect(0, horizonY, W, H - horizonY);

    x.save();
    x.strokeStyle = 'rgba(255, 255, 255, 0)';
    x.lineWidth = 1.2;
    for (let i = 0; i <= 3; i++) {
      const z = i / 3;
      const l = project(-0.98, z, 0, W, H);
      const r = project(0.98, z, 0, W, H);
      x.beginPath(); x.moveTo(l.sx, l.groundY); x.lineTo(r.sx, r.groundY); x.stroke();
    }
    for (let wx = -0.8; wx <= 0.85; wx += 0.4) {
      const back = project(wx, 0, 0, W, H);
      const front = project(wx, 1, 0, W, H);
      x.beginPath(); x.moveTo(back.sx, back.groundY); x.lineTo(front.sx, front.groundY); x.stroke();
    }

    const drawPad = (slot, color) => {
      const p = project(slot.wx, slot.wz, 0, W, H);
      x.fillStyle = color;
      x.beginPath();
      x.ellipse(p.sx, p.groundY, 34 * p.scale, 10 * p.scale, 0, 0, Math.PI * 2);
      x.fill();
    };
    const hSlot = getHeroTargetSlot();
    drawPad(hSlot, partyState.heroPos === 'front' ? 'rgba(255, 210, 120, 0.20)' : 'rgba(120, 210, 255, 0.18)');
    for (const a of (partyState.allies || [])) {
      drawPad(getAllyTargetSlot(a), a.pos === 'front' ? 'rgba(110, 235, 210, 0.24)' : 'rgba(120, 210, 255, 0.18)');
    }
    const getPetFollowSlot = () => ({
      wx: Math.max(-0.92, heroState.wx - 0.16),
      wz: Math.min(0.95, heroState.wz + 0.03)
    });
    if (pet) drawPad(getPetFollowSlot(), 'rgba(120, 245, 195, 0.14)');
    for (const en of enemies) {
      if (en.dead) continue;
      const isTgt = en.uid === targetUid;
      const p = project(en.wx, en.wz, 0, W, H);
      const rx = (en.isBoss ? 58 : 36) * p.scale;
      const ry = (en.isBoss ? 16 : 11) * p.scale;
      x.fillStyle = isTgt ? 'rgba(255, 224, 110, 0.28)' : 'rgba(255, 120, 145, 0.16)';
      x.beginPath(); x.ellipse(p.sx, p.groundY, rx, ry, 0, 0, Math.PI * 2); x.fill();
      if (isTgt) {
        x.strokeStyle = 'rgba(255, 232, 125, 0.88)';
        x.lineWidth = 2.4;
        x.beginPath(); x.ellipse(p.sx, p.groundY, rx * 1.14, ry * 1.18, 0, 0, Math.PI * 2); x.stroke();
      }
    }
    x.restore();
  }

  function drawHero(W, H, t) {
    // 잔상
    for (let i = afterimages.length - 1; i >= 0; i--) {
      const a = afterimages[i];
      const img = getHeroSprite(a.skinId, 'attack');
      if (img && img.complete && img.naturalWidth > 0) {
        const s = 166 * a.scale;
        x.save();
        x.globalAlpha = Math.max(0, (a.life / a.maxLife) * 0.28);
        x.translate(a.sx, a.sy + 8 * a.scale);
        x.drawImage(img, -s / 2, -s, s, s);
        x.restore();
      }
    }

    const lungeP = heroState.lunge > 0 ? 1 - heroState.lunge / heroState.lungeDur : 0;
    const heroDead = Boolean(partyState.heroDead);
    const lungeOffset = (!heroDead && heroState.lunge > 0) ? Math.sin(lungeP * Math.PI) * 0.14 : 0;
    const recoilOffset = -heroState.recoil;
    const p = project(heroState.wx + lungeOffset + recoilOffset, heroState.wz, 0, W, H);
    const bob = heroDead ? 0 : Math.sin(t * 6.2) * 3 * p.scale;
    const drawSize = 166 * p.scale;
    const pose = (heroDead || heroState.hurt > 0)
      ? 'hit'
      : (heroState.lunge > 0 || heroState.cast > 0)
        ? 'attack'
        : 'idle';
    const img = getHeroSprite(skin.id, pose);

    // 스쿼시 & 스트레치 + 기울기
    let sx = 1, sy = 1, rot = 0;
    const castWave = heroState.cast > 0 ? Math.sin((1 - heroState.cast / heroState.castDur) * Math.PI) : 0;
    const castLift = castWave * 14 * p.scale;

    // 스쿼시 & 스트레치 + 기울기
    if (heroState.lunge > 0) {
      const wave = Math.sin(lungeP * Math.PI);
      sx = 1 + wave * 0.13;
      sy = 1 - wave * 0.08;
      rot = wave * 0.14;
    } else if (heroState.cast > 0) {
      sx = 1 - castWave * 0.05;
      sy = 1 + castWave * 0.1;
      rot = castWave * 0.06;
    } else if (heroState.hurt > 0) {
      const hw = heroState.hurt / heroState.hurtDur;
      sx = 1 - hw * 0.1;
      sy = 1 + hw * 0.08;
      rot = -hw * 0.16;
    } else {
      const breath = Math.sin(t * 3.4) * 0.018;
      sx = 1 + breath;
      sy = 1 - breath;
    }

    x.save();
    x.fillStyle = 'rgba(18, 26, 48, 0.34)';
    x.beginPath();
    x.ellipse(p.sx, p.groundY + 2, (42 - castWave * 8) * p.scale, (10 - castWave * 2) * p.scale, 0, 0, Math.PI * 2);
    x.fill();

    // 시전 다중 회전 마법진 & 빛기둥
    if (heroState.cast > 0) {
      const cp = heroState.cast / heroState.castDur;
      const c = heroState.castColor || '#b7a6ff';
      const rx = (56 + (1 - cp) * 30) * p.scale;
      const ry = rx * 0.28;

      x.save();
      x.globalCompositeOperation = 'lighter';

      // 바닥 발광 오라
      const glow = x.createRadialGradient(p.sx, p.groundY, 4 * p.scale, p.sx, p.groundY, rx * 1.15);
      glow.addColorStop(0, c + 'aa');
      glow.addColorStop(0.55, c + '38');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = castWave * 0.9;
      x.fillStyle = glow;
      x.beginPath();
      x.ellipse(p.sx, p.groundY, rx * 1.15, ry * 1.25, 0, 0, Math.PI * 2);
      x.fill();

      // 수직 상승 빛기둥
      const beamH = (165 + castWave * 35) * p.scale;
      const beam = x.createLinearGradient(p.sx, p.groundY, p.sx, p.groundY - beamH);
      beam.addColorStop(0, c + '66');
      beam.addColorStop(0.45, c + '24');
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      x.globalAlpha = castWave * 0.85;
      x.fillStyle = beam;
      x.beginPath();
      x.moveTo(p.sx - rx * 0.72, p.groundY);
      x.lineTo(p.sx - rx * 0.42, p.groundY - beamH);
      x.lineTo(p.sx + rx * 0.42, p.groundY - beamH);
      x.lineTo(p.sx + rx * 0.72, p.groundY);
      x.closePath();
      x.fill();

      // 회전하는 이중 룬 링 & 육망성
      x.save();
      x.translate(p.sx, p.groundY);
      x.scale(1, 0.28);

      // 외곽 실선 링
      x.globalAlpha = castWave * 0.95;
      x.strokeStyle = c;
      x.lineWidth = 4.2 * p.scale;
      x.beginPath();
      x.arc(0, 0, rx, 0, Math.PI * 2);
      x.stroke();

      // 안쪽 밝은 코어 링
      x.strokeStyle = '#ffffff';
      x.lineWidth = 1.8 * p.scale;
      x.beginPath();
      x.arc(0, 0, rx * 0.88, 0, Math.PI * 2);
      x.stroke();

      // 반시계 회전 점선 룬 링
      x.save();
      x.rotate(-t * 3.8);
      x.setLineDash([10 * p.scale, 8 * p.scale]);
      x.strokeStyle = c;
      x.lineWidth = 3.2 * p.scale;
      x.beginPath();
      x.arc(0, 0, rx * 0.74, 0, Math.PI * 2);
      x.stroke();
      x.setLineDash([]);
      x.restore();

      // 시계 회전 육망성(두 삼각형)
      x.save();
      x.rotate(t * 2.8);
      x.strokeStyle = '#ffffff';
      x.globalAlpha = castWave * 0.88;
      x.lineWidth = 2.6 * p.scale;
      const sr = rx * 0.72;
      for (let tri = 0; tri < 2; tri++) {
        x.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (tri * Math.PI / 3) + (i * Math.PI * 2 / 3);
          const px = Math.cos(a) * sr;
          const py = Math.sin(a) * sr;
          if (i === 0) x.moveTo(px, py);
          else x.lineTo(px, py);
        }
        x.closePath();
        x.stroke();
      }
      x.restore();

      x.restore();

      // 캐릭터 뒤쪽 원형 발광 오라
      const auraY = p.groundY - 72 * p.scale - castLift;
      const aura = x.createRadialGradient(p.sx, auraY, 8 * p.scale, p.sx, auraY, 92 * p.scale);
      aura.addColorStop(0, '#ffffffcc');
      aura.addColorStop(0.35, c + '66');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = castWave * 0.6;
      x.fillStyle = aura;
      x.beginPath();
      x.arc(p.sx, auraY, 92 * p.scale, 0, Math.PI * 2);
      x.fill();

      x.restore();
    }

    const hitShake = heroState.hurt > 0 ? Math.sin(t * 85) * 4.5 * p.scale : 0;
    x.translate(p.sx + hitShake, p.groundY + bob - castLift + 16 * p.scale);
    x.rotate(rot);
    x.scale(sx, sy);

    if (heroState.hurt > 0) x.filter = 'brightness(1.42) sepia(0.35) saturate(1.4)';
    else if (heroState.cast > 0) x.filter = 'brightness(1.22) saturate(1.12)';
    if (img && img.complete && img.naturalWidth > 0) {
      x.drawImage(img, -drawSize / 2, -drawSize, drawSize, drawSize);
    }
    x.filter = 'none';
    x.restore();

    // 시전 중 캐릭터 주변을 공전하는 별빛 룬
    if (heroState.cast > 0) {
      const c = heroState.castColor || '#b7a6ff';
      const orbitY = p.groundY - 68 * p.scale - castLift;
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = castWave * 0.95;
      for (let i = 0; i < 4; i++) {
        const ang = t * 6.5 + (Math.PI * 2 * i) / 4;
        const ox = p.sx + Math.cos(ang) * 58 * p.scale;
        const oy = orbitY + Math.sin(ang) * 18 * p.scale;
        const r = (i % 2 === 0 ? 7.5 : 5.5) * p.scale;
        x.fillStyle = i % 2 === 0 ? '#ffffff' : c;
        x.beginPath();
        for (let s = 0; s < 8; s++) {
          const rad = s % 2 === 0 ? r : r * 0.35;
          const sa = (Math.PI * s) / 4;
          const sxp = ox + Math.cos(sa) * rad;
          const syp = oy + Math.sin(sa) * rad;
          if (s === 0) x.moveTo(sxp, syp);
          else x.lineTo(sxp, syp);
        }
        x.closePath();
        x.fill();
      }
      x.restore();
    }

    // 주인공 개별 HP 바 + 체력 수치
    const hMax = Math.max(1, partyState.heroMaxHp || 1);
    const hCur = Math.max(0, Math.min(hMax, Number.isFinite(partyState.heroHp) ? partyState.heroHp : hMax));
    drawUnitHpBar(p.sx, p.groundY - drawSize * 0.94 - 12 * p.scale, hCur, hMax, p.scale, heroDead, '#5eead4');
  }

  function drawAlly(ally, W, H, t) {
    const st = ensureAllyAnim(ally.id);
    const isDead = Boolean(ally.dead || (Number.isFinite(ally.hp) && ally.hp <= 0));
    const lungeP = st.lunge > 0 ? 1 - st.lunge / st.lungeDur : 0;
    const castWave = st.cast > 0 ? Math.sin((1 - st.cast / st.castDur) * Math.PI) : 0;
    const castLift = (!isDead && st.cast > 0) ? castWave * 14 * 0.92 : 0;
    const isArcher = ally.id === 'aria';
    const isRogue = ally.id === 'kain';
    const wave = (!isDead && st.lunge > 0) ? Math.sin(lungeP * Math.PI) : 0;
    const lungeOffset = isArcher
      ? -wave * 0.052 // 궁수: 앞으로 박치기하지 않고 뒤로 살짝 사격 반동
      : isRogue
        ? wave * 0.17 // 도적: 빠른 근접 돌진
        : wave * 0.11; // 기사: 묵직한 방패 전진
    const recoilOffset = -st.recoil;
    const p = project(st.wx + lungeOffset + recoilOffset, st.wz, castLift, W, H);
    const bob = isDead ? 0 : Math.sin(t * 5.6 + 1.2) * 2.8 * p.scale;
    const drawSize = (st.cast > 0 ? 168 : 152) * p.scale;
    const pose = (isDead || st.hurt > 0)
      ? 'hit'
      : st.cast > 0
        ? 'skill'
        : st.lunge > 0
          ? 'attack'
          : 'idle';
    const img = getAllySprite(ally.id, pose);

    let sx = 1, sy = 1, rot = 0;
    if (isDead) {
      rot = -0.22;
    } else if (st.cast > 0) {
      sx = 1 - castWave * 0.04;
      sy = 1 + castWave * 0.09;
      rot = isArcher ? -castWave * 0.06 : castWave * 0.05;
    } else if (st.lunge > 0) {
      if (isArcher) {
        sx = 1 - wave * 0.03;
        sy = 1 + wave * 0.03;
        rot = -wave * 0.055; // 활 시위 당길 때 살짝 들리는 반동 각도
      } else if (isRogue) {
        sx = 1 + wave * 0.11;
        sy = 1 - wave * 0.05;
        rot = wave * 0.13;
      } else {
        sx = 1 + wave * 0.08;
        sy = 1 - wave * 0.04;
        rot = wave * 0.06;
      }
    } else if (st.hurt > 0) {
      const hw = st.hurt / st.hurtDur;
      sx = 1 - hw * 0.08;
      sy = 1 + hw * 0.06;
      rot = -hw * 0.12;
    } else {
      const breath = Math.sin(t * 3.1 + 0.8) * 0.016;
      sx = 1 + breath;
      sy = 1 - breath;
    }

    x.save();
    if (isDead) x.globalAlpha = 0.45;
    x.fillStyle = 'rgba(18, 26, 48, 0.30)';
    x.beginPath(); x.ellipse(p.sx, p.groundY + 2, 36 * p.scale, 9 * p.scale, 0, 0, Math.PI * 2); x.fill();
    if (!isDead && st.cast > 0) {
      // 스킬 시전 테마 오라 글로우
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.55 * castWave;
      const aura = x.createRadialGradient(p.sx, p.sy - drawSize * 0.44, 6, p.sx, p.sy - drawSize * 0.44, drawSize * 0.62);
      aura.addColorStop(0, st.castColor || '#59f2c8');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      x.fillStyle = aura;
      x.beginPath(); x.arc(p.sx, p.sy - drawSize * 0.44, drawSize * 0.62, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    x.translate(p.sx, p.groundY + 6 * p.scale + bob - castLift * p.scale);
    x.rotate(rot);
    x.scale(sx, sy);
    if (img && img.complete && img.naturalWidth > 0) {
      x.drawImage(img, -drawSize / 2, -drawSize, drawSize, drawSize);
    }
    x.restore();

    // 동료 개별 HP 바 + 체력 수치
    if (Number.isFinite(ally.maxHp) && ally.maxHp > 0) {
      drawUnitHpBar(p.sx, p.groundY - drawSize * 0.96 - 10 * p.scale, ally.hp ?? ally.maxHp, ally.maxHp, p.scale, isDead, '#43d9a2');
    }
  }

  function formatHpShort(val) {
    const n = Math.max(0, Math.ceil(val || 0));
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(n);
  }

  function drawUnitHpBar(cx, topY, hp, maxHp, scale, isDead, fullColor = '#43d9a2') {
    const safeMax = Math.max(1, maxHp || 1);
    const cur = Math.max(0, Math.min(safeMax, hp || 0));
    const pct = cur / safeMax;
    const bw = Math.round(78 * scale);
    const bh = Math.max(6, Math.round(8 * scale));
    const bx = cx - bw / 2;
    const by = topY;

    x.save();
    x.fillStyle = 'rgba(16, 22, 42, 0.72)';
    x.beginPath();
    if (x.roundRect) x.roundRect(bx - 1.5, by - 1.5, bw + 3, bh + 3, 5);
    else x.rect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
    x.fill();

    if (pct > 0) {
      x.fillStyle = isDead ? '#9aa3b2' : pct > 0.5 ? fullColor : pct > 0.25 ? '#ffc44d' : '#ff6b7a';
      x.beginPath();
      if (x.roundRect) x.roundRect(bx, by, bw * pct, bh, 4);
      else x.rect(bx, by, bw * pct, bh);
      x.fill();
    }

    const label = isDead ? '기절' : `${formatHpShort(cur)} / ${formatHpShort(safeMax)}`;
    const fontSize = Math.max(9.5, Math.round(11 * scale));
    x.font = `bold ${fontSize}px 'Jua', 'Gowun Dodum', sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'bottom';
    x.lineWidth = 3;
    x.strokeStyle = 'rgba(20, 14, 34, 0.85)';
    x.strokeText(label, cx, by - 2 * scale);
    x.fillStyle = isDead ? '#ff9ea9' : '#ffffff';
    x.fillText(label, cx, by - 2 * scale);
    x.restore();
  }

  function drawPet(W, H, t) {
    if (!pet || !petImgs[pet.id]) return;
    const img = petImgs[pet.id];
    if (!img.complete || !img.naturalWidth) return;
    const slot = {
      wx: Math.max(-0.92, heroState.wx - 0.16),
      wz: Math.min(0.95, heroState.wz + 0.03)
    };
    const p = project(slot.wx, slot.wz, 0, W, H);
    const hover = Math.sin(t * 4.0 + 0.5) * 6 * p.scale;
    const sizePx = 74 * p.scale;
    const castBoost = heroState.cast > 0 ? Math.sin((1 - heroState.cast / heroState.castDur) * Math.PI) * 12 * p.scale : 0;

    x.save();
    x.fillStyle = 'rgba(18, 26, 48, 0.16)';
    x.beginPath(); x.ellipse(p.sx, p.groundY + 1, 16 * p.scale, 4.5 * p.scale, 0, 0, Math.PI * 2); x.fill();
    x.translate(p.sx, p.groundY - 128 * p.scale + hover - castBoost);
    if (heroState.cast > 0) x.rotate(Math.sin(t * 16) * 0.1);
    x.drawImage(img, -sizePx / 2, -sizePx / 2, sizePx, sizePx);
    x.restore();
  }

  function drawEnemy(en, W, H, t) {
    const img = en.isGuardian ? guardianImg : monsterImgs[en.type % monsterImgs.length];
    const lungeP = en.lunge > 0 ? 1 - en.lunge / en.lungeDur : 0;
    const lungeOffset = en.lunge > 0 ? -Math.sin(lungeP * Math.PI) * 0.15 : 0;
    const jumpY = en.lunge > 0 ? Math.sin(lungeP * Math.PI) * (en.isBoss ? 22 : 16) : 0;
    const p = project(en.wx + lungeOffset + en.knock, en.wz, jumpY, W, H);
    const bob = Math.sin(t * (en.isGuardian ? 2.4 : en.isBoss ? 3.8 : 5.2) + en.slot) * (en.isGuardian ? 6 : en.isBoss ? 4.5 : 3.5) * p.scale;
    const hitShake = en.hurt > 0 ? Math.sin(t * 95) * 7 * p.scale : 0;
    const baseSize = en.isGuardian ? 228 : (en.type === 2 ? 156 : 138) * (en.isBoss ? 1.36 : 1.0);
    const drawSize = baseSize * p.scale;
    const alpha = en.dead ? Math.max(0, en.deathTimer / 0.45) : 1;

    if (en.dead && !en.deathPopped) {
      en.deathPopped = true;
      spawnBurst(p.sx, p.sy - drawSize * 0.45, en.isBoss ? '#ffd166' : '#f4eefc', en.isBoss ? 18 : 10, p.scale, en.isBoss ? 'star' : 'smoke', 120);
    }

    let sx = 1, sy = 1, rot = 0;
    if (en.dead) {
      const dp = 1 - alpha;
      sx = 1 + dp * 0.25;
      sy = Math.max(0.2, 1 - dp * 0.55);
    } else if (en.hurt > 0) {
      const hw = en.hurt / en.hurtDur;
      sx = 1 + hw * 0.18;
      sy = 1 - hw * 0.16;
      rot = hw * 0.14;
    } else if (en.lunge > 0) {
      const lw = Math.sin(lungeP * Math.PI);
      sx = 1 + lw * 0.1;
      sy = 1 - lw * 0.08;
      rot = -lw * 0.16;
    }

    x.save();
    x.globalAlpha = alpha;
    x.fillStyle = 'rgba(18, 26, 48, 0.34)';
    x.beginPath(); x.ellipse(p.sx, p.groundY + 2, (en.isBoss ? 62 : 42) * p.scale, (en.isBoss ? 13 : 9) * p.scale, 0, 0, Math.PI * 2); x.fill();

    x.translate(p.sx + hitShake, p.sy + bob + 16 * p.scale);
    if (en.isBoss) {
      const pulse = 0.72 + Math.sin(t * 5) * 0.28;
      const aura = x.createRadialGradient(0, -drawSize * 0.46, 10, 0, -drawSize * 0.46, drawSize * 0.62);
      aura.addColorStop(0, `rgba(255,196,70,${0.44 * pulse})`);
      aura.addColorStop(0.65, `rgba(255,64,100,${0.26 * pulse})`);
      aura.addColorStop(1, 'rgba(255,40,80,0)');
      x.fillStyle = aura; x.beginPath(); x.arc(0, -drawSize * 0.46, drawSize * 0.62, 0, Math.PI * 2); x.fill();
    }

    x.save();
    x.rotate(rot);
    x.scale(sx, sy);
    if (img && img.complete && img.naturalWidth > 0) {
      if (en.hurt > 0) x.filter = 'brightness(1.75) contrast(1.1)';
      x.drawImage(img, -drawSize / 2, -drawSize, drawSize, drawSize);
      x.filter = 'none';
    }
    x.restore();

    if (en.isBoss) {
      x.font = `bold ${Math.round(32 * p.scale)}px serif`;
      x.textAlign = 'center';
      x.fillText('👑', 0, -drawSize - 8 * p.scale);
    }

    if (!en.dead && en.maxHp > 0) {
      const bw = (en.isBoss ? 92 : 60) * p.scale;
      const bh = Math.max(5, 7 * p.scale);
      const bx = -bw / 2;
      const by = -drawSize - (en.isBoss ? 38 : 10) * p.scale;
      x.fillStyle = 'rgba(18, 24, 48, 0.72)';
      x.beginPath(); x.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 4); x.fill();
      const ratio = Math.max(0, Math.min(1, en.hp / en.maxHp));
      x.fillStyle = en.isBoss ? '#ff6270' : en.uid === targetUid ? '#ffd166' : '#ff8a9e';
      x.beginPath(); x.roundRect(bx, by, bw * ratio, bh, 3); x.fill();
    }
    x.restore();
  }

  function drawStar(cx, cy, r) {
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.34;
      const a = (i * Math.PI) / 4;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.closePath();
    x.fill();
  }

  function drawLightningBolt(x1, y1, x2, y2, segs, spread, width, color) {
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      pts.push({
        x: x1 + (x2 - x1) * f + (Math.random() - 0.5) * spread,
        y: y1 + (y2 - y1) * f + (Math.random() - 0.5) * 14
      });
    }
    pts.push({ x: x2, y: y2 });
    x.beginPath();
    pts.forEach((pt, idx) => (idx === 0 ? x.moveTo(pt.x, pt.y) : x.lineTo(pt.x, pt.y)));
    x.strokeStyle = color;
    x.lineWidth = width;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.stroke();
    return pts;
  }

  function drawEffects(dt, W, H) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i]; e.t += dt;
      const p = Math.min(1, e.t / e.dur);
      const hp = project(e.hx, e.hz, 66, W, H);
      x.save();

      if (e.id === 'fireball') {
        const tg = e.targets[0] || { wx: 0.3, wz: 0.5 };
        const ep = project(tg.wx, tg.wz, 64, W, H);
        const flight = Math.min(1, p * 1.48);
        const fx = hp.sx + (ep.sx - hp.sx) * flight;
        const fy = hp.sy + (ep.sy - hp.sy) * flight - Math.sin(flight * Math.PI) * 38;
        if (p < 0.68) {
          addParticle({ kind: 'spark', x: fx - 8, y: fy, vx: -50 - Math.random() * 50, vy: (Math.random() - 0.5) * 35, gravity: -30, life: 0.24, maxLife: 0.24, r: 4.5 * ep.scale, color: Math.random() > 0.4 ? '#ff8b38' : '#ffe278', glow: true });
          x.globalCompositeOperation = 'lighter';
          const grad = x.createRadialGradient(fx, fy, 4, fx, fy, 42 * ep.scale);
          grad.addColorStop(0, '#fffce0');
          grad.addColorStop(0.38, '#ffae3b');
          grad.addColorStop(0.72, '#ff5b1c');
          grad.addColorStop(1, 'rgba(255,40,0,0)');
          x.fillStyle = grad; x.beginPath(); x.arc(fx, fy, 42 * ep.scale, 0, Math.PI * 2); x.fill();
        } else {
          const bp = (p - 0.68) / 0.32;
          x.globalCompositeOperation = 'lighter';
          x.globalAlpha = 1 - bp;
          const grad = x.createRadialGradient(ep.sx, ep.sy, 6, ep.sx, ep.sy, (28 + bp * 92) * ep.scale);
          grad.addColorStop(0, '#fff6b8');
          grad.addColorStop(0.45, '#ff7d29');
          grad.addColorStop(1, 'rgba(255,50,0,0)');
          x.fillStyle = grad; x.beginPath(); x.arc(ep.sx, ep.sy, (28 + bp * 92) * ep.scale, 0, Math.PI * 2); x.fill();
          x.strokeStyle = '#ffd27a'; x.lineWidth = 7 * (1 - bp);
          x.beginPath(); x.arc(ep.sx, ep.sy, (18 + bp * 102) * ep.scale, 0, Math.PI * 2); x.stroke();
        }
      } else if (e.id === 'wind') {
        x.globalCompositeOperation = 'lighter';
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 64, W, H);
          x.globalAlpha = 1 - p;
          for (let k = 0; k < 3; k++) {
            const offset = (k - 1) * 18 * ep.scale;
            x.strokeStyle = k === 1 ? '#e2fff5' : '#57f0c5';
            x.lineWidth = (k === 1 ? 8 : 5) * (1 - p * 0.45) * ep.scale;
            x.beginPath();
            x.arc(ep.sx - 22 + p * 44 + offset * 0.5, ep.sy + offset * 0.6, (44 + p * 32) * ep.scale, -1.65 + k * 0.25, 0.85 - k * 0.15);
            x.stroke();
          }
        }
      } else if (e.id === 'heal') {
        const gp = project(e.hx, e.hz, 0, W, H);
        x.globalCompositeOperation = 'lighter';
        const beam = x.createLinearGradient(0, gp.groundY - 190 * gp.scale, 0, gp.groundY);
        beam.addColorStop(0, 'rgba(126, 255, 178, 0)');
        beam.addColorStop(1, `rgba(126, 255, 178, ${(1 - p) * 0.42})`);
        x.fillStyle = beam;
        x.fillRect(gp.sx - 44 * gp.scale, gp.groundY - 190 * gp.scale, 88 * gp.scale, 196 * gp.scale);
        x.globalAlpha = 1 - p; x.strokeStyle = '#90ffba'; x.lineWidth = 5 * gp.scale;
        x.beginPath(); x.ellipse(gp.sx, gp.groundY - 4, (36 + p * 64) * gp.scale, (10 + p * 14) * gp.scale, 0, 0, Math.PI * 2); x.stroke();
        x.strokeStyle = '#d4ffe2'; x.lineWidth = 2.5 * gp.scale;
        x.beginPath(); x.ellipse(gp.sx, gp.groundY - 4 - p * 54 * gp.scale, (48 - p * 14) * gp.scale, (13 - p * 3) * gp.scale, 0, 0, Math.PI * 2); x.stroke();
      } else if (e.id === 'ice') {
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 0, W, H);
          x.globalAlpha = Math.min(1, (1 - p) * 1.3);
          const mist = x.createRadialGradient(ep.sx, ep.groundY - 6, 4, ep.sx, ep.groundY - 6, 74 * ep.scale);
          mist.addColorStop(0, 'rgba(195,245,255,0.55)');
          mist.addColorStop(1, 'rgba(120,210,255,0)');
          x.fillStyle = mist; x.beginPath(); x.ellipse(ep.sx, ep.groundY - 4, 74 * ep.scale, 24 * ep.scale, 0, 0, Math.PI * 2); x.fill();

          for (let k = -2; k <= 2; k++) {
            const sx = ep.sx + k * 15 * ep.scale;
            const sh = (42 + (2 - Math.abs(k)) * 18) * ep.scale * Math.sin(Math.min(1, p * 1.55) * Math.PI * 0.5);
            const hw = (7 + (2 - Math.abs(k)) * 2.2) * ep.scale;
            x.fillStyle = k % 2 === 0 ? '#a8f0ff' : '#6ccfff';
            x.beginPath(); x.moveTo(sx - hw, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + hw, ep.groundY); x.closePath(); x.fill();
            x.fillStyle = 'rgba(255,255,255,0.72)';
            x.beginPath(); x.moveTo(sx - hw * 0.35, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + hw * 0.1, ep.groundY); x.closePath(); x.fill();
          }
        }
      } else if (e.id === 'thunder') {
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 1 - p;
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 36, W, H);
          const pts = drawLightningBolt(ep.sx + 10, 0, ep.sx - 4, ep.groundY - 8, 6, 44, 15 * (1 - p * 0.55), 'rgba(130, 215, 255, 0.55)');
          drawLightningBolt(ep.sx + 10, 0, ep.sx - 4, ep.groundY - 8, 6, 26, 6 * (1 - p * 0.45), '#fffce0');
          if (pts.length > 3) {
            const mid = pts[2];
            drawLightningBolt(mid.x, mid.y, mid.x + (Math.random() > 0.5 ? 46 : -46), mid.y + 72, 3, 22, 3 * (1 - p * 0.5), '#fff59d');
          }
          const glow = x.createRadialGradient(ep.sx, ep.groundY - 12, 4, ep.sx, ep.groundY - 12, 62 * ep.scale);
          glow.addColorStop(0, '#ffffff');
          glow.addColorStop(0.45, 'rgba(255,235,115,0.65)');
          glow.addColorStop(1, 'rgba(255,235,115,0)');
          x.fillStyle = glow; x.beginPath(); x.arc(ep.sx, ep.groundY - 12, 62 * ep.scale, 0, Math.PI * 2); x.fill();
        }
      } else if (e.id === 'meteor') {
        x.globalCompositeOperation = 'lighter';
        e.targets.forEach((tg, idx) => {
          const ep = project(tg.wx, tg.wz, 56, W, H);
          const delay = idx * 0.08;
          const lp = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
          if (lp <= 0) return;
          const drop = Math.min(1, lp * 1.58);
          const mx = ep.sx - 165 + drop * 165;
          const my = -48 + drop * (ep.sy + 48);
          if (drop < 1) {
            const tail = x.createLinearGradient(mx - 88, my - 98, mx, my);
            tail.addColorStop(0, 'rgba(170, 120, 255, 0)');
            tail.addColorStop(0.65, 'rgba(210, 165, 255, 0.75)');
            tail.addColorStop(1, '#fff6cc');
            x.strokeStyle = tail; x.lineWidth = 22 * ep.scale; x.lineCap = 'round';
            x.beginPath(); x.moveTo(mx - 88, my - 98); x.lineTo(mx, my); x.stroke();
            const core = x.createRadialGradient(mx, my, 4, mx, my, 30 * ep.scale);
            core.addColorStop(0, '#fffdf0'); core.addColorStop(0.5, '#d1a8ff'); core.addColorStop(1, 'rgba(160,90,255,0)');
            x.fillStyle = core; x.beginPath(); x.arc(mx, my, 30 * ep.scale, 0, Math.PI * 2); x.fill();
          } else {
            const bp = (lp - 0.63) / 0.37;
            x.globalAlpha = 1 - bp;
            const grad = x.createRadialGradient(ep.sx, ep.sy, 8, ep.sx, ep.sy, (40 + bp * 108) * ep.scale);
            grad.addColorStop(0, '#fffbe0');
            grad.addColorStop(0.4, '#ffce75');
            grad.addColorStop(0.7, '#b988ff');
            grad.addColorStop(1, 'rgba(120,70,220,0)');
            x.fillStyle = grad; x.beginPath(); x.arc(ep.sx, ep.sy, (40 + bp * 108) * ep.scale, 0, Math.PI * 2); x.fill();
            x.strokeStyle = '#ffe599'; x.lineWidth = 5 * (1 - bp);
            x.beginPath(); x.ellipse(ep.sx, ep.groundY - 4, (24 + bp * 116) * ep.scale, (8 + bp * 34) * ep.scale, 0, 0, Math.PI * 2); x.stroke();
          }
        });
      } else if (e.id === 'leaf') {
        x.globalCompositeOperation = 'lighter';
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 56, W, H);
          x.globalAlpha = Math.min(1, (1 - p) * 1.25);
          if (Math.random() < 0.65) {
            const ang = p * 10 + Math.random() * Math.PI * 2;
            const rad = (24 + (1 - p) * 44) * ep.scale;
            addParticle({
              kind: 'leaf',
              x: ep.sx + Math.cos(ang) * rad,
              y: ep.sy + Math.sin(ang) * rad * 0.45,
              vx: -Math.sin(ang) * 90 * ep.scale,
              vy: -35 * ep.scale - Math.random() * 40,
              gravity: -12,
              drag: 0.96,
              life: 0.45,
              maxLife: 0.45,
              r: (6 + Math.random() * 3.5) * ep.scale,
              color: Math.random() > 0.35 ? '#5be887' : '#d8ff99',
              glow: true
            });
          }
          for (let k = 0; k < 3; k++) {
            const a0 = p * 8 + (k * Math.PI * 2) / 3;
            x.strokeStyle = k === 0 ? '#d8ffaa' : '#4ce080';
            x.lineWidth = (5.5 - k) * (1 - p * 0.35) * ep.scale;
            x.lineCap = 'round';
            x.beginPath();
            x.ellipse(ep.sx, ep.sy + (k - 1) * 12 * ep.scale, (36 + p * 34) * ep.scale, (12 + p * 10) * ep.scale, 0, a0, a0 + 2.2);
            x.stroke();
          }
        }
      } else if (e.id === 'void') {
        x.globalCompositeOperation = 'lighter';
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 54, W, H);
          const env = Math.sin(Math.min(1, p) * Math.PI);
          x.globalAlpha = Math.max(0, env);
          const core = x.createRadialGradient(ep.sx, ep.sy, 4, ep.sx, ep.sy, (28 + p * 74) * ep.scale);
          core.addColorStop(0, '#1e0836');
          core.addColorStop(0.28, '#7b2ff7');
          core.addColorStop(0.65, 'rgba(180, 110, 255, 0.55)');
          core.addColorStop(1, 'rgba(120, 40, 220, 0)');
          x.fillStyle = core;
          x.beginPath(); x.arc(ep.sx, ep.sy, (28 + p * 74) * ep.scale, 0, Math.PI * 2); x.fill();
          for (let k = 0; k < 3; k++) {
            const spin = p * (6 + k * 2.5) + k * 1.1;
            x.save();
            x.translate(ep.sx, ep.sy);
            x.rotate(spin * (k % 2 === 0 ? 1 : -1));
            x.strokeStyle = k === 0 ? '#f3dcff' : '#b484f2';
            x.lineWidth = (4.5 - k * 0.8) * ep.scale;
            x.beginPath();
            x.ellipse(0, 0, (44 + k * 16 - p * 12) * ep.scale, (15 + k * 5) * ep.scale, 0, 0, Math.PI * 1.65);
            x.stroke();
            x.restore();
          }
          if (Math.random() < 0.7) {
            const a = Math.random() * Math.PI * 2;
            const d = (65 + Math.random() * 45) * ep.scale;
            addParticle({
              kind: 'flare',
              x: ep.sx + Math.cos(a) * d,
              y: ep.sy + Math.sin(a) * d * 0.65,
              vx: -Math.cos(a) * d * 2.2,
              vy: -Math.sin(a) * d * 1.4,
              gravity: 0,
              drag: 0.94,
              life: 0.28,
              maxLife: 0.28,
              r: (5 + Math.random() * 4) * ep.scale,
              color: Math.random() > 0.4 ? '#d8a6ff' : '#fff',
              glow: true
            });
          }
        }
      } else if (e.id === 'blessing') {
        const gp = project(e.hx, e.hz, 0, W, H);
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 1 - p;
        const beam = x.createLinearGradient(0, 0, 0, gp.groundY + 12);
        beam.addColorStop(0, 'rgba(255,244,168,0.06)');
        beam.addColorStop(0.55, 'rgba(255,236,140,0.28)');
        beam.addColorStop(1, 'rgba(255,220,90,0.58)');
        x.fillStyle = beam; x.fillRect(gp.sx - 76 * gp.scale, 0, 152 * gp.scale, gp.groundY + 12);
        // 회전하는 신성 마법진
        x.save();
        x.translate(gp.sx, gp.groundY - 4);
        x.scale(1, 0.34);
        x.rotate(p * 3.5);
        const rr = (58 + p * 38) * gp.scale;
        x.strokeStyle = '#ffe994'; x.lineWidth = 4;
        x.beginPath(); x.arc(0, 0, rr, 0, Math.PI * 2); x.stroke();
        x.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
          if (k === 0) x.moveTo(px, py); else x.lineTo(px, py);
        }
        x.closePath(); x.stroke();
        x.restore();
        x.strokeStyle = '#fff3b8'; x.lineWidth = 7 * (1 - p);
        x.beginPath(); x.ellipse(W * 0.5, H * 0.68, 38 + p * W * 0.44, 16 + p * H * 0.25, 0, 0, Math.PI * 2); x.stroke();
      } else if (e.id === 'poison') {
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 0, W, H);
          x.globalAlpha = Math.min(1, (1 - p) * 1.25);
          const pool = x.createRadialGradient(ep.sx, ep.groundY - 4, 4, ep.sx, ep.groundY - 4, 68 * ep.scale);
          pool.addColorStop(0, 'rgba(130, 255, 110, 0.62)');
          pool.addColorStop(0.6, 'rgba(70, 200, 75, 0.28)');
          pool.addColorStop(1, 'rgba(60, 180, 60, 0)');
          x.fillStyle = pool; x.beginPath(); x.ellipse(ep.sx, ep.groundY - 4, 68 * ep.scale, 20 * ep.scale, 0, 0, Math.PI * 2); x.fill();
          if (Math.random() < 0.45) {
            addParticle({
              kind: 'bubble',
              x: ep.sx + (Math.random() - 0.5) * 68 * ep.scale,
              y: ep.groundY - 6,
              vx: (Math.random() - 0.5) * 18,
              vy: -(48 + Math.random() * 52) * ep.scale,
              gravity: -18,
              drag: 0.98,
              life: 0.55,
              maxLife: 0.55,
              r: (4.5 + Math.random() * 4.5) * ep.scale,
              color: '#9bff82',
              glow: true
            });
          }
          for (let k = -2; k <= 2; k++) {
            const tx = ep.sx + k * 14 * ep.scale;
            const th = (40 + (2 - Math.abs(k)) * 18) * ep.scale * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5);
            x.fillStyle = k % 2 === 0 ? '#78f56a' : '#3fb848';
            x.beginPath(); x.moveTo(tx - 6 * ep.scale, ep.groundY); x.lineTo(tx + k * 4 * ep.scale, ep.groundY - th); x.lineTo(tx + 6 * ep.scale, ep.groundY); x.closePath(); x.fill();
            x.fillStyle = 'rgba(220,255,200,0.55)';
            x.beginPath(); x.moveTo(tx - 2 * ep.scale, ep.groundY); x.lineTo(tx + k * 4 * ep.scale, ep.groundY - th); x.lineTo(tx + 1 * ep.scale, ep.groundY); x.closePath(); x.fill();
          }
        }
      } else if (e.id === 'frost') {
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = Math.min(1, (1 - p) * 1.25);
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 0, W, H);
          const grad = x.createRadialGradient(ep.sx, ep.groundY - 24 * ep.scale, 8, ep.sx, ep.groundY - 24 * ep.scale, (42 + p * 98) * ep.scale);
          grad.addColorStop(0, 'rgba(235, 252, 255, 0.88)');
          grad.addColorStop(0.5, 'rgba(120, 220, 255, 0.48)');
          grad.addColorStop(1, 'rgba(80, 180, 255, 0)');
          x.fillStyle = grad; x.beginPath(); x.arc(ep.sx, ep.groundY - 24 * ep.scale, (42 + p * 98) * ep.scale, 0, Math.PI * 2); x.fill();
          for (let k = -3; k <= 3; k++) {
            const sx = ep.sx + k * 14 * ep.scale;
            const sh = (52 + (3 - Math.abs(k)) * 20) * ep.scale * Math.sin(Math.min(1, p * 1.55) * Math.PI * 0.5);
            x.fillStyle = k % 2 === 0 ? '#dcf9ff' : '#6bd4ff';
            x.beginPath(); x.moveTo(sx - 7.5 * ep.scale, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + 7.5 * ep.scale, ep.groundY); x.closePath(); x.fill();
            x.fillStyle = 'rgba(255,255,255,0.75)';
            x.beginPath(); x.moveTo(sx - 2.5 * ep.scale, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + 1 * ep.scale, ep.groundY); x.closePath(); x.fill();
          }
        }
        x.strokeStyle = '#c8f6ff'; x.lineWidth = 6 * (1 - p);
        x.beginPath(); x.ellipse(W * 0.5, H * 0.72, 42 + p * W * 0.48, 16 + p * H * 0.24, 0, 0, Math.PI * 2); x.stroke();
      } else if (e.id === 'ally_luna') {
        // 루나: 수호의 일격 (황금-민트 방패 결계 + 충격파 슬램)
        const tg = e.targets[0] || { wx: 0.3, wz: 0.5 };
        const ep = project(tg.wx, tg.wz, 60, W, H);
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = Math.max(0, 1 - p);
        const domeR = (28 + p * 68) * hp.scale;
        const dome = x.createRadialGradient(hp.sx, hp.sy, 6, hp.sx, hp.sy, domeR);
        dome.addColorStop(0, 'rgba(255, 250, 190, 0.52)');
        dome.addColorStop(0.55, 'rgba(89, 242, 200, 0.34)');
        dome.addColorStop(1, 'rgba(89, 242, 200, 0)');
        x.fillStyle = dome; x.beginPath(); x.arc(hp.sx, hp.sy, domeR, 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#ffe47a'; x.lineWidth = 4 * (1 - p);
        x.beginPath(); x.arc(hp.sx, hp.sy, domeR * 0.85, -Math.PI * 0.9, Math.PI * 0.9); x.stroke();
        // 충격파 빔
        const waveX = hp.sx + (ep.sx - hp.sx) * Math.min(1, p * 1.6);
        const waveY = hp.sy + (ep.sy - hp.sy) * Math.min(1, p * 1.6);
        x.strokeStyle = '#59f2c8'; x.lineWidth = 10 * (1 - p) * hp.scale;
        x.beginPath(); x.arc(waveX - 18 * hp.scale, waveY, 34 * hp.scale, -0.9, 0.9); x.stroke();
        if (Math.random() < 0.5) {
          addParticle({ kind: 'star', x: ep.sx + (Math.random() - 0.5) * 44, y: ep.sy + (Math.random() - 0.5) * 44, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 60, gravity: 40, life: 0.38, maxLife: 0.38, r: 5 * ep.scale, color: '#ffe47a', glow: true });
        }
      } else if (e.id === 'ally_aria') {
        // 아리아: 바람 연사 (3연속 에메랄드 바람 화살 + 회오리 링 + 나뭇잎)
        const tg = e.targets[0] || { wx: 0.3, wz: 0.5 };
        const ep = project(tg.wx, tg.wz, 62, W, H);
        x.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const ap = Math.max(0, Math.min(1, (p - k * 0.14) / 0.55));
          if (ap <= 0 || ap >= 1) continue;
          const ax = hp.sx + (ep.sx - hp.sx) * ap;
          const ay = hp.sy + (ep.sy - hp.sy) * ap + (k - 1) * 18 * Math.sin(ap * Math.PI);
          const ang = Math.atan2(ep.sy - hp.sy, ep.sx - hp.sx);
          x.save();
          x.translate(ax, ay);
          x.rotate(ang);
          x.strokeStyle = '#86efac'; x.lineWidth = 4.5 * ep.scale; x.lineCap = 'round';
          x.beginPath(); x.moveTo(-42 * ep.scale, 0); x.lineTo(14 * ep.scale, 0); x.stroke();
          x.fillStyle = '#ecfccb';
          x.beginPath(); x.moveTo(22 * ep.scale, 0); x.lineTo(6 * ep.scale, -7 * ep.scale); x.lineTo(6 * ep.scale, 7 * ep.scale); x.closePath(); x.fill();
          x.restore();
          if (Math.random() < 0.65) {
            addParticle({ kind: 'leaf', x: ax, y: ay, vx: -40 - Math.random() * 40, vy: (Math.random() - 0.5) * 45, gravity: 25, life: 0.35, maxLife: 0.35, r: 4.8 * ep.scale, color: Math.random() > 0.4 ? '#4ade80' : '#bbf7d0', glow: true });
          }
        }
        x.globalAlpha = (1 - p) * 0.85;
        x.strokeStyle = '#4ade80'; x.lineWidth = 3.5 * (1 - p);
        x.beginPath(); x.ellipse(ep.sx, ep.sy, (24 + p * 54) * ep.scale, (12 + p * 24) * ep.scale, -0.2, 0, Math.PI * 2); x.stroke();
      } else if (e.id === 'ally_kain') {
        // 세라: 그림자 일섬 (보라-진홍 잔상 돌진 + X자 쌍검 참격)
        const tg = e.targets[0] || { wx: 0.3, wz: 0.5 };
        const ep = project(tg.wx, tg.wz, 62, W, H);
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = Math.max(0, 1 - p);
        const streak = x.createLinearGradient(hp.sx, hp.sy, ep.sx, ep.sy);
        streak.addColorStop(0, 'rgba(168, 85, 247, 0)');
        streak.addColorStop(0.55, 'rgba(192, 132, 252, 0.72)');
        streak.addColorStop(1, 'rgba(251, 113, 133, 0.95)');
        x.strokeStyle = streak; x.lineWidth = (18 * (1 - p)) * ep.scale; x.lineCap = 'round';
        x.beginPath(); x.moveTo(hp.sx, hp.sy); x.lineTo(ep.sx, ep.sy); x.stroke();
        // X자 쌍검 참격
        const sLen = (58 + p * 28) * ep.scale;
        for (const ang of [-0.72, 0.72]) {
          x.save();
          x.translate(ep.sx, ep.sy);
          x.rotate(ang);
          x.strokeStyle = '#fb7185'; x.lineWidth = 10 * (1 - p) * ep.scale;
          x.beginPath(); x.moveTo(-sLen, 0); x.lineTo(sLen, 0); x.stroke();
          x.strokeStyle = '#ffffff'; x.lineWidth = 4 * (1 - p) * ep.scale;
          x.beginPath(); x.moveTo(-sLen * 0.85, 0); x.lineTo(sLen * 0.85, 0); x.stroke();
          x.restore();
        }
        if (Math.random() < 0.6) {
          addParticle({ kind: 'flare', x: ep.sx + (Math.random() - 0.5) * 52, y: ep.sy + (Math.random() - 0.5) * 48, vx: (Math.random() - 0.5) * 110, vy: (Math.random() - 0.5) * 90, gravity: 0, life: 0.28, maxLife: 0.28, r: 5.5 * ep.scale, color: Math.random() > 0.45 ? '#c084fc' : '#fb7185', glow: true });
        }
      } else if (e.id.startsWith('boss_')) {
        // 보스 10종 고유 스킬 이펙트
        const bType = parseInt(e.id.slice(5), 10) || 0;
        const col = e.color || '#ff7c98';
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = Math.max(0, 1 - p);

        if (bType === 0) {
          // 민트 슬라임: 점액 파동 (바닥 파문 + 민트 방울)
          const r = 30 + p * W * 0.42;
          x.strokeStyle = '#5eead4'; x.lineWidth = 7 * (1 - p);
          x.beginPath(); x.ellipse(hp.sx, hp.groundY, r, r * 0.26, 0, 0, Math.PI * 2); x.stroke();
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 0, W, H);
            if (Math.random() < 0.55) addParticle({ kind: 'bubble', x: ep.sx + (Math.random() - 0.5) * 58, y: ep.groundY - 4, vx: (Math.random() - 0.5) * 26, vy: -(52 + Math.random() * 48), gravity: -15, life: 0.5, maxLife: 0.5, r: 5.5 * ep.scale, color: '#5eead4', glow: true });
          }
        } else if (bType === 1) {
          // 버섯 도깨비: 포자 폭발 (보라색 포자 구름 + 부유 입자)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 46, W, H);
            const g = x.createRadialGradient(ep.sx, ep.sy, 6, ep.sx, ep.sy, (32 + p * 68) * ep.scale);
            g.addColorStop(0, 'rgba(216, 180, 254, 0.72)');
            g.addColorStop(0.55, 'rgba(192, 132, 252, 0.36)');
            g.addColorStop(1, 'rgba(147, 51, 234, 0)');
            x.fillStyle = g; x.beginPath(); x.arc(ep.sx, ep.sy, (32 + p * 68) * ep.scale, 0, Math.PI * 2); x.fill();
            if (Math.random() < 0.55) addParticle({ kind: 'dot', x: ep.sx + (Math.random() - 0.5) * 54, y: ep.sy + (Math.random() - 0.5) * 32, vx: (Math.random() - 0.5) * 38, vy: -(35 + Math.random() * 42), gravity: -12, life: 0.55, maxLife: 0.55, r: 4.5 * ep.scale, color: '#e9d5ff', glow: true });
          }
        } else if (bType === 2) {
          // 돌뿔 멧돼지: 분노 돌진 (주황색 돌진 궤적 + 충격파)
          const tg = e.targets[0] || { wx: -0.4, wz: 0.5 };
          const ep = project(tg.wx, tg.wz, 48, W, H);
          const g = x.createLinearGradient(hp.sx, hp.sy, ep.sx, ep.sy);
          g.addColorStop(0, 'rgba(249, 115, 22, 0)');
          g.addColorStop(0.65, 'rgba(251, 146, 60, 0.78)');
          g.addColorStop(1, 'rgba(255, 237, 213, 0.95)');
          x.strokeStyle = g; x.lineWidth = (28 * (1 - p)) * ep.scale; x.lineCap = 'round';
          x.beginPath(); x.moveTo(hp.sx, hp.sy); x.lineTo(ep.sx, ep.sy); x.stroke();
          if (Math.random() < 0.65) addParticle({ kind: 'spark', x: ep.sx + (Math.random() - 0.5) * 44, y: ep.groundY - 14, vx: -80 - Math.random() * 90, vy: -(40 + Math.random() * 70), gravity: 180, life: 0.36, maxLife: 0.36, r: 4.5 * ep.scale, color: '#fb923c', glow: true });
        } else if (bType === 3) {
          // 밤송이 정령: 가시 비 (하늘에서 대각선 황금 가시 낙하)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 0, W, H);
            for (let k = -2; k <= 2; k++) {
              const fall = Math.min(1, p * 1.45 - Math.abs(k) * 0.08);
              if (fall <= 0) continue;
              const tx = ep.sx + k * 18 * ep.scale + (1 - fall) * 42;
              const ty = ep.groundY - (1 - fall) * 180 * ep.scale;
              x.strokeStyle = '#fbbf24'; x.lineWidth = 4 * ep.scale; x.lineCap = 'round';
              x.beginPath(); x.moveTo(tx + 12, ty - 26); x.lineTo(tx, ty); x.stroke();
            }
          }
        } else if (bType === 4) {
          // 서리 펭귄 기사: 빙결 베기 (시안 초승달 참격 + 얼음 결정 솟구침)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 0, W, H);
            x.strokeStyle = '#7dd3fc'; x.lineWidth = 9 * (1 - p) * ep.scale;
            x.beginPath(); x.arc(ep.sx + 10, ep.sy - 56 * ep.scale, 52 * ep.scale, 0.8, 3.6); x.stroke();
            for (let k = -2; k <= 2; k++) {
              const sx = ep.sx + k * 14 * ep.scale;
              const sh = (42 + (2 - Math.abs(k)) * 16) * ep.scale * Math.sin(Math.min(1, p * 1.5) * Math.PI * 0.5);
              x.fillStyle = k % 2 === 0 ? '#e0f2fe' : '#38bdf8';
              x.beginPath(); x.moveTo(sx - 6 * ep.scale, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + 6 * ep.scale, ep.groundY); x.closePath(); x.fill();
            }
          }
        } else if (bType === 5) {
          // 달빛 호박 유령: 유령 불꽃 (후열로 날아가는 곡선 불꽃 구체)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 58, W, H);
            const fl = Math.min(1, p * 1.4);
            const fx = hp.sx + (ep.sx - hp.sx) * fl;
            const fy = hp.sy + (ep.sy - hp.sy) * fl - Math.sin(fl * Math.PI) * 58;
            const g = x.createRadialGradient(fx, fy, 4, fx, fy, 30 * ep.scale);
            g.addColorStop(0, '#fff7ed');
            g.addColorStop(0.5, '#fb923c');
            g.addColorStop(1, 'rgba(194, 65, 12, 0)');
            x.fillStyle = g; x.beginPath(); x.arc(fx, fy, 30 * ep.scale, 0, Math.PI * 2); x.fill();
            if (Math.random() < 0.65) addParticle({ kind: 'smoke', x: fx, y: fy, vx: (Math.random() - 0.5) * 28, vy: -35 - Math.random() * 25, gravity: -20, life: 0.35, maxLife: 0.35, r: 6 * ep.scale, color: '#fdba74', glow: true });
          }
        } else if (bType === 6) {
          // 수정 골렘: 결정 지진 (인디고 지진 충격파 + 수정 기둥)
          const r = 36 + p * W * 0.48;
          x.strokeStyle = '#a5b4fc'; x.lineWidth = 8 * (1 - p);
          x.beginPath(); x.ellipse(W * 0.38, H * 0.78, r, r * 0.24, 0, 0, Math.PI * 2); x.stroke();
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 0, W, H);
            for (let k = -2; k <= 2; k++) {
              const sx = ep.sx + k * 15 * ep.scale;
              const sh = (48 + (2 - Math.abs(k)) * 18) * ep.scale * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5);
              x.fillStyle = k % 2 === 0 ? '#e0e7ff' : '#818cf8';
              x.beginPath(); x.moveTo(sx - 7 * ep.scale, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + 7 * ep.scale, ep.groundY); x.closePath(); x.fill();
            }
          }
        } else if (bType === 7) {
          // 불꽃 여우: 여우불 연화 (로즈-크림슨 나선 화염 연꽃)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 54, W, H);
            for (let k = 0; k < 5; k++) {
              const ang = p * 5 + (Math.PI * 2 * k) / 5;
              const rad = (14 + p * 44) * ep.scale;
              const fx = ep.sx + Math.cos(ang) * rad;
              const fy = ep.sy + Math.sin(ang) * rad * 0.65;
              x.fillStyle = k % 2 === 0 ? '#fda4af' : '#f43f5e';
              x.beginPath(); x.arc(fx, fy, 11 * (1 - p * 0.5) * ep.scale, 0, Math.PI * 2); x.fill();
            }
          }
        } else if (bType === 8) {
          // 달빛 나방: 인분 폭풍 (라벤더빛 회오리 + 별빛 가루)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 52, W, H);
            x.strokeStyle = '#d8b4fe'; x.lineWidth = 4 * (1 - p);
            x.beginPath(); x.ellipse(ep.sx, ep.sy, (28 + p * 56) * ep.scale, (14 + p * 26) * ep.scale, p * 2.5, 0, Math.PI * 2); x.stroke();
            if (Math.random() < 0.6) addParticle({ kind: 'star', x: ep.sx + (Math.random() - 0.5) * 64, y: ep.sy + (Math.random() - 0.5) * 44, vx: (Math.random() - 0.5) * 58, vy: -32 - Math.random() * 44, gravity: -10, life: 0.48, maxLife: 0.48, r: 5 * ep.scale, color: '#f3e8ff', glow: true });
          }
        } else if (bType === 9) {
          // 심해 등불물고기: 심해 섬광 (등불 → 후열 관통 시안 광선 + 플래시)
          for (const tg of e.targets) {
            const ep = project(tg.wx, tg.wz, 62, W, H);
            const g = x.createLinearGradient(hp.sx, hp.sy, ep.sx, ep.sy);
            g.addColorStop(0, 'rgba(224, 242, 254, 0.98)');
            g.addColorStop(0.5, 'rgba(56, 189, 248, 0.85)');
            g.addColorStop(1, 'rgba(224, 242, 254, 0.95)');
            x.strokeStyle = g; x.lineWidth = (20 * (1 - p)) * ep.scale; x.lineCap = 'round';
            x.beginPath(); x.moveTo(hp.sx, hp.sy); x.lineTo(ep.sx, ep.sy); x.stroke();
            x.fillStyle = `rgba(224, 242, 254, ${Math.max(0, 0.65 - p)})`;
            x.beginPath(); x.arc(ep.sx, ep.sy, (24 + p * 68) * ep.scale, 0, Math.PI * 2); x.fill();
          }
        }
      }
      x.restore();
      if (e.t >= e.dur) effects.splice(i, 1);
    }

    // 배경 환경 파티클 (은은한 작은 입자로 분리해 스킬 플레어와 구분)
    if (particles.length < 180 && Math.random() < 0.12) {
      const mColor = themeId === 'guardian' ? (Math.random() > 0.35 ? '#7efce8' : '#ffe885')
        : themeId === 'snow' ? '#eefaff'
        : themeId === 'forest' ? '#b8ff9c'
        : themeId === 'citadel' ? '#ffc478'
        : '#fff4a8';
      const ambLife = themeId === 'snow' ? (2.0 + Math.random() * 1.2) : (1.2 + Math.random() * 0.8);
      addParticle({
        kind: 'circle',
        x: Math.random() * W,
        y: themeId === 'snow' ? -8 : H * (0.28 + Math.random() * 0.62),
        vx: (themeId === 'snow' ? -20 : (Math.random() - 0.5) * 14),
        vy: themeId === 'snow' ? (26 + Math.random() * 20) : -(10 + Math.random() * 14),
        gravity: 0,
        drag: 1,
        life: ambLife,
        maxLife: ambLife,
        r: themeId === 'snow' ? (2.0 + Math.random() * 1.8) : (1.4 + Math.random() * 1.4),
        color: mColor,
        glow: false
      });
    }

    // 검기 / 타격 아크 (다중 + 치명타 강화)
    for (let i = slashes.length - 1; i >= 0; i--) {
      const sl = slashes[i];
      sl.t -= dt;
      const p = Math.max(0, sl.t / sl.dur);
      const sp = project(sl.wx, sl.wz, sl.wy, W, H);
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = p;
      x.translate(sp.sx, sp.sy);
      x.rotate(sl.angle);
      if (sl.enemyHit) {
        x.strokeStyle = '#ff9cb0';
        x.lineWidth = 5 * p * sp.scale;
        x.beginPath(); x.arc(0, 0, 28 * sp.scale, -1.6, 0.9); x.stroke();
      } else {
        const r = (sl.crit ? 56 : 42) * sp.scale;
        x.strokeStyle = sl.crit ? '#ffe169' : '#fff6b8';
        x.lineWidth = (sl.crit ? 12 : 8.5) * p * sp.scale;
        x.lineCap = 'round';
        x.beginPath(); x.arc(-8 * sp.scale, 0, r, -2.1, 0.75); x.stroke();
        if (sl.crit) {
          x.strokeStyle = '#fff';
          x.lineWidth = 4.5 * p * sp.scale;
          x.beginPath(); x.arc(-8 * sp.scale, 0, r * 0.92, -1.9, 0.55); x.stroke();
        }
      }
      x.restore();
      if (sl.t <= 0) slashes.splice(i, 1);
    }

    // 고급 파티클 엔진 (성능 상한 적용)
    if (particles.length > 280) particles.splice(0, particles.length - 280);
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { particles.splice(i, 1); continue; }
      const prog = 1 - pt.life / pt.maxLife;
      const alpha = 1 - prog;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      pt.vx *= pt.drag;
      pt.rot += pt.vrot * dt;

      x.save();
      if (pt.glow) x.globalCompositeOperation = 'lighter';
      x.globalAlpha = Math.max(0, alpha);

      if (pt.kind === 'ring') {
        const rad = pt.r + ((pt.rEnd ?? 60) - pt.r) * (1 - Math.pow(1 - prog, 2));
        x.strokeStyle = pt.color;
        x.lineWidth = (pt.lineWidth || 4) * alpha;
        x.beginPath(); x.arc(pt.x, pt.y, rad, 0, Math.PI * 2); x.stroke();
      } else if (pt.kind === 'spark') {
        const len = Math.max(6, Math.hypot(pt.vx, pt.vy) * 0.048);
        const ang = Math.atan2(pt.vy, pt.vx);
        x.strokeStyle = pt.color;
        x.lineWidth = pt.r * 0.72 * alpha;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(pt.x, pt.y);
        x.lineTo(pt.x - Math.cos(ang) * len, pt.y - Math.sin(ang) * len);
        x.stroke();
      } else if (pt.kind === 'star') {
        x.fillStyle = pt.color;
        drawStar(pt.x, pt.y, pt.r * (0.4 + alpha * 0.7));
      } else if (pt.kind === 'flare') {
        const s = pt.r * (0.45 + Math.sin(prog * Math.PI) * 0.85);
        x.translate(pt.x, pt.y);
        x.rotate(pt.rot * 0.25);
        x.fillStyle = pt.color;
        x.beginPath();
        x.moveTo(0, -s * 1.5); x.lineTo(s * 0.32, -s * 0.32);
        x.lineTo(s * 1.5, 0); x.lineTo(s * 0.32, s * 0.32);
        x.lineTo(0, s * 1.5); x.lineTo(-s * 0.32, s * 0.32);
        x.lineTo(-s * 1.5, 0); x.lineTo(-s * 0.32, -s * 0.32);
        x.closePath(); x.fill();
      } else if (pt.kind === 'leaf') {
        const s = pt.r * (0.7 + alpha * 0.4);
        x.translate(pt.x, pt.y);
        x.rotate(pt.rot);
        x.fillStyle = pt.color;
        x.beginPath();
        x.moveTo(0, -s); x.quadraticCurveTo(s * 0.9, 0, 0, s); x.quadraticCurveTo(-s * 0.9, 0, 0, -s);
        x.fill();
      } else if (pt.kind === 'bubble') {
        const s = pt.r * (0.65 + prog * 0.55);
        x.strokeStyle = pt.color;
        x.lineWidth = 1.8;
        x.fillStyle = 'rgba(170, 255, 160, 0.22)';
        x.beginPath(); x.arc(pt.x, pt.y, s, 0, Math.PI * 2); x.fill(); x.stroke();
      } else if (pt.kind === 'shard') {
        x.translate(pt.x, pt.y);
        x.rotate(pt.rot);
        x.fillStyle = pt.color;
        x.beginPath(); x.moveTo(0, -pt.r * 1.4); x.lineTo(pt.r * 0.8, pt.r); x.lineTo(-pt.r * 0.8, pt.r); x.closePath(); x.fill();
      } else if (pt.kind === 'plus') {
        const s = pt.r;
        x.fillStyle = pt.color;
        x.fillRect(pt.x - s * 0.25, pt.y - s, s * 0.5, s * 2);
        x.fillRect(pt.x - s, pt.y - s * 0.25, s * 2, s * 0.5);
      } else if (pt.kind === 'smoke') {
        x.globalAlpha = Math.max(0, alpha * 0.42);
        x.fillStyle = pt.color;
        x.beginPath(); x.arc(pt.x, pt.y, pt.r * (1 + prog * 1.5), 0, Math.PI * 2); x.fill();
      } else {
        x.fillStyle = pt.color;
        x.beginPath(); x.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); x.fill();
      }
      x.restore();
    }

    // 전체 화면 순간 플래시
    if (flashAlpha > 0.005) {
      x.save();
      x.globalAlpha = flashAlpha;
      x.fillStyle = flashColor;
      x.fillRect(-20, -20, W + 40, H + 40);
      x.restore();
      flashAlpha = Math.max(0, flashAlpha - dt * 1.15);
    }

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i]; f.life -= dt;
      const prog = 1 - Math.max(0, f.life / f.maxLife);
      const easeOut = 1 - Math.pow(1 - prog, 2);
      if (f.pill) {
        const rise = easeOut * 18;
        const fp = project(f.wx, f.wz, f.wy + rise, W, H);
        const alpha = prog > 0.7 ? Math.max(0, (1 - prog) / 0.3) : 1;
        const popScale = prog < 0.14 ? (0.72 + (prog / 0.14) * 0.34) : (prog < 0.24 ? (1.06 - ((prog - 0.14) / 0.1) * 0.06) : 1);
        const fontSize = Math.max(11, Math.round(f.sizePx * fp.scale));
        x.save();
        x.globalAlpha = alpha;
        x.translate(fp.sx, fp.sy);
        x.scale(popScale, popScale);
        x.font = `bold ${fontSize}px Jua, sans-serif`;
        const tw = x.measureText(f.text).width;
        const padX = Math.max(8, Math.round(10 * fp.scale));
        const bw = tw + padX * 2;
        const bh = fontSize + Math.max(8, Math.round(10 * fp.scale));
        const br = bh / 2;
        x.beginPath();
        if (x.roundRect) {
          x.roundRect(-bw / 2, -bh / 2, bw, bh, br);
        } else {
          x.rect(-bw / 2, -bh / 2, bw, bh);
        }
        x.fillStyle = 'rgba(26, 16, 40, 0.86)';
        x.fill();
        x.lineWidth = Math.max(1.5, 2 * fp.scale);
        x.strokeStyle = f.color || '#ffe680';
        x.stroke();
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillStyle = '#ffffff';
        x.fillText(f.text, 0, 1);
        x.restore();
      } else {
        const fp = project(f.wx, f.wz, f.wy + easeOut * 48, W, H);
        x.save();
        x.globalAlpha = Math.max(0, f.life / f.maxLife);
        x.font = `bold ${Math.round(f.sizePx * fp.scale)}px Jua, sans-serif`;
        x.textAlign = 'center';
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(42, 24, 58, 0.78)';
        x.strokeText(f.text, fp.sx, fp.sy);
        x.fillStyle = f.color;
        x.fillText(f.text, fp.sx, fp.sy);
        x.restore();
      }
      if (f.life <= 0) floaters.splice(i, 1);
    }
  }

  function loop(now) {
    const rawDt = Math.min(0.04, (now - last) / 1000); last = now;
    const mult = (window.RPG_SPEED2X && typeof window.RPG_SPEED2X.getMult === 'function') ? window.RPG_SPEED2X.getMult() : 1;
    const dt = rawDt * mult;
    const W = c.clientWidth, H = c.clientHeight, t = now / 1000;

    const hTarget = getHeroTargetSlot();
    heroState.wx += (hTarget.wx - heroState.wx) * Math.min(1, dt * 6);
    heroState.wz += (hTarget.wz - heroState.wz) * Math.min(1, dt * 6);
    heroState.recoil *= Math.max(0, 1 - dt * 11);
    if (heroState.lunge > 0) heroState.lunge = Math.max(0, heroState.lunge - dt);
    if (heroState.cast > 0) heroState.cast = Math.max(0, heroState.cast - dt);
    if (heroState.hurt > 0) heroState.hurt = Math.max(0, heroState.hurt - dt);

    for (const a of (partyState.allies || [])) {
      const aSlot = getAllyTargetSlot(a);
      const st = ensureAllyAnim(a.id);
      st.wx += (aSlot.wx - st.wx) * Math.min(1, dt * 6);
      st.wz += (aSlot.wz - st.wz) * Math.min(1, dt * 6);
      st.recoil *= Math.max(0, 1 - dt * 11);
      if (st.lunge > 0) st.lunge = Math.max(0, st.lunge - dt);
      if (st.cast > 0) st.cast = Math.max(0, st.cast - dt);
      if (st.hurt > 0) st.hurt = Math.max(0, st.hurt - dt);
    }
    if (shake > 0) shake = Math.max(0, shake - dt);

    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].life -= dt;
      if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const en = enemies[i];
      en.wx += (en.targetWx - en.wx) * Math.min(1, dt * 5.2);
      en.wz += (en.targetWz - en.wz) * Math.min(1, dt * 5.2);
      en.knock *= Math.max(0, 1 - dt * 10);
      if (en.hurt > 0) en.hurt = Math.max(0, en.hurt - dt);
      if (en.lunge > 0) en.lunge = Math.max(0, en.lunge - dt);
      if (en.dead) {
        en.deathTimer -= dt;
        if (en.deathTimer <= 0) enemies.splice(i, 1);
      }
    }

    x.save();
    if (shake > 0) {
      const mag = shake * 18;
      x.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    x.clearRect(-20, -20, W + 40, H + 40);
    drawBackground(W, H);

    const renderQueue = [{ wz: heroState.wz, draw: () => drawHero(W, H, t) }];
    for (const a of (partyState.allies || [])) {
      const st = ensureAllyAnim(a.id);
      renderQueue.push({ wz: st.wz, draw: () => drawAlly(a, W, H, t) });
    }
    if (pet) renderQueue.push({ wz: Math.min(0.95, heroState.wz + 0.03), draw: () => drawPet(W, H, t) });
    for (const en of enemies) renderQueue.push({ wz: en.wz, draw: () => drawEnemy(en, W, H, t) });
    renderQueue.sort((a, b) => a.wz - b.wz);
    for (const item of renderQueue) item.draw();

    drawEffects(dt, W, H);
    x.restore();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
