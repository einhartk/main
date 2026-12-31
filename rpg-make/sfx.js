// ===== Web Audio API 경량 효과음(SFX) 모듈 (음량 조절 + 환경설정 연동) =====
(() => {
  const MUTE_KEY = 'rpg-make-sfx-muted';
  const VOL_KEY = 'rpg-make-sfx-volume';
  let ctx = null;
  let muted = false;
  let volume = 0.7;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
    const savedVol = Number(localStorage.getItem(VOL_KEY));
    if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) volume = savedVol;
  } catch {}

  function ensureCtx() {
    if (muted || volume <= 0) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch { return null; }
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch {}
    }
    return ctx;
  }

  // 첫 사용자 상호작용 시 오디오 컨텍스트 자동 언락
  const unlock = () => {
    if (!muted && volume > 0 && (!ctx || ctx.state === 'suspended')) ensureCtx();
  };
  addEventListener('pointerdown', unlock, { passive: true });
  addEventListener('keydown', unlock, { passive: true });

  function tone({ freq = 440, endFreq = null, type = 'sine', dur = 0.1, vol = 0.08, delay = 0 } = {}) {
    const c = ensureCtx();
    if (!c) return;
    const scaled = vol * volume;
    if (scaled <= 0.0005) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaled, now + Math.min(0.012, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function syncSettingsUI() {
    const muteBtn = document.getElementById('sfxMuteToggle');
    const slider = document.getElementById('sfxVolumeRange');
    const pctEl = document.getElementById('sfxVolumeText');
    const pct = Math.round(volume * 100);
    if (muteBtn) {
      muteBtn.textContent = muted ? '🔇 음소거 중' : '🔊 효과음 ON';
      muteBtn.classList.toggle('muted', muted);
    }
    if (slider) slider.value = String(pct);
    if (pctEl) pctEl.textContent = muted ? '0%' : `${pct}%`;
  }

  const SFX = {
    isMuted: () => muted,
    getVolume: () => volume,
    setMuted(val) {
      muted = Boolean(val);
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
      syncSettingsUI();
    },
    setVolume(val) {
      const clamped = Math.max(0, Math.min(1, Number(val) || 0));
      volume = clamped;
      if (volume > 0 && muted) {
        muted = false;
        try { localStorage.setItem(MUTE_KEY, '0'); } catch {}
      }
      try { localStorage.setItem(VOL_KEY, String(volume)); } catch {}
      syncSettingsUI();
    },
    toggle() {
      SFX.setMuted(!muted);
      if (!muted && volume > 0) SFX.reward();
    },
    // 일반 타격
    hit() {
      const jitter = 0.92 + Math.random() * 0.16;
      tone({ freq: 260 * jitter, endFreq: 120 * jitter, type: 'triangle', dur: 0.065, vol: 0.08 });
    },
    // 치명타 타격
    crit() {
      const jitter = 0.96 + Math.random() * 0.08;
      tone({ freq: 520 * jitter, endFreq: 210 * jitter, type: 'triangle', dur: 0.09, vol: 0.105 });
      tone({ freq: 880 * jitter, endFreq: 1240 * jitter, type: 'sine', dur: 0.1, vol: 0.065, delay: 0.02 });
    },
    // 스킬 시전
    skill() {
      tone({ freq: 392, endFreq: 784, type: 'sine', dur: 0.16, vol: 0.08 });
      tone({ freq: 587, endFreq: 1175, type: 'triangle', dur: 0.18, vol: 0.06, delay: 0.03 });
    },
    // 웨이브 처치/골드 드랍
    kill() {
      tone({ freq: 659, endFreq: 988, type: 'sine', dur: 0.09, vol: 0.07 });
    },
    // 강화
    upgrade() {
      tone({ freq: 440, type: 'triangle', dur: 0.07, vol: 0.08 });
      tone({ freq: 659, type: 'triangle', dur: 0.09, vol: 0.08, delay: 0.05 });
    },
    // 보상 수령 (일일퀘·업적·수호신·오프라인)
    reward() {
      tone({ freq: 523.25, type: 'sine', dur: 0.09, vol: 0.09 });
      tone({ freq: 659.25, type: 'sine', dur: 0.09, vol: 0.09, delay: 0.06 });
      tone({ freq: 783.99, type: 'sine', dur: 0.16, vol: 0.1, delay: 0.12 });
    },
    // 뽑기 시작
    gachaOpen() {
      tone({ freq: 300, endFreq: 680, type: 'sine', dur: 0.24, vol: 0.08 });
      tone({ freq: 450, endFreq: 920, type: 'triangle', dur: 0.22, vol: 0.05, delay: 0.04 });
    },
    // 뽑기 결과 공개 (등급별)
    gachaReveal(tier) {
      if (tier === 'miss') {
        tone({ freq: 240, endFreq: 140, type: 'triangle', dur: 0.18, vol: 0.085 });
      } else if (tier === 'legend') {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, i) => {
          tone({ freq: f, type: 'triangle', dur: i === notes.length - 1 ? 0.36 : 0.12, vol: 0.1, delay: i * 0.065 });
          tone({ freq: f * 1.5, type: 'sine', dur: 0.16, vol: 0.045, delay: i * 0.065 + 0.02 });
        });
      } else if (tier === 'epic') {
        [440, 554.37, 659.25, 880].forEach((f, i) => {
          tone({ freq: f, type: 'triangle', dur: i === 3 ? 0.26 : 0.11, vol: 0.085, delay: i * 0.055 });
        });
      } else if (tier === 'rare') {
        [440, 587.33, 783.99].forEach((f, i) => {
          tone({ freq: f, type: 'sine', dur: 0.13, vol: 0.085, delay: i * 0.05 });
        });
      } else {
        tone({ freq: 523.25, type: 'sine', dur: 0.09, vol: 0.08 });
        tone({ freq: 659.25, type: 'sine', dur: 0.11, vol: 0.08, delay: 0.05 });
      }
    }
  };

  window.SFX = SFX;
  document.addEventListener('DOMContentLoaded', () => {
    syncSettingsUI();
    const openBtn = document.getElementById('openSettingsModal');
    const modal = document.getElementById('settingsModal');
    const muteBtn = document.getElementById('sfxMuteToggle');
    const slider = document.getElementById('sfxVolumeRange');
    const testBtn = document.getElementById('sfxTestBtn');

    if (openBtn && modal) {
      openBtn.addEventListener('click', () => {
        syncSettingsUI();
        modal.classList.remove('hidden');
        document.body.classList.add('modal-open');
      });
    }
    if (muteBtn) muteBtn.addEventListener('click', () => SFX.toggle());
    if (slider) {
      slider.addEventListener('input', () => SFX.setVolume(Number(slider.value) / 100));
      slider.addEventListener('change', () => { if (!muted && volume > 0) SFX.crit(); });
    }
    if (testBtn) testBtn.addEventListener('click', () => { if (!muted && volume > 0) SFX.gachaReveal('legend'); else SFX.setMuted(false), SFX.reward(); });
  });
})();
