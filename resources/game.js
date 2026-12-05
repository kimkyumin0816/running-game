(() => {
  'use strict';

  const LOGICAL_W = 960;
  const LOGICAL_H = 500;
  const GROUND_Y = 415;
  const GRAVITY = 2450;
  const JUMP_VELOCITY = -790;
  const DOUBLE_JUMP_VELOCITY = -720;
  const FAST_FALL_GRAVITY_MULT = 2.4;
  const MAX_HP = 100;
  const HP_DRAIN_PER_SEC = 2.6;
  const OBSTACLE_DAMAGE = 25;
  const POTION_HEAL = 12;
  const BIG_POTION_HEAL = 30;

  const STORAGE_KEYS = {
    BEST_SCORE: 'neon_dash_best_score_v1',
    MUTED: 'neon_dash_muted_v1',
    TOTAL_COINS: 'neon_dash_total_coins_v1',
    UNLOCKED_ITEMS: 'neon_dash_unlocked_items_v1',
    EQUIPPED_ITEMS: 'neon_dash_equipped_items_v1',
  };

  const MAX_EQUIP_SLOTS = 2;

  const ITEM_CATALOG = [
    {
      id: 'starter_shield',
      icon: '🛡',
      name: '에너지 배리어',
      desc: '출발 시 충돌을 1회 방어하는 실드를 장착합니다.',
      cost: 0,
    },
    {
      id: 'vital_core',
      icon: '💚',
      name: '활력 코어',
      desc: '최대 체력 +20 증가, 모든 회복 물약 회복량 +3.',
      cost: 0,
    },
    {
      id: 'magnet_boots',
      icon: '🧲',
      name: '자석 부츠',
      desc: '반경 95px 내의 코인을 항상 끌어당깁니다.',
      cost: 0,
    },
    {
      id: 'eco_engine',
      icon: '⚡',
      name: '에코 엔진',
      desc: '시간 경과에 따른 체력 감소 속도를 20% 늦춥니다.',
      cost: 0,
    },
    {
      id: 'air_booster',
      icon: '🪶',
      name: '에어 부스터',
      desc: '공중에서 최대 3단 점프가 가능해집니다.',
      cost: 30,
    },
    {
      id: 'golden_chip',
      icon: '💎',
      name: '황금 칩',
      desc: '코인 점수 +50% 추가, 부스터 지속시간 +1.5초.',
      cost: 50,
    },
  ];

  const BIOMES = [
    {
      name: 'CYBER DUSK',
      skyTop: '#090d24',
      skyBottom: '#1c1847',
      sunTop: '#fb7185',
      sunBottom: '#fbbf24',
      farBuilding: '#13163b',
      midBuilding: '#1a204d',
      trackTop: '#131a3a',
      gridLine: 'rgba(34, 211, 238, 0.25)',
      accent: '#22d3ee',
    },
    {
      name: 'NEON MIDNIGHT',
      skyTop: '#050816',
      skyBottom: '#0f2942',
      sunTop: '#38bdf8',
      sunBottom: '#818cf8',
      farBuilding: '#0b182e',
      midBuilding: '#102442',
      trackTop: '#0b1a2e',
      gridLine: 'rgba(56, 189, 248, 0.28)',
      accent: '#38bdf8',
    },
    {
      name: 'SOLAR FLARE',
      skyTop: '#1a091f',
      skyBottom: '#431434',
      sunTop: '#fde047',
      sunBottom: '#f43f5e',
      farBuilding: '#270d2e',
      midBuilding: '#38133d',
      trackTop: '#240c29',
      gridLine: 'rgba(251, 113, 133, 0.28)',
      accent: '#fb7185',
    },
    {
      name: 'HYPER GRID',
      skyTop: '#061318',
      skyBottom: '#0f3332',
      sunTop: '#34d399',
      sunBottom: '#22d3ee',
      farBuilding: '#092226',
      midBuilding: '#0e3033',
      trackTop: '#092425',
      gridLine: 'rgba(52, 211, 153, 0.28)',
      accent: '#34d399',
    },
  ];

  // DOM References
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const hud = document.getElementById('hud');
  const hudScore = document.getElementById('hud-score');
  const hudBest = document.getElementById('hud-best');
  const hudCoins = document.getElementById('hud-coins');
  const hudSpeed = document.getElementById('hud-speed');
  const comboBadge = document.getElementById('combo-badge');
  const hudCombo = document.getElementById('hud-combo');
  const hudHpPill = document.querySelector('.hp-pill');
  const hudHpFill = document.getElementById('hud-hp-fill');
  const hudHpText = document.getElementById('hud-hp-text');
  const hudEquippedEl = document.getElementById('hud-equipped');
  const activePowersEl = document.getElementById('active-powers');

  const overlayStart = document.getElementById('overlay-start');
  const overlayPause = document.getElementById('overlay-pause');
  const overlayGameover = document.getElementById('overlay-gameover');
  const overlayGear = document.getElementById('overlay-gear');

  const startBestEl = document.getElementById('start-best');
  const startCoinsEl = document.getElementById('start-coins');
  const startEquippedListEl = document.getElementById('start-equipped-list');
  const finalScoreEl = document.getElementById('final-score');
  const finalBestEl = document.getElementById('final-best');
  const finalDistanceEl = document.getElementById('final-distance');
  const finalCoinsEl = document.getElementById('final-coins');
  const newRecordBadge = document.getElementById('new-record-badge');

  const gearCoinsEl = document.getElementById('gear-coins');
  const gearSlotCountEl = document.getElementById('gear-slot-count');
  const gearMessageEl = document.getElementById('gear-message');
  const gearSlotsEl = document.getElementById('gear-slots');
  const gearGridEl = document.getElementById('gear-grid');

  const btnStart = document.getElementById('btn-start');
  const btnOpenGearStart = document.getElementById('btn-open-gear-start');
  const btnOpenGearGameover = document.getElementById('btn-open-gear-gameover');
  const btnCloseGear = document.getElementById('btn-close-gear');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnRestart = document.getElementById('btn-restart');
  const btnPause = document.getElementById('btn-pause');
  const btnSound = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  const btnTouchJump = document.getElementById('btn-touch-jump');
  const btnTouchSlide = document.getElementById('btn-touch-slide');

  // Synthesized Web Audio SFX (no external audio assets required)
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem(STORAGE_KEYS.MUTED) === '1';
      this.updateIcon();
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem(STORAGE_KEYS.MUTED, this.muted ? '1' : '0');
      this.updateIcon();
    }

    updateIcon() {
      soundIcon.textContent = this.muted ? '🔇' : '🔊';
    }

    playTone({ freqStart, freqEnd, duration, type = 'sine', volume = 0.14, delay = 0 }) {
      const audio = this.ensureContext();
      if (!audio) return;

      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    jump(isDouble = false) {
      if (isDouble) {
        this.playTone({ freqStart: 420, freqEnd: 880, duration: 0.14, type: 'triangle', volume: 0.14 });
      } else {
        this.playTone({ freqStart: 270, freqEnd: 560, duration: 0.12, type: 'triangle', volume: 0.14 });
      }
    }

    slide() {
      this.playTone({ freqStart: 260, freqEnd: 110, duration: 0.11, type: 'sawtooth', volume: 0.06 });
    }

    coin(combo = 1) {
      const pitchBoost = Math.min(combo, 12) * 32;
      this.playTone({ freqStart: 740 + pitchBoost, freqEnd: 1120 + pitchBoost, duration: 0.09, type: 'sine', volume: 0.11 });
    }

    powerUp() {
      this.playTone({ freqStart: 523.25, freqEnd: 659.25, duration: 0.09, type: 'triangle', volume: 0.13, delay: 0 });
      this.playTone({ freqStart: 659.25, freqEnd: 987.77, duration: 0.14, type: 'triangle', volume: 0.14, delay: 0.08 });
    }

    heal(isBig = false) {
      this.playTone({ freqStart: 523.25, freqEnd: 783.99, duration: 0.1, type: 'sine', volume: 0.14, delay: 0 });
      this.playTone({ freqStart: 783.99, freqEnd: 1046.5, duration: 0.16, type: 'sine', volume: 0.15, delay: 0.08 });
      if (isBig) {
        this.playTone({ freqStart: 1046.5, freqEnd: 1318.5, duration: 0.22, type: 'triangle', volume: 0.16, delay: 0.16 });
      }
    }

    hit() {
      this.playTone({ freqStart: 220, freqEnd: 75, duration: 0.22, type: 'sawtooth', volume: 0.16 });
    }

    shieldBreak() {
      this.playTone({ freqStart: 520, freqEnd: 140, duration: 0.24, type: 'sawtooth', volume: 0.16 });
    }

    smash() {
      this.playTone({ freqStart: 210, freqEnd: 70, duration: 0.12, type: 'square', volume: 0.11 });
    }

    gameOver() {
      this.playTone({ freqStart: 320, freqEnd: 180, duration: 0.18, type: 'sawtooth', volume: 0.14, delay: 0 });
      this.playTone({ freqStart: 180, freqEnd: 75, duration: 0.34, type: 'sawtooth', volume: 0.16, delay: 0.16 });
    }
  }

  const sfx = new SoundEngine();

  // Utility helpers
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const randRange = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(randRange(min, max + 1));

  function lerpColor(hexA, hexB, t) {
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
    const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
    const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function aabbOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // Configure crisp HiDPI rendering
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Scenery state
  const stars = Array.from({ length: 55 }, () => ({
    x: Math.random() * LOGICAL_W,
    y: Math.random() * (GROUND_Y - 120),
    r: randRange(0.8, 2.2),
    twinkleOffset: Math.random() * Math.PI * 2,
  }));

  function createSkyline(count, minH, maxH, minW, maxW) {
    const buildings = [];
    let x = 0;
    for (let i = 0; i < count; i++) {
      const w = randInt(minW, maxW);
      const h = randInt(minH, maxH);
      buildings.push({
        x,
        w,
        h,
        windows: Math.random() > 0.35,
        spire: Math.random() > 0.72,
      });
      x += w + randInt(6, 20);
    }
    return { buildings, totalWidth: x };
  }

  const farSkyline = createSkyline(22, 70, 175, 45, 90);
  const midSkyline = createSkyline(18, 45, 130, 55, 105);

  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  const defaultUnlocked = ITEM_CATALOG.filter((it) => it.cost === 0).map((it) => it.id);

  // Game State
  const state = {
    mode: 'START', // START | PLAYING | PAUSED | GAMEOVER
    lastTime: 0,
    elapsed: 0,
    baseSpeed: 430,
    speed: 430,
    speedMultiplier: 1,
    distance: 0,
    score: 0,
    bestScore: parseInt(localStorage.getItem(STORAGE_KEYS.BEST_SCORE) || '0', 10) || 0,
    totalCoins: parseInt(localStorage.getItem(STORAGE_KEYS.TOTAL_COINS) || '0', 10) || 0,
    unlockedItems: loadJsonStorage(STORAGE_KEYS.UNLOCKED_ITEMS, defaultUnlocked),
    equippedItems: loadJsonStorage(STORAGE_KEYS.EQUIPPED_ITEMS, []).slice(0, MAX_EQUIP_SLOTS),
    coins: 0,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    gridOffset: 0,
    farOffset: 0,
    midOffset: 0,
    spawnTimer: 0.7,
    bannerText: '',
    bannerTimer: 0,
    lastBiomeIndex: 0,
    hp: MAX_HP,
    maxHp: MAX_HP,
    potionTimer: 10.0,
    bigPotionTimer: 24.0,

    // Active powers
    hasShield: false,
    magnetTimer: 0,
    boostTimer: 0,
    invulnTimer: 0,

    // Entities
    obstacles: [],
    collectibles: [],
    platforms: [],
    particles: [],
    popups: [],
  };

  // Player
  const player = {
    x: 150,
    y: GROUND_Y,
    vy: 0,
    standW: 36,
    standH: 58,
    slideW: 48,
    slideH: 30,
    isGrounded: true,
    isSliding: false,
    jumpCount: 0,
    maxJumps: 2,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    jumpHeld: false,
    slideHeld: false,
    runCycle: 0,
    trail: [],

    reset() {
      this.y = GROUND_Y;
      this.vy = 0;
      this.isGrounded = true;
      this.isSliding = false;
      this.jumpCount = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpHeld = false;
      this.slideHeld = false;
      this.runCycle = 0;
      this.trail = [];
    },

    getHitbox() {
      const w = this.isSliding ? this.slideW : this.standW;
      const h = this.isSliding ? this.slideH : this.standH;
      const pad = 5;
      return {
        x: this.x - w / 2 + pad,
        y: this.y - h + pad,
        w: w - pad * 2,
        h: h - pad * 2,
      };
    },
  };

  // Particle & Popup helpers
  function emitParticles(x, y, color, count, speedRange = [60, 220], angleRange = [0, Math.PI * 2], sizeRange = [2, 5], lifeRange = [0.25, 0.55]) {
    for (let i = 0; i < count; i++) {
      const angle = randRange(angleRange[0], angleRange[1]);
      const spd = randRange(speedRange[0], speedRange[1]);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: randRange(sizeRange[0], sizeRange[1]),
        life: randRange(lifeRange[0], lifeRange[1]),
        maxLife: 0,
        color,
      });
      state.particles[state.particles.length - 1].maxLife = state.particles[state.particles.length - 1].life;
    }
  }

  function addPopup(x, y, text, color = '#fde047') {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 0.75,
      maxLife: 0.75,
    });
  }

  function triggerShake(intensity, duration) {
    state.shakeIntensity = Math.max(state.shakeIntensity, intensity);
    state.shakeTime = Math.max(state.shakeTime, duration);
  }

  // Input actions
  function requestJump() {
    if (state.mode === 'START') {
      startGame();
      return;
    }
    if (state.mode === 'GAMEOVER') {
      startGame();
      return;
    }
    if (state.mode !== 'PLAYING') return;

    player.jumpHeld = true;
    player.jumpBufferTimer = 0.11;
    tryExecuteJump();
  }

  function releaseJump() {
    player.jumpHeld = false;
    // Variable jump height: gently cut upward velocity if released early
    if (player.vy < -280) {
      player.vy *= 0.58;
    }
  }

  function tryExecuteJump() {
    if (player.jumpBufferTimer <= 0) return;

    // Ground or coyote jump
    if (player.isGrounded || player.coyoteTimer > 0) {
      player.vy = JUMP_VELOCITY;
      player.isGrounded = false;
      player.isSliding = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.jumpCount = 1;
      sfx.jump(false);
      emitParticles(player.x, player.y, '#67e8f9', 10, [40, 150], [-Math.PI, 0], [2, 4.5], [0.2, 0.4]);
      return;
    }

    // Double jump
    if (player.jumpCount < player.maxJumps) {
      player.vy = DOUBLE_JUMP_VELOCITY;
      player.isSliding = false;
      player.jumpBufferTimer = 0;
      player.jumpCount += 1;
      sfx.jump(true);
      emitParticles(player.x, player.y - 10, '#f472b6', 14, [70, 200], [0, Math.PI * 2], [2.5, 5], [0.22, 0.45]);
    }
  }

  function setSlide(active) {
    player.slideHeld = active;
    if (state.mode !== 'PLAYING') return;

    if (active) {
      if (player.isGrounded && !player.isSliding) {
        player.isSliding = true;
        sfx.slide();
        emitParticles(player.x - 10, GROUND_Y, '#f43f5e', 6, [40, 120], [-Math.PI, -Math.PI * 0.4], [2, 4]);
      } else if (!player.isGrounded && player.vy < 450) {
        // Fast-fall slam
        player.vy = Math.max(player.vy, 540);
      }
    } else {
      player.isSliding = false;
    }
  }

  // Pattern Generator
  function spawnPattern() {
    const startX = LOGICAL_W + 60;
    const speedFactor = state.speedMultiplier;
    const roll = Math.random();

    // Chance to spawn healing potion or power-up
    const powerRoll = Math.random();
    let bonusSpawned = false;
    const spawnBonus = (x, y) => {
      if (bonusSpawned) return;
      if (state.bigPotionTimer <= 0) {
        bonusSpawned = true;
        state.bigPotionTimer = randRange(26.5, 38.5);
        state.collectibles.push({
          kind: 'potion',
          isBig: true,
          x,
          y,
          r: 22,
          baseY: y,
          phase: Math.random() * Math.PI * 2,
        });
        return;
      }
      if (state.potionTimer <= 0 || (state.hp < 55 && state.potionTimer <= 1.2)) {
        bonusSpawned = true;
        state.potionTimer = state.hp < 55 ? randRange(8.5, 10.5) : randRange(9.5, 11.0);
        state.collectibles.push({
          kind: 'potion',
          isBig: false,
          x,
          y,
          r: 16,
          baseY: y,
          phase: Math.random() * Math.PI * 2,
        });
        return;
      }
      if (powerRoll < 0.095) {
        bonusSpawned = true;
        const types = ['shield', 'magnet', 'boost'];
        const type = types[randInt(0, types.length - 1)];
        state.collectibles.push({
          kind: 'power',
          powerType: type,
          x,
          y,
          r: 16,
          baseY: y,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    if (roll < 0.24) {
      // Pattern 1: Single ground spike + coin arc
      state.obstacles.push({
        type: 'spike',
        x: startX,
        y: GROUND_Y - 48,
        w: 36,
        h: 48,
      });
      for (let i = -2; i <= 2; i++) {
        state.collectibles.push({
          kind: 'coin',
          x: startX + 18 + i * 38,
          y: GROUND_Y - 125 + Math.abs(i) * 18,
          r: 11,
          baseY: GROUND_Y - 125 + Math.abs(i) * 18,
          phase: i * 0.5,
        });
      }
      spawnBonus(startX + 18, GROUND_Y - 180);
      state.spawnTimer = randRange(0.95, 1.35) / Math.pow(speedFactor, 0.55);
    } else if (roll < 0.45) {
      // Pattern 2: Double ground barrier (wider jump)
      state.obstacles.push({
        type: 'barrier',
        x: startX,
        y: GROUND_Y - 52,
        w: 64,
        h: 52,
      });
      for (let i = -1; i <= 1; i++) {
        state.collectibles.push({
          kind: 'coin',
          x: startX + 32 + i * 44,
          y: GROUND_Y - 135 + Math.abs(i) * 14,
          r: 11,
          baseY: GROUND_Y - 135 + Math.abs(i) * 14,
          phase: i * 0.6,
        });
      }
      spawnBonus(startX + 32, GROUND_Y - 175);
      state.spawnTimer = randRange(1.05, 1.45) / Math.pow(speedFactor, 0.55);
    } else if (roll < 0.66) {
      // Pattern 3: High Laser Drone (must slide underneath or double-jump over)
      const droneY = GROUND_Y - 82; // bottom at GROUND_Y - 42 (standing player hits, sliding clears easily)
      state.obstacles.push({
        type: 'drone',
        x: startX,
        y: droneY,
        w: 66,
        h: 40,
        oscillate: state.distance > 350 && Math.random() > 0.5,
        baseY: droneY,
        phase: Math.random() * Math.PI * 2,
      });
      // Ground coin line encouraging slide
      for (let i = 0; i < 4; i++) {
        state.collectibles.push({
          kind: 'coin',
          x: startX - 20 + i * 38,
          y: GROUND_Y - 20,
          r: 11,
          baseY: GROUND_Y - 20,
          phase: i * 0.4,
        });
      }
      spawnBonus(startX + 145, GROUND_Y - 34);
      state.spawnTimer = randRange(1.0, 1.4) / Math.pow(speedFactor, 0.55);
    } else if (roll < 0.84) {
      // Pattern 4: Elevated neon platform + ground spike below
      const platW = 190;
      const platY = GROUND_Y - 108;
      state.platforms.push({
        x: startX,
        y: platY,
        w: platW,
        h: 16,
      });
      state.obstacles.push({
        type: 'spike',
        x: startX + 75,
        y: GROUND_Y - 46,
        w: 38,
        h: 46,
      });
      for (let i = 0; i < 4; i++) {
        state.collectibles.push({
          kind: 'coin',
          x: startX + 26 + i * 44,
          y: platY - 26,
          r: 11,
          baseY: platY - 26,
          phase: i * 0.5,
        });
      }
      spawnBonus(startX + platW / 2, platY - 68);
      state.spawnTimer = randRange(1.2, 1.55) / Math.pow(speedFactor, 0.55);
    } else {
      // Pattern 5: Staggered combo (Ground spike then drone)
      state.obstacles.push({
        type: 'spike',
        x: startX,
        y: GROUND_Y - 46,
        w: 34,
        h: 46,
      });
      const gap = 250 + speedFactor * 40;
      state.obstacles.push({
        type: 'drone',
        x: startX + gap,
        y: GROUND_Y - 84,
        w: 58,
        h: 40,
        oscillate: false,
        baseY: GROUND_Y - 84,
        phase: 0,
      });
      state.collectibles.push({
        kind: 'coin',
        x: startX + 17,
        y: GROUND_Y - 118,
        r: 11,
        baseY: GROUND_Y - 118,
        phase: 0,
      });
      for (let i = 0; i < 3; i++) {
        state.collectibles.push({
          kind: 'coin',
          x: startX + gap - 10 + i * 36,
          y: GROUND_Y - 20,
          r: 11,
          baseY: GROUND_Y - 20,
          phase: i * 0.4,
        });
      }
      spawnBonus(startX + gap + 120, GROUND_Y - 34);
      state.spawnTimer = randRange(1.45, 1.85) / Math.pow(speedFactor, 0.55);
    }
  }

  // Item Loadout & Equipment Helpers
  function hasEquipped(itemId) {
    return state.equippedItems.includes(itemId);
  }

  function getItemById(itemId) {
    return ITEM_CATALOG.find((it) => it.id === itemId);
  }

  function saveLoadout() {
    localStorage.setItem(STORAGE_KEYS.TOTAL_COINS, String(state.totalCoins));
    localStorage.setItem(STORAGE_KEYS.UNLOCKED_ITEMS, JSON.stringify(state.unlockedItems));
    localStorage.setItem(STORAGE_KEYS.EQUIPPED_ITEMS, JSON.stringify(state.equippedItems));
  }

  function renderEquippedPreviews() {
    startCoinsEl.textContent = state.totalCoins.toLocaleString();
    if (state.equippedItems.length === 0) {
      startEquippedListEl.innerHTML = '<span class="equipped-chip empty">장착된 아이템 없음 (최대 2개)</span>';
    } else {
      startEquippedListEl.innerHTML = state.equippedItems
        .map((id) => {
          const item = getItemById(id);
          return item ? `<span class="equipped-chip">${item.icon} ${item.name}</span>` : '';
        })
        .join('');
    }

    hudEquippedEl.innerHTML = state.equippedItems
      .map((id) => {
        const item = getItemById(id);
        return item ? `<span class="hud-gear-badge" title="${item.name}: ${item.desc}">${item.icon}</span>` : '';
      })
      .join('');
  }

  function renderGearUI(messageText = '최대 2개까지 장착할 수 있습니다.', messageKind = '') {
    gearCoinsEl.textContent = state.totalCoins.toLocaleString();
    gearSlotCountEl.textContent = String(state.equippedItems.length);
    gearMessageEl.textContent = messageText;
    gearMessageEl.className = `gear-message${messageKind ? ` ${messageKind}` : ''}`;

    const slotHtml = [];
    for (let i = 0; i < MAX_EQUIP_SLOTS; i++) {
      const id = state.equippedItems[i];
      const item = id ? getItemById(id) : null;
      if (item) {
        slotHtml.push(
          `<button type="button" class="gear-slot-btn filled" data-unequip-id="${item.id}">
            <span>${item.icon} ${item.name}</span>
            <span class="gear-slot-remove">해제 ✕</span>
          </button>`
        );
      } else {
        slotHtml.push(`<div class="gear-slot-btn">빈 슬롯 ${i + 1}</div>`);
      }
    }
    gearSlotsEl.innerHTML = slotHtml.join('');

    gearGridEl.innerHTML = ITEM_CATALOG.map((item) => {
      const unlocked = state.unlockedItems.includes(item.id);
      const equipped = hasEquipped(item.id);
      const canAfford = state.totalCoins >= item.cost;

      let btnClass = 'equip';
      let btnLabel = '장착하기';
      let disabledAttr = '';

      if (!unlocked) {
        btnClass = 'unlock';
        btnLabel = `해금 (${item.cost} 코인)`;
        if (!canAfford) disabledAttr = 'disabled';
      } else if (equipped) {
        btnClass = 'equipped';
        btnLabel = '장착 해제';
      }

      return `
        <div class="gear-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}">
          <div class="gear-item-top">
            <div class="gear-icon">${item.icon}</div>
            <div class="gear-meta">
              <div class="gear-name">${item.name}</div>
              <div class="gear-desc">${item.desc}</div>
            </div>
          </div>
          <button type="button" class="gear-action-btn ${btnClass}" data-item-id="${item.id}" ${disabledAttr}>
            ${btnLabel}
          </button>
        </div>
      `;
    }).join('');
  }

  function openGearModal() {
    renderGearUI();
    overlayGear.classList.remove('hidden');
  }

  function closeGearModal() {
    overlayGear.classList.add('hidden');
    renderEquippedPreviews();
  }

  function handleGearAction(itemId) {
    const item = getItemById(itemId);
    if (!item) return;

    const unlocked = state.unlockedItems.includes(itemId);
    if (!unlocked) {
      if (state.totalCoins < item.cost) {
        renderGearUI(`코인이 부족합니다 (${item.cost} 코인 필요).`, 'warn');
        return;
      }
      state.totalCoins -= item.cost;
      state.unlockedItems.push(itemId);
      sfx.powerUp();
      if (state.equippedItems.length < MAX_EQUIP_SLOTS) {
        state.equippedItems.push(itemId);
      }
      saveLoadout();
      renderEquippedPreviews();
      renderGearUI(`${item.name} 해금 완료!`, 'ok');
      return;
    }

    if (hasEquipped(itemId)) {
      state.equippedItems = state.equippedItems.filter((id) => id !== itemId);
      sfx.slide();
      saveLoadout();
      renderEquippedPreviews();
      renderGearUI(`${item.name} 장착을 해제했습니다.`);
      return;
    }

    if (state.equippedItems.length >= MAX_EQUIP_SLOTS) {
      renderGearUI('슬롯이 가득 찼습니다! 장착 중인 아이템을 먼저 해제하세요.', 'warn');
      return;
    }

    state.equippedItems.push(itemId);
    sfx.coin(2);
    saveLoadout();
    renderEquippedPreviews();
    renderGearUI(`${item.name} 장착 완료!`, 'ok');
  }

  // Game Lifecycle
  function startGame() {
    sfx.ensureContext();
    overlayGear.classList.add('hidden');
    state.mode = 'PLAYING';
    state.elapsed = 0;
    state.baseSpeed = 430;
    state.speed = 430;
    state.speedMultiplier = 1;
    state.distance = 0;
    state.score = 0;
    state.coins = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.maxCombo = 0;
    state.shakeTime = 0;
    state.shakeIntensity = 0;
    state.spawnTimer = 0.65;
    state.bannerText = 'STAGE 1 · CYBER DUSK';
    state.bannerTimer = 2.0;
    state.lastBiomeIndex = 0;
    state.maxHp = MAX_HP + (hasEquipped('vital_core') ? 20 : 0);
    state.hp = state.maxHp;
    state.potionTimer = 10.0;
    state.bigPotionTimer = 24.0;

    state.hasShield = hasEquipped('starter_shield');
    state.magnetTimer = 0;
    state.boostTimer = 0;
    state.invulnTimer = 0;

    state.obstacles = [];
    state.collectibles = [];
    state.platforms = [];
    state.particles = [];
    state.popups = [];

    player.reset();
    player.maxJumps = hasEquipped('air_booster') ? 3 : 2;
    renderEquippedPreviews();

    overlayStart.classList.add('hidden');
    overlayPause.classList.add('hidden');
    overlayGameover.classList.add('hidden');
    hud.classList.remove('hidden');
    btnPause.disabled = false;
    updateHUD();
  }

  function pauseGame() {
    if (state.mode !== 'PLAYING') return;
    state.mode = 'PAUSED';
    overlayPause.classList.remove('hidden');
  }

  function resumeGame() {
    if (state.mode !== 'PAUSED') return;
    state.mode = 'PLAYING';
    state.lastTime = performance.now();
    overlayPause.classList.add('hidden');
  }

  function endGame() {
    state.mode = 'GAMEOVER';
    btnPause.disabled = true;
    sfx.gameOver();
    triggerShake(12, 0.35);
    emitParticles(player.x, player.y - 24, '#f43f5e', 28, [80, 320], [0, Math.PI * 2], [3, 7], [0.35, 0.8]);

    const finalScore = Math.floor(state.score);
    const isNewRecord = finalScore > state.bestScore;
    if (isNewRecord) {
      state.bestScore = finalScore;
      localStorage.setItem(STORAGE_KEYS.BEST_SCORE, String(state.bestScore));
    }

    state.totalCoins += state.coins;
    saveLoadout();
    renderEquippedPreviews();

    finalScoreEl.textContent = finalScore.toLocaleString();
    finalBestEl.textContent = state.bestScore.toLocaleString();
    finalDistanceEl.textContent = `${Math.floor(state.distance)}m`;
    finalCoinsEl.textContent = state.coins.toLocaleString();
    newRecordBadge.classList.toggle('hidden', !isNewRecord);
    startBestEl.textContent = state.bestScore.toLocaleString();

    overlayGameover.classList.remove('hidden');
    updateHUD();
  }

  // HUD Sync
  function updateHUD() {
    hudScore.textContent = Math.floor(state.score).toLocaleString();
    hudBest.textContent = Math.max(state.bestScore, Math.floor(state.score)).toLocaleString();
    hudCoins.textContent = state.coins.toLocaleString();
    hudSpeed.textContent = `${state.speedMultiplier.toFixed(1)}x`;

    const hpPct = clamp((state.hp / state.maxHp) * 100, 0, 100);
    hudHpFill.style.width = `${hpPct}%`;
    hudHpText.textContent = String(Math.ceil(state.hp));
    hudHpPill.classList.toggle('low', state.hp <= 30);
    hudHpPill.classList.toggle('medium', state.hp > 30 && state.hp <= 55);

    const mult = getComboMultiplier();
    if (state.combo >= 3) {
      comboBadge.classList.remove('hidden');
      hudCombo.textContent = `x${mult} (${state.combo})`;
    } else {
      comboBadge.classList.add('hidden');
    }

    const chips = [];
    if (state.hasShield) {
      chips.push('<span class="power-chip shield">🛡 실드 활성</span>');
    }
    if (state.magnetTimer > 0) {
      chips.push(`<span class="power-chip magnet">🧲 자석 ${state.magnetTimer.toFixed(1)}s</span>`);
    }
    if (state.boostTimer > 0) {
      chips.push(`<span class="power-chip boost">⚡ 부스터 ${state.boostTimer.toFixed(1)}s</span>`);
    }
    activePowersEl.innerHTML = chips.join('');
  }

  function getComboMultiplier() {
    if (state.combo >= 15) return 5;
    if (state.combo >= 9) return 3;
    if (state.combo >= 3) return 2;
    return 1;
  }

  // Update Loop
  function update(dt) {
    if (state.mode !== 'PLAYING') {
      // Ambient idle animation on start screen
      if (state.mode === 'START') {
        state.elapsed += dt;
        state.gridOffset = (state.gridOffset + 140 * dt) % 60;
        state.farOffset = (state.farOffset + 25 * dt) % farSkyline.totalWidth;
        state.midOffset = (state.midOffset + 55 * dt) % midSkyline.totalWidth;
        player.runCycle += dt * 9;
      }
      return;
    }

    state.elapsed += dt;

    // Continuous HP drain over time
    const drainRate = HP_DRAIN_PER_SEC * (hasEquipped('eco_engine') ? 0.8 : 1);
    state.hp = Math.max(0, state.hp - drainRate * dt);
    if (state.hp <= 0) {
      endGame();
      return;
    }

    // Power-up & potion timers
    if (state.potionTimer > 0) state.potionTimer = Math.max(0, state.potionTimer - dt);
    if (state.bigPotionTimer > 0) state.bigPotionTimer = Math.max(0, state.bigPotionTimer - dt);

    // Speed progression
    state.speedMultiplier = clamp(1 + state.distance / 1100, 1, 2.35);
    const boostMult = state.boostTimer > 0 ? 1.65 : 1;
    state.speed = state.baseSpeed * state.speedMultiplier * boostMult;

    // Distance & score
    const distDelta = (state.speed * dt) / 28;
    state.distance += distDelta;
    state.score += distDelta * 10 * (state.boostTimer > 0 ? 2 : 1);

    // Biome transition banner every 450m
    const biomeIdx = Math.floor(state.distance / 450) % BIOMES.length;
    if (biomeIdx !== state.lastBiomeIndex) {
      state.lastBiomeIndex = biomeIdx;
      state.bannerText = `STAGE ${Math.floor(state.distance / 450) + 1} · ${BIOMES[biomeIdx].name}`;
      state.bannerTimer = 2.2;
    }
    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    }

    // Power-up timers
    if (state.magnetTimer > 0) state.magnetTimer = Math.max(0, state.magnetTimer - dt);
    if (state.boostTimer > 0) {
      state.boostTimer = Math.max(0, state.boostTimer - dt);
      if (Math.random() < 0.7) {
        emitParticles(player.x - 16, player.y - randRange(10, 45), '#fbbf24', 1, [80, 180], [Math.PI * 0.85, Math.PI * 1.15], [2, 5], [0.18, 0.35]);
      }
    }
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
      }
    }

    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      if (state.shakeTime === 0) state.shakeIntensity = 0;
    }

    // Parallax offsets
    state.gridOffset = (state.gridOffset + state.speed * dt) % 60;
    state.farOffset = (state.farOffset + state.speed * 0.14 * dt) % farSkyline.totalWidth;
    state.midOffset = (state.midOffset + state.speed * 0.32 * dt) % midSkyline.totalWidth;

    // Player timers
    if (player.coyoteTimer > 0) player.coyoteTimer -= dt;
    if (player.jumpBufferTimer > 0) {
      player.jumpBufferTimer -= dt;
      tryExecuteJump();
    }

    // Player physics
    const prevY = player.y;
    const gravityScale = !player.isGrounded && player.slideHeld ? FAST_FALL_GRAVITY_MULT : 1;
    player.vy += GRAVITY * gravityScale * dt;
    player.y += player.vy * dt;

    // Platform & ground landing
    let landed = false;
    if (player.vy >= 0) {
      for (const p of state.platforms) {
        const withinX = player.x + 14 > p.x && player.x - 14 < p.x + p.w;
        if (withinX && prevY <= p.y + 6 && player.y >= p.y) {
          player.y = p.y;
          player.vy = 0;
          landed = true;
          break;
        }
      }
    }

    if (!landed && player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      landed = true;
    }

    if (landed) {
      if (!player.isGrounded) {
        emitParticles(player.x, player.y, '#22d3ee', 7, [40, 130], [-Math.PI, 0], [2, 4], [0.15, 0.32]);
      }
      player.isGrounded = true;
      player.jumpCount = 0;
      player.coyoteTimer = 0.085;
      if (player.slideHeld && !player.isSliding) {
        player.isSliding = true;
        sfx.slide();
      }
    } else {
      if (player.isGrounded) {
        player.coyoteTimer = 0.085;
      }
      player.isGrounded = false;
      if (!player.slideHeld) {
        player.isSliding = false;
      }
    }

    // Run cycle & trail
    player.runCycle += dt * (11 * state.speedMultiplier * (state.boostTimer > 0 ? 1.35 : 1));
    if (player.isGrounded && !player.isSliding && Math.random() < 0.35) {
      emitParticles(player.x - 10, player.y, 'rgba(103, 232, 249, 0.7)', 1, [30, 80], [-Math.PI, -Math.PI * 0.7], [1.5, 3], [0.15, 0.28]);
    }

    player.trail.unshift({ x: player.x, y: player.y - (player.isSliding ? 14 : 28), alpha: 0.65 });
    for (let i = player.trail.length - 1; i >= 0; i--) {
      player.trail[i].x -= state.speed * dt;
      player.trail[i].alpha -= dt * 3.2;
      if (player.trail[i].alpha <= 0) {
        player.trail.splice(i, 1);
      }
    }

    // Spawn obstacles
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnPattern();
    }

    // Move platforms
    for (let i = state.platforms.length - 1; i >= 0; i--) {
      const p = state.platforms[i];
      p.x -= state.speed * dt;
      if (p.x + p.w < -80) state.platforms.splice(i, 1);
    }

    // Move & check obstacles
    const pBox = player.getHitbox();
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const ob = state.obstacles[i];
      ob.x -= state.speed * dt;
      if (ob.oscillate) {
        ob.phase += dt * 4.5;
        ob.y = ob.baseY + Math.sin(ob.phase) * 20;
      }

      if (ob.x + ob.w < -80) {
        state.obstacles.splice(i, 1);
        continue;
      }

      const obBox = {
        x: ob.x + 5,
        y: ob.y + 5,
        w: ob.w - 10,
        h: ob.h - 10,
      };

      if (aabbOverlap(pBox, obBox)) {
        if (state.boostTimer > 0) {
          // Smash obstacle during boost
          sfx.smash();
          triggerShake(6, 0.14);
          state.score += 120;
          addPopup(ob.x, ob.y, '+120 SMASH!', '#fbbf24');
          emitParticles(ob.x + ob.w / 2, ob.y + ob.h / 2, '#fb7185', 16, [80, 260], [0, Math.PI * 2], [2.5, 6], [0.25, 0.55]);
          state.obstacles.splice(i, 1);
        } else if (state.invulnTimer > 0) {
          // Ignore while invulnerable
        } else if (state.hasShield) {
          state.hasShield = false;
          state.invulnTimer = 1.1;
          sfx.shieldBreak();
          triggerShake(9, 0.22);
          addPopup(player.x, player.y - 68, '실드 방어!', '#38bdf8');
          emitParticles(player.x, player.y - 28, '#38bdf8', 22, [90, 280], [0, Math.PI * 2], [2.5, 6], [0.25, 0.55]);
          state.obstacles.splice(i, 1);
        } else {
          state.hp = Math.max(0, state.hp - OBSTACLE_DAMAGE);
          state.combo = 0;
          state.comboTimer = 0;
          state.obstacles.splice(i, 1);

          if (state.hp <= 0) {
            endGame();
            return;
          }

          state.invulnTimer = 1.05;
          sfx.hit();
          triggerShake(9, 0.22);
          addPopup(player.x, player.y - 68, `-${OBSTACLE_DAMAGE} HP`, '#fb7185');
          emitParticles(player.x, player.y - 28, '#f43f5e', 18, [80, 260], [0, Math.PI * 2], [2.5, 5.5], [0.22, 0.5]);
        }
      }
    }

    // Move & check collectibles
    const playerCenterX = player.x;
    const playerCenterY = player.y - (player.isSliding ? 15 : 28);
    for (let i = state.collectibles.length - 1; i >= 0; i--) {
      const c = state.collectibles[i];
      c.x -= state.speed * dt;
      c.phase += dt * 5;
      c.y = c.baseY + Math.sin(c.phase) * 5;

      // Magnet pull (power-up or passive Magnet Boots gear)
      if (c.kind === 'coin' && (state.magnetTimer > 0 || hasEquipped('magnet_boots'))) {
        const dx = playerCenterX - c.x;
        const dy = playerCenterY - c.y;
        const dist = Math.hypot(dx, dy);
        const radius = state.magnetTimer > 0 ? 270 : 95;
        const pullSpeed = state.magnetTimer > 0 ? 620 : 340;
        if (dist < radius && dist > 1) {
          const pull = pullSpeed * dt;
          c.x += (dx / dist) * pull;
          c.baseY += (dy / dist) * pull;
          c.y = c.baseY;
        }
      }

      if (c.x + c.r < -60) {
        state.collectibles.splice(i, 1);
        continue;
      }

      const cBox = {
        x: c.x - c.r,
        y: c.y - c.r,
        w: c.r * 2,
        h: c.r * 2,
      };

      if (aabbOverlap(pBox, cBox)) {
        if (c.kind === 'coin') {
          state.coins += 1;
          state.combo += 1;
          state.comboTimer = 2.6;
          state.maxCombo = Math.max(state.maxCombo, state.combo);
          const mult = getComboMultiplier();
          const coinBonus = hasEquipped('golden_chip') ? 1.5 : 1;
          const pts = Math.round(25 * mult * coinBonus);
          state.score += pts;
          sfx.coin(state.combo);
          addPopup(c.x, c.y - 10, mult > 1 ? `+${pts} x${mult}` : `+${pts}`, '#fde047');
          emitParticles(c.x, c.y, '#fbbf24', 8, [50, 160], [0, Math.PI * 2], [2, 4], [0.2, 0.4]);
        } else if (c.kind === 'potion') {
          const healAmount = (c.isBig ? BIG_POTION_HEAL : POTION_HEAL) + (hasEquipped('vital_core') ? 3 : 0);
          const prevHp = state.hp;
          state.hp = Math.min(state.maxHp, state.hp + healAmount);
          const gained = Math.round(state.hp - prevHp);
          sfx.heal(Boolean(c.isBig));
          const label = c.isBig
            ? (gained > 0 ? `거대 물약 +${gained} HP!` : '거대 물약 HP MAX!')
            : (gained > 0 ? `+${gained} HP` : 'HP MAX!');
          addPopup(c.x, c.y - 12, label, c.isBig ? '#fde047' : '#4ade80');
          emitParticles(c.x, c.y, c.isBig ? '#fde047' : '#4ade80', c.isBig ? 24 : 16, [60, 220]);
        } else {
          sfx.powerUp();
          if (c.powerType === 'shield') {
            state.hasShield = true;
            addPopup(c.x, c.y - 12, '🛡 실드 획득!', '#38bdf8');
            emitParticles(c.x, c.y, '#38bdf8', 16, [70, 220]);
          } else if (c.powerType === 'magnet') {
            state.magnetTimer = 8.0;
            addPopup(c.x, c.y - 12, '🧲 자석 8초!', '#c084fc');
            emitParticles(c.x, c.y, '#c084fc', 16, [70, 220]);
          } else if (c.powerType === 'boost') {
            state.boostTimer = 4.0 + (hasEquipped('golden_chip') ? 1.5 : 0);
            addPopup(c.x, c.y - 12, '⚡ 하이퍼 부스트!', '#fbbf24');
            emitParticles(c.x, c.y, '#fbbf24', 18, [80, 250]);
          }
        }
        state.collectibles.splice(i, 1);
      }
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Update popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    updateHUD();
  }

  // Rendering Helpers
  function getActiveBiome() {
    const progress = state.distance / 450;
    const idx = Math.floor(progress) % BIOMES.length;
    const nextIdx = (idx + 1) % BIOMES.length;
    const frac = progress - Math.floor(progress);
    const blend = frac > 0.85 ? (frac - 0.85) / 0.15 : 0;

    const a = BIOMES[idx];
    const b = BIOMES[nextIdx];
    if (blend === 0) return a;

    return {
      skyTop: lerpColor(a.skyTop, b.skyTop, blend),
      skyBottom: lerpColor(a.skyBottom, b.skyBottom, blend),
      sunTop: lerpColor(a.sunTop, b.sunTop, blend),
      sunBottom: lerpColor(a.sunBottom, b.sunBottom, blend),
      farBuilding: lerpColor(a.farBuilding, b.farBuilding, blend),
      midBuilding: lerpColor(a.midBuilding, b.midBuilding, blend),
      trackTop: lerpColor(a.trackTop, b.trackTop, blend),
      gridLine: a.gridLine,
      accent: lerpColor(a.accent, b.accent, blend),
    };
  }

  function drawSkyline(skyline, offset, color, alphaWindows) {
    for (let pass = 0; pass < 2; pass++) {
      const baseOffset = pass * skyline.totalWidth - offset;
      for (const b of skyline.buildings) {
        const bx = baseOffset + b.x;
        if (bx + b.w < -20 || bx > LOGICAL_W + 20) continue;
        const by = GROUND_Y - b.h;
        ctx.fillStyle = color;
        ctx.fillRect(bx, by, b.w, b.h);

        if (b.spire) {
          ctx.fillRect(bx + b.w * 0.46, by - 18, 4, 18);
        }
        if (b.windows) {
          ctx.fillStyle = `rgba(103, 232, 249, ${alphaWindows})`;
          for (let wy = by + 12; wy < GROUND_Y - 14; wy += 16) {
            for (let wx = bx + 8; wx < bx + b.w - 10; wx += 14) {
              ctx.fillRect(wx, wy, 6, 8);
            }
          }
        }
      }
    }
  }

  function render() {
    const biome = getActiveBiome();

    ctx.save();
    if (state.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * state.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * state.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, biome.skyTop);
    skyGrad.addColorStop(1, biome.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // 2. Stars
    for (const s of stars) {
      const alpha = 0.35 + 0.45 * Math.sin(state.elapsed * 2.4 + s.twinkleOffset);
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Synth Sun
    const sunX = LOGICAL_W * 0.74;
    const sunY = GROUND_Y - 125;
    const sunR = 84;
    const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
    sunGrad.addColorStop(0, biome.sunTop);
    sunGrad.addColorStop(1, biome.sunBottom);
    ctx.save();
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sunGrad;
    ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
    // Horizontal synth stripes
    ctx.fillStyle = biome.skyBottom;
    for (let sy = sunY + 12; sy < sunY + sunR; sy += 14) {
      ctx.fillRect(sunX - sunR, sy, sunR * 2, 4);
    }
    ctx.restore();

    // 4. Parallax skylines
    drawSkyline(farSkyline, state.farOffset, biome.farBuilding, 0.08);
    drawSkyline(midSkyline, state.midOffset, biome.midBuilding, 0.16);

    // 5. Speed lines during boost or high speed
    if (state.mode === 'PLAYING' && (state.boostTimer > 0 || state.speedMultiplier > 1.5)) {
      const count = state.boostTimer > 0 ? 14 : 6;
      ctx.strokeStyle = state.boostTimer > 0 ? 'rgba(251, 191, 36, 0.35)' : 'rgba(103, 232, 249, 0.18)';
      ctx.lineWidth = 2;
      for (let i = 0; i < count; i++) {
        const lx = ((i * 197 + state.elapsed * 1400) % (LOGICAL_W + 160)) - 160;
        const ly = 50 + ((i * 73) % (GROUND_Y - 80));
        ctx.beginPath();
        ctx.moveTo(LOGICAL_W - lx, ly);
        ctx.lineTo(LOGICAL_W - lx - (state.boostTimer > 0 ? 95 : 50), ly);
        ctx.stroke();
      }
    }

    // 6. Ground & perspective neon grid
    ctx.fillStyle = biome.trackTop;
    ctx.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);

    ctx.strokeStyle = biome.gridLine;
    ctx.lineWidth = 1.5;
    for (let gy = GROUND_Y + 18; gy < LOGICAL_H; gy += 22) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(LOGICAL_W, gy);
      ctx.stroke();
    }
    for (let gx = -state.gridOffset; gx < LOGICAL_W + 120; gx += 60) {
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y);
      ctx.lineTo(gx - 55, LOGICAL_H);
      ctx.stroke();
    }

    // Neon horizon line
    ctx.strokeStyle = biome.accent;
    ctx.lineWidth = 3;
    ctx.shadowColor = biome.accent;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(LOGICAL_W, GROUND_Y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 7. Platforms
    for (const p of state.platforms) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(p.x + 4, p.y + 3, p.w - 8, 4);
    }

    // 8. Obstacles
    for (const ob of state.obstacles) {
      if (ob.type === 'spike') {
        ctx.save();
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#be123c';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ob.x, ob.y + ob.h);
        ctx.lineTo(ob.x + ob.w * 0.5, ob.y);
        ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (ob.type === 'barrier') {
        ctx.save();
        ctx.shadowColor = '#fb7185';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#881337';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 6);
        ctx.fill();
        ctx.stroke();
        // Hazard stripes
        ctx.fillStyle = '#fda4af';
        for (let sx = ob.x + 10; sx < ob.x + ob.w - 10; sx += 18) {
          ctx.fillRect(sx, ob.y + 8, 6, ob.h - 16);
        }
        ctx.restore();
      } else if (ob.type === 'drone') {
        ctx.save();
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#3b0764';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 12);
        ctx.fill();
        ctx.stroke();
        // Glowing core eye
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(ob.x + 18, ob.y + ob.h / 2, 6, 0, Math.PI * 2);
        ctx.fill();
        // Thruster bar
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(ob.x + 30, ob.y + ob.h / 2 - 3, ob.w - 40, 6);
        ctx.restore();
      }
    }

    // 9. Collectibles
    for (const c of state.collectibles) {
      ctx.save();
      if (c.kind === 'coin') {
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(c.x - 2, c.y - 2, c.r * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.kind === 'potion') {
        const isBig = Boolean(c.isBig);
        ctx.shadowColor = isBig ? '#fde047' : '#4ade80';
        ctx.shadowBlur = isBig ? 24 : 18;
        if (isBig) {
          // Outer golden aura ring
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(c.x, c.y + 2, c.r + 4 + Math.sin(state.elapsed * 7) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Flask body
        ctx.fillStyle = isBig ? 'rgba(6, 95, 70, 0.96)' : 'rgba(6, 78, 59, 0.92)';
        ctx.strokeStyle = isBig ? '#fde047' : '#4ade80';
        ctx.lineWidth = isBig ? 3 : 2.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y + 3, c.r * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Flask neck & cork
        const neckW = isBig ? 11 : 8;
        const corkW = isBig ? 16 : 12;
        ctx.fillStyle = isBig ? '#fde68a' : '#86efac';
        ctx.fillRect(c.x - neckW / 2, c.y - c.r - 1, neckW, isBig ? 8 : 6);
        ctx.fillStyle = isBig ? '#fef08a' : '#bbf7d0';
        ctx.fillRect(c.x - corkW / 2, c.y - c.r - 4, corkW, isBig ? 4 : 3);
        // Plus cross
        const crossLen = isBig ? 16 : 12;
        const crossThick = isBig ? 5 : 4;
        ctx.fillStyle = isBig ? '#fef9c3' : '#dcfce7';
        ctx.fillRect(c.x - crossLen / 2, c.y + 3 - crossThick / 2, crossLen, crossThick);
        ctx.fillRect(c.x - crossThick / 2, c.y + 3 - crossLen / 2, crossThick, crossLen);
      } else {
        const colorMap = {
          shield: '#38bdf8',
          magnet: '#c084fc',
          boost: '#fbbf24',
        };
        const labelMap = {
          shield: 'S',
          magnet: 'M',
          boost: '⚡',
        };
        const col = colorMap[c.powerType];
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelMap[c.powerType], c.x, c.y + 1);
      }
      ctx.restore();
    }

    // 10. Player Trail & Character
    for (const tr of player.trail) {
      ctx.fillStyle = state.boostTimer > 0
        ? `rgba(251, 191, 36, ${tr.alpha * 0.5})`
        : `rgba(34, 211, 238, ${tr.alpha * 0.35})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPlayer();

    // 11. Particles
    for (const pt of state.particles) {
      const alpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 12. Floating Popups
    for (const pop of state.popups) {
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 14px ui-monospace, monospace';
      ctx.fillStyle = pop.color;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // 13. Stage Banner
    if (state.bannerTimer > 0 && state.mode === 'PLAYING') {
      const alpha = Math.min(1, state.bannerTimer * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 15px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(state.bannerText, LOGICAL_W / 2, 74);
      ctx.restore();
    }

    // 14. Low HP warning vignette
    if (state.mode === 'PLAYING' && state.hp <= 28) {
      const pulse = 0.14 + 0.12 * Math.sin(state.elapsed * 9);
      const vig = ctx.createRadialGradient(
        LOGICAL_W / 2,
        LOGICAL_H / 2,
        LOGICAL_W * 0.28,
        LOGICAL_W / 2,
        LOGICAL_H / 2,
        LOGICAL_W * 0.65
      );
      vig.addColorStop(0, 'rgba(244, 63, 94, 0)');
      vig.addColorStop(1, `rgba(244, 63, 94, ${pulse.toFixed(2)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    ctx.restore();
  }

  function drawPlayer() {
    // Blink during invulnerability frames
    if (state.invulnTimer > 0 && Math.floor(state.invulnTimer * 16) % 2 === 0) {
      return;
    }

    ctx.save();
    const x = player.x;
    const y = player.y;

    // Ground shadow
    const distFromGround = clamp(GROUND_Y - y, 0, 220);
    const shadowScale = 1 - distFromGround / 280;
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.38 * shadowScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 3, 20 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyColor = state.boostTimer > 0 ? '#fbbf24' : '#22d3ee';
    const trimColor = state.boostTimer > 0 ? '#fef08a' : '#f43f5e';

    if (player.isSliding) {
      // Sliding pose
      ctx.translate(x, y - 14);
      ctx.rotate(-0.22);
      ctx.shadowColor = bodyColor;
      ctx.shadowBlur = 14;

      // Body
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-24, -10, 44, 22, 10);
      ctx.fill();
      ctx.stroke();

      // Visor
      ctx.fillStyle = trimColor;
      ctx.beginPath();
      ctx.roundRect(6, -6, 12, 7, 3);
      ctx.fill();
    } else {
      // Running / Jumping pose
      const swing = player.isGrounded ? Math.sin(player.runCycle) : 0.6;
      const bounce = player.isGrounded ? Math.abs(Math.cos(player.runCycle)) * 3 : 0;
      ctx.translate(x, y - bounce);
      ctx.shadowColor = bodyColor;
      ctx.shadowBlur = 14;

      // Flowing neon scarf
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -38);
      ctx.quadraticCurveTo(-22, -40 + Math.sin(state.elapsed * 16) * 5, -34, -32 + Math.cos(state.elapsed * 14) * 5);
      ctx.stroke();

      // Back leg
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-2, -18);
      ctx.lineTo(-2 - swing * 12, -2);
      ctx.stroke();

      // Front leg
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(2, -18);
      ctx.lineTo(2 + swing * 12, -2);
      ctx.stroke();

      // Torso
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-12, -40, 24, 24, 7);
      ctx.fill();
      ctx.stroke();

      // Core accent
      ctx.fillStyle = trimColor;
      ctx.fillRect(-3, -34, 8, 10);

      // Head / Helmet
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-11, -58, 24, 20, 8);
      ctx.fill();
      ctx.stroke();

      // Glowing visor
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.roundRect(1, -53, 12, 7, 3);
      ctx.fill();
    }

    ctx.restore();

    // Shield bubble
    if (state.hasShield) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 2.5;
      const radius = player.isSliding ? 30 : 38;
      const cy = player.isSliding ? player.y - 16 : player.y - 29;
      ctx.beginPath();
      ctx.arc(player.x, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Magnet aura
    if (state.magnetTimer > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(192, 132, 252, ${(0.35 + 0.25 * Math.sin(state.elapsed * 8)).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      const cy = player.isSliding ? player.y - 16 : player.y - 29;
      ctx.beginPath();
      ctx.arc(player.x, cy, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Main Animation Loop
  function loop(now) {
    if (!state.lastTime) state.lastTime = now;
    const dt = Math.min((now - state.lastTime) / 1000, 0.05);
    state.lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener('keydown', (e) => {
    if (!overlayGear.classList.contains('hidden')) {
      if (e.code === 'Escape') {
        closeGearModal();
      }
      return;
    }

    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;

    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      requestJump();
    } else if (e.code === 'Enter' && (state.mode === 'START' || state.mode === 'GAMEOVER')) {
      startGame();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      setSlide(true);
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state.mode === 'PLAYING') pauseGame();
      else if (state.mode === 'PAUSED') resumeGame();
    } else if (e.code === 'KeyM') {
      sfx.toggleMute();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (!overlayGear.classList.contains('hidden')) {
      return;
    }

    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      releaseJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      setSlide(false);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.mode === 'PLAYING') {
      pauseGame();
    }
  });

  // Canvas pointer & swipe support
  let touchStartY = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'PLAYING') return;
    touchStartY = e.clientY;
    requestJump();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (touchStartY === null || state.mode !== 'PLAYING') return;
    if (e.clientY - touchStartY > 36) {
      setSlide(true);
    }
  });

  canvas.addEventListener('pointerup', () => {
    touchStartY = null;
    releaseJump();
    setSlide(false);
  });

  canvas.addEventListener('pointercancel', () => {
    touchStartY = null;
    releaseJump();
    setSlide(false);
  });

  // Dedicated mobile buttons
  btnTouchJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    requestJump();
  });
  btnTouchJump.addEventListener('pointerup', () => releaseJump());
  btnTouchJump.addEventListener('pointercancel', () => releaseJump());

  btnTouchSlide.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    setSlide(true);
  });
  btnTouchSlide.addEventListener('pointerup', () => setSlide(false));
  btnTouchSlide.addEventListener('pointerleave', () => setSlide(false));
  btnTouchSlide.addEventListener('pointercancel', () => setSlide(false));

  // UI Buttons
  btnStart.addEventListener('click', startGame);
  btnOpenGearStart.addEventListener('click', openGearModal);
  btnOpenGearGameover.addEventListener('click', openGearModal);
  btnCloseGear.addEventListener('click', closeGearModal);
  gearSlotsEl.addEventListener('click', (e) => {
    const slotBtn = e.target.closest('[data-unequip-id]');
    if (slotBtn) {
      handleGearAction(slotBtn.dataset.unequipId);
    }
  });
  gearGridEl.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-item-id]');
    if (actionBtn) {
      handleGearAction(actionBtn.dataset.itemId);
    }
  });
  btnRestart.addEventListener('click', startGame);
  btnRestartPause.addEventListener('click', startGame);
  btnResume.addEventListener('click', resumeGame);
  btnPause.addEventListener('click', () => {
    if (state.mode === 'PLAYING') pauseGame();
    else if (state.mode === 'PAUSED') resumeGame();
  });
  btnSound.addEventListener('click', () => sfx.toggleMute());

  // Initialize Start UI
  startBestEl.textContent = state.bestScore.toLocaleString();
  renderEquippedPreviews();
  requestAnimationFrame(loop);
})();
