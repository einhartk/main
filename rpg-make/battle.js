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
    citadel: loadImg('assets/bg-citadel.jpg')
  };

  const heroImgs = {
    default: loadImg('assets/hero-default.png'),
    sprout: loadImg('assets/hero-sprout.png'),
    strawberry: loadImg('assets/hero-strawberry.png'),
    ocean: loadImg('assets/hero-ocean.png'),
    starlight: loadImg('assets/hero-starlight.png'),
    fox: loadImg('assets/hero-fox.png'),
    sun: loadImg('assets/hero-sun.png')
  };

  const petImgs = {
    leafy: loadImg('assets/pet-leafy.png'),
    puchi: loadImg('assets/pet-puchi.png'),
    drop: loadImg('assets/pet-drop.png'),
    amber: loadImg('assets/pet-amber.png'),
    owl: loadImg('assets/pet-owl.png'),
    dragon: loadImg('assets/pet-dragon.png')
  };

  const monsterImgs = [
    loadImg('assets/monster-slime.png'),
    loadImg('assets/monster-mushroom.png'),
    loadImg('assets/monster-boar.png'),
    loadImg('assets/monster-chestnut.png')
  ];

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

  const heroState = { wx: -0.58, wz: 0.54, lunge: 0, hurt: 0 };
  let enemies = [];
  let targetUid = null;

  let slash = null;
  let shake = 0;
  let last = performance.now();
  let effects = [];
  let particles = [];
  let floaters = [];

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
    const horizonY = H * 0.61;
    const floorSpan = H * 0.30;
    const sy = horizonY + clampedZ * floorSpan;
    const persp = 0.70 + clampedZ * 0.42;
    const sx = W * 0.5 + wx * W * 0.46 * persp;
    const scale = (0.72 + clampedZ * 0.36) * Math.min(1.06, Math.max(0.72, W / 960));
    return { sx, sy: sy - wy * scale, groundY: sy, scale };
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
          type: u.type % monsterImgs.length,
          name: u.name,
          targetWx: slot.wx,
          targetWz: slot.wz
        };
      }
      return {
        uid: u.uid,
        type: u.type % monsterImgs.length,
        name: u.name,
        isBoss: Boolean(u.isBoss),
        hp: u.hp,
        maxHp: u.maxHp,
        dead: Boolean(u.dead),
        slot: u.slot ?? idx,
        wx: slot.wx + 0.55,
        wz: slot.wz,
        targetWx: slot.wx,
        targetWz: slot.wz,
        hurt: 0,
        lunge: 0,
        deathTimer: u.dead ? 0 : 0.45
      };
    });
  }

  function spawnFloater(wx, wz, wy, text, color = '#fff8b5', sizePx = 22) {
    floaters.push({ wx, wz, wy, text, color, sizePx, life: 0.72, maxLife: 0.72 });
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
  addEventListener('themeChange', ({ detail }) => { if (detail && bgImgs[detail]) themeId = detail; });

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
    heroState.lunge = 0.24;
    const hitEnemy = enemies.find(e => e.uid === detail.uid) || enemies.find(e => !e.dead) || enemies[0];
    if (hitEnemy) {
      hitEnemy.hurt = 0.18;
      if (detail.dead) { hitEnemy.dead = true; hitEnemy.deathTimer = 0.42; }
      slash = { wx: hitEnemy.wx, wz: hitEnemy.wz, t: 0.26, dur: 0.26 };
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
    if (en) en.lunge = 0.28;
    heroState.hurt = 0.18;
    const offsetX = (Math.random() - 0.5) * 0.12;
    spawnFloater(
      heroState.wx + offsetX,
      heroState.wz,
      128 + Math.random() * 24,
      `-${detail.damage}`,
      detail.isBoss ? '#ff7c98' : '#ffb8c6',
      detail.isBoss ? 25 : 19
    );
  });

  addEventListener('skillCast', ({ detail }) => {
    const { id, color, heal, hits } = detail;
    const hitList = Array.isArray(hits) ? hits : [];
    const leadTarget = (hitList.length && enemies.find(e => e.uid === hitList[0].uid)) || enemies.find(e => !e.dead) || { wx: 0.30, wz: 0.52 };
    effects.push({
      id,
      color,
      t: 0,
      dur: id === 'meteor' ? 0.92 : 0.65,
      hx: heroState.wx,
      hz: heroState.wz,
      targets: hitList.length
        ? hitList.map(h => {
            const en = enemies.find(e => e.uid === h.uid);
            return en ? { wx: en.wx, wz: en.wz } : { wx: leadTarget.wx, wz: leadTarget.wz };
          })
        : [{ wx: leadTarget.wx, wz: leadTarget.wz }]
    });

    if (id === 'meteor' || id === 'thunder') shake = id === 'meteor' ? 0.36 : 0.22;

    for (const h of hitList) {
      const en = enemies.find(e => e.uid === h.uid);
      if (!en) continue;
      en.hurt = 0.26;
      if (h.dead) { en.dead = true; en.deathTimer = 0.42; }
      spawnFloater(en.wx, en.wz, en.isBoss ? 156 : 118, (h.crit ? 'CRIT! ' : '') + h.damage, color, h.crit ? 26 : 22);
      const p = project(en.wx, en.wz, 68);
      for (let i = 0; i < 11; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 145;
        particles.push({ x: p.sx, y: p.sy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35, life: 0.48 + Math.random() * 0.3, maxLife: 0.78, r: 3.5 + Math.random() * 4.5, color });
      }
    }

    if (heal > 0) {
      const hp = project(heroState.wx, heroState.wz, 54);
      for (let i = 0; i < 14; i++) {
        particles.push({ x: hp.sx + (Math.random() - 0.5) * 80, y: hp.sy + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 28, vy: -55 - Math.random() * 65, life: 0.7 + Math.random() * 0.3, maxLife: 1.0, r: 4 + Math.random() * 4, color: '#7ef5a8' });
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

    const horizonY = H * 0.58;
    const floorGrad = x.createLinearGradient(0, horizonY, 0, H);
    floorGrad.addColorStop(0, 'rgba(18, 28, 56, 0.0)');
    floorGrad.addColorStop(1, 'rgba(14, 22, 46, 0.24)');
    x.fillStyle = floorGrad;
    x.fillRect(0, horizonY, W, H - horizonY);

    x.save();
    x.strokeStyle = 'rgba(255, 255, 255, 0.14)';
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
    drawPad(ALLY_SLOTS[0], 'rgba(120, 210, 255, 0.18)');
    if (pet) drawPad(ALLY_SLOTS[1], 'rgba(120, 245, 195, 0.18)');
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
    const lungeOffset = heroState.lunge > 0 ? Math.sin((heroState.lunge / 0.24) * Math.PI) * 0.11 : 0;
    const p = project(heroState.wx + lungeOffset, heroState.wz, 0, W, H);
    const bob = Math.sin(t * 6.2) * 3 * p.scale;
    const drawSize = 166 * p.scale;
    const img = heroImgs[skin.id] || heroImgs.default;

    x.save();
    x.fillStyle = 'rgba(18, 26, 48, 0.34)';
    x.beginPath(); x.ellipse(p.sx, p.groundY + 2, 42 * p.scale, 10 * p.scale, 0, 0, Math.PI * 2); x.fill();
    x.translate(p.sx, p.groundY + bob + 8 * p.scale);
    if (heroState.hurt > 0) x.filter = 'brightness(1.35) sepia(0.35)';
    if (img && img.complete && img.naturalWidth > 0) {
      x.drawImage(img, -drawSize / 2, -drawSize, drawSize, drawSize);
    }
    x.filter = 'none';
    x.restore();
  }

  function drawPet(W, H, t) {
    if (!pet || !petImgs[pet.id]) return;
    const img = petImgs[pet.id];
    if (!img.complete || !img.naturalWidth) return;
    const slot = ALLY_SLOTS[1];
    const p = project(slot.wx, slot.wz, 0, W, H);
    const hover = Math.sin(t * 4.2 + 0.5) * 7 * p.scale;
    const sizePx = 82 * p.scale;

    x.save();
    x.fillStyle = 'rgba(18, 26, 48, 0.24)';
    x.beginPath(); x.ellipse(p.sx, p.groundY + 1, 22 * p.scale, 6 * p.scale, 0, 0, Math.PI * 2); x.fill();
    x.translate(p.sx, p.groundY - 58 * p.scale + hover);
    x.drawImage(img, -sizePx / 2, -sizePx / 2, sizePx, sizePx);
    x.restore();
  }

  function drawEnemy(en, W, H, t) {
    const img = monsterImgs[en.type % monsterImgs.length];
    const lungeOffset = en.lunge > 0 ? -Math.sin((en.lunge / 0.28) * Math.PI) * 0.12 : 0;
    const p = project(en.wx + lungeOffset, en.wz, 0, W, H);
    const bob = Math.sin(t * (en.isBoss ? 3.8 : 5.2) + en.slot) * (en.isBoss ? 4.5 : 3.5) * p.scale;
    const hitShake = en.hurt > 0 ? Math.sin(t * 95) * 6 * p.scale : 0;
    const baseSize = (en.type === 2 ? 156 : 138) * (en.isBoss ? 1.36 : 1.0);
    const drawSize = baseSize * p.scale;
    const alpha = en.dead ? Math.max(0, en.deathTimer / 0.42) : 1;

    x.save();
    x.globalAlpha = alpha;
    x.fillStyle = 'rgba(18, 26, 48, 0.32)';
    x.beginPath(); x.ellipse(p.sx, p.groundY + 2, (en.isBoss ? 60 : 40) * p.scale, (en.isBoss ? 13 : 9) * p.scale, 0, 0, Math.PI * 2); x.fill();

    x.translate(p.sx + hitShake, p.groundY + bob + 8 * p.scale);
    if (en.isBoss) {
      const pulse = 0.72 + Math.sin(t * 5) * 0.28;
      const aura = x.createRadialGradient(0, -drawSize * 0.46, 10, 0, -drawSize * 0.46, drawSize * 0.62);
      aura.addColorStop(0, `rgba(255,196,70,${0.44 * pulse})`);
      aura.addColorStop(0.65, `rgba(255,64,100,${0.26 * pulse})`);
      aura.addColorStop(1, 'rgba(255,40,80,0)');
      x.fillStyle = aura; x.beginPath(); x.arc(0, -drawSize * 0.46, drawSize * 0.62, 0, Math.PI * 2); x.fill();
    }
    if (img && img.complete && img.naturalWidth > 0) {
      if (en.hurt > 0) x.filter = 'brightness(1.48)';
      x.drawImage(img, -drawSize / 2, -drawSize, drawSize, drawSize);
      x.filter = 'none';
    }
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

  function drawEffects(dt, W, H) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i]; e.t += dt;
      const p = Math.min(1, e.t / e.dur);
      const hp = project(e.hx, e.hz, 66, W, H);
      x.save();

      if (e.id === 'fireball') {
        const tg = e.targets[0] || { wx: 0.3, wz: 0.5 };
        const ep = project(tg.wx, tg.wz, 64, W, H);
        const fx = hp.sx + (ep.sx - hp.sx) * Math.min(1, p * 1.45);
        const fy = hp.sy + (ep.sy - hp.sy) * Math.min(1, p * 1.45) - Math.sin(Math.min(1, p * 1.45) * Math.PI) * 32;
        if (p < 0.7) {
          const grad = x.createRadialGradient(fx, fy, 4, fx, fy, 32 * ep.scale);
          grad.addColorStop(0, '#fff7a8'); grad.addColorStop(0.5, '#ff7b29'); grad.addColorStop(1, 'rgba(255,60,0,0)');
          x.fillStyle = grad; x.beginPath(); x.arc(fx, fy, 32 * ep.scale, 0, Math.PI * 2); x.fill();
        } else {
          const bp = (p - 0.7) / 0.3;
          x.globalAlpha = 1 - bp; x.strokeStyle = '#ff8c42'; x.lineWidth = 9 * (1 - bp);
          x.beginPath(); x.arc(ep.sx, ep.sy, (18 + bp * 88) * ep.scale, 0, Math.PI * 2); x.stroke();
        }
      } else if (e.id === 'wind') {
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 64, W, H);
          x.globalAlpha = 1 - p; x.strokeStyle = '#6cf7cb'; x.lineWidth = 8 * (1 - p * 0.5);
          x.beginPath(); x.arc(ep.sx - 16 + p * 30, ep.sy, (46 + p * 26) * ep.scale, -1.6, 0.9); x.stroke();
        }
      } else if (e.id === 'heal') {
        const gp = project(e.hx, e.hz, 0, W, H);
        x.globalAlpha = 1 - p; x.strokeStyle = '#7dffaf'; x.lineWidth = 6;
        x.beginPath(); x.ellipse(gp.sx, gp.groundY - 4, (40 + p * 54) * gp.scale, (12 + p * 12) * gp.scale, 0, 0, Math.PI * 2); x.stroke();
      } else if (e.id === 'ice') {
        x.globalAlpha = 1 - p; x.fillStyle = '#9fe9ff';
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 0, W, H);
          for (let k = -1; k <= 1; k++) {
            const sx = ep.sx + k * 20 * ep.scale;
            const sh = (48 + (1 - Math.abs(k)) * 26) * ep.scale * Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.5);
            x.beginPath(); x.moveTo(sx - 9 * ep.scale, ep.groundY); x.lineTo(sx, ep.groundY - sh); x.lineTo(sx + 9 * ep.scale, ep.groundY); x.closePath(); x.fill();
          }
        }
      } else if (e.id === 'thunder') {
        x.globalAlpha = 1 - p; x.strokeStyle = '#fff59d'; x.lineWidth = 9 * (1 - p * 0.6);
        for (const tg of e.targets) {
          const ep = project(tg.wx, tg.wz, 36, W, H);
          x.beginPath();
          x.moveTo(ep.sx + 10, 0);
          x.lineTo(ep.sx - 16, ep.sy * 0.34);
          x.lineTo(ep.sx + 18, ep.sy * 0.66);
          x.lineTo(ep.sx - 6, ep.sy);
          x.stroke();
        }
      } else if (e.id === 'meteor') {
        e.targets.forEach((tg, idx) => {
          const ep = project(tg.wx, tg.wz, 56, W, H);
          const delay = idx * 0.08;
          const lp = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
          if (lp <= 0) return;
          const drop = Math.min(1, lp * 1.55);
          const mx = ep.sx - 140 + drop * 140;
          const my = -40 + drop * (ep.sy + 40);
          if (drop < 1) {
            x.strokeStyle = 'rgba(205,165,255,0.75)'; x.lineWidth = 14 * ep.scale;
            x.beginPath(); x.moveTo(mx - 55, my - 65); x.lineTo(mx, my); x.stroke();
            x.fillStyle = '#fff4b8'; x.beginPath(); x.arc(mx, my, 20 * ep.scale, 0, Math.PI * 2); x.fill();
          } else {
            const bp = (lp - 0.64) / 0.36; x.globalAlpha = 1 - bp;
            const grad = x.createRadialGradient(ep.sx, ep.sy, 8, ep.sx, ep.sy, (34 + bp * 96) * ep.scale);
            grad.addColorStop(0, '#fff9d6'); grad.addColorStop(0.45, '#c299ff'); grad.addColorStop(1, 'rgba(120,70,220,0)');
            x.fillStyle = grad; x.beginPath(); x.arc(ep.sx, ep.sy, (34 + bp * 96) * ep.scale, 0, Math.PI * 2); x.fill();
          }
        });
      } else if (e.id === 'blessing') {
        const gp = project(e.hx, e.hz, 0, W, H);
        x.globalAlpha = 1 - p; x.fillStyle = 'rgba(255,232,130,0.25)'; x.fillRect(gp.sx - 54, 0, 108, gp.groundY + 12);
        x.strokeStyle = '#ffe066'; x.lineWidth = 7 * (1 - p);
        x.beginPath(); x.arc(W * 0.52, H * 0.64, 34 + p * W * 0.38, 0, Math.PI * 2); x.stroke();
      }
      x.restore();
      if (e.t >= e.dur) effects.splice(i, 1);
    }

    if (slash) {
      slash.t -= dt;
      const sp = project(slash.wx, slash.wz, 64, W, H);
      x.save();
      x.globalAlpha = Math.max(0, slash.t / slash.dur);
      x.strokeStyle = '#fff3a1';
      x.lineWidth = 8 * sp.scale;
      x.beginPath(); x.arc(sp.sx - 8, sp.sy, 38 * sp.scale, -2.1, 0.7); x.stroke();
      x.restore();
      if (slash.t <= 0) slash = null;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt;
      x.save(); x.globalAlpha = Math.max(0, pt.life / pt.maxLife); x.fillStyle = pt.color;
      x.beginPath(); x.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); x.fill(); x.restore();
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i]; f.life -= dt;
      const prog = 1 - Math.max(0, f.life / f.maxLife);
      const fp = project(f.wx, f.wz, f.wy + prog * 44, W, H);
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
      if (f.life <= 0) floaters.splice(i, 1);
    }
  }

  function loop(now) {
    const dt = Math.min(0.04, (now - last) / 1000); last = now;
    const W = c.clientWidth, H = c.clientHeight, t = now / 1000;

    heroState.wx += (ALLY_SLOTS[0].wx - heroState.wx) * Math.min(1, dt * 6);
    if (heroState.lunge > 0) heroState.lunge = Math.max(0, heroState.lunge - dt);
    if (heroState.hurt > 0) heroState.hurt = Math.max(0, heroState.hurt - dt);
    if (shake > 0) shake = Math.max(0, shake - dt);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const en = enemies[i];
      en.wx += (en.targetWx - en.wx) * Math.min(1, dt * 5.2);
      en.wz += (en.targetWz - en.wz) * Math.min(1, dt * 5.2);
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
    if (pet) renderQueue.push({ wz: ALLY_SLOTS[1].wz, draw: () => drawPet(W, H, t) });
    for (const en of enemies) renderQueue.push({ wz: en.wz, draw: () => drawEnemy(en, W, H, t) });
    renderQueue.sort((a, b) => a.wz - b.wz);
    for (const item of renderQueue) item.draw();

    drawEffects(dt, W, H);
    x.restore();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
