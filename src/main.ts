import Phaser from 'phaser';
import { pauseMusic, playEffect, prepareAudio, resetMusic, resumeMusic, setMusicBoost, type SoundEffect } from './audio';
import { Session, loadSave, saveData, rating } from './model';
import { level, totalClips } from './level';
import { defectArt, drawBackdrop, ground, platform, prepareArt, sparks, trench } from './art';
import menuArt from './assets/title.jpg';
import siteArt from './assets/site.jpg';
import './style.css';

const overlay = document.querySelector<HTMLDivElement>('#overlay')!;
let save = loadSave();
let session = new Session();
let game: Phaser.Game;

type HudRefs = {
  score: HTMLElement;
  health: HTMLElement;
  records: HTMLElement;
  defects: HTMLElement;
  power: HTMLElement;
  progress: HTMLElement;
  progressBar: HTMLElement;
  message: HTMLElement;
  prompt: HTMLElement;
  touchInspect: HTMLButtonElement;
};

let hudRefs: HudRefs | null = null;
let lastHud = { score: -1, health: -1, records: -1, defects: -1, power: '', prompt: '', progress: -1 };

const fmt = (n: number) => n.toLocaleString('en-AU');
const icon = (name: string) =>
  ({ sound: save.sound ? '🔊' : '🔇', music: save.music ? '♫' : '♪', pause: 'Ⅱ', play: '▶' }[name] || name);

function sound(effect: SoundEffect) {
  if (save.sound) playEffect(effect);
}

function toggleSound() {
  save.sound = !save.sound;
  saveData(save);
  if (!save.sound) pauseMusic();
  else if (save.music && game.scene.isActive('Game')) resumeMusic();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  buttonEvents();
}

function toggleMusic() {
  save.music = !save.music;
  saveData(save);
  if (!save.music) pauseMusic();
  else if (save.sound && game.scene.isActive('Game')) resumeMusic();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  buttonEvents();
}

function buttonEvents() {
  document.querySelectorAll<HTMLButtonElement>('[data-sound]').forEach((button) => {
    const label = button.dataset.label;
    button.textContent = label ? `${icon('sound')} ${label}: ${save.sound ? 'ON' : 'OFF'}` : icon('sound');
    button.classList.toggle('is-off', !save.sound);
    button.setAttribute('aria-label', 'Toggle sound effects');
    button.setAttribute('aria-pressed', String(save.sound));
    button.onclick = toggleSound;
  });
  document.querySelectorAll<HTMLButtonElement>('[data-music]').forEach((button) => {
    const label = button.dataset.label;
    button.textContent = label ? `${icon('music')} ${label}: ${save.music ? 'ON' : 'OFF'}` : icon('music');
    button.classList.toggle('is-off', !save.music);
    button.setAttribute('aria-label', 'Toggle background music');
    button.setAttribute('aria-pressed', String(save.music));
    button.onclick = toggleMusic;
  });
}

function menu() {
  hudRefs = null;
  overlay.className = 'menu-overlay';
  overlay.innerHTML = `
    <div class="topbar">
      <div class="brand"><span class="brand-mark">A</span><span>assure<small>QUALITY, SORTED.</small></span></div>
      <div class="top-right">
        <button class="sound" data-music aria-label="Toggle background music">${icon('music')}</button>
        <button class="sound" data-sound aria-label="Toggle sound effects">${icon('sound')}</button>
      </div>
    </div>
    <div class="menu-content">
      <h1>MULLET<br><em>MAYHEM</em></h1>
      <div class="tagline">ZERO DEFECTS. <b>FULL MULLET.</b></div>
      <p>There's chaos on site, mate.<br>Grab your clipboard and sort it out.</p>
      <button class="primary" id="play">LET'S GO <span>→</span></button>
      <button class="how" id="how">ⓘ &nbsp; HOW TO PLAY</button>
    </div>
    <div class="menu-bottom">
      <span>HIGH SCORE <b>${fmt(save.highScore)}</b></span>
      <span>THE CONCRETE JUNGLE</span>
    </div>`;
  document.querySelector<HTMLButtonElement>('#play')!.onclick = start;
  document.querySelector<HTMLButtonElement>('#how')!.onclick = how;
  buttonEvents();
}

function how() {
  overlay.insertAdjacentHTML(
    'beforeend',
    `
    <div class="modal-back">
      <div class="modal">
        <div class="modal-kicker">SITE INDUCTION / 01</div>
        <h2>THE TOOLBOX TALK</h2>
        <p>Get Bazza to the final hold point. Collect quality records, spot dodgy work and watch your step.</p>
        <div class="instructions">
          <div><b>← → / A D</b><span>Move around site</span></div>
          <div><b>SPACE / W / ↑</b><span>Jump (hold for more air)</span></div>
          <div><b>E</b><span>Inspect nearby defects</span></div>
          <div><b>ESC</b><span>Take a breather</span></div>
        </div>
        <p class="hint">On mobile? Use the on-screen controls, mate.</p>
        <button class="primary" id="close-how">GOT IT <span>→</span></button>
      </div>
    </div>`,
  );
  const modalBack = overlay.querySelector<HTMLElement>('.modal-back');
  modalBack?.addEventListener('click', (e) => {
    if (e.target === modalBack) modalBack.remove();
  });
  document.querySelector<HTMLButtonElement>('#close-how')!.onclick = () => modalBack?.remove();
}

function start() {
  resetMusic();
  if (save.sound && save.music) resumeMusic();
  session = new Session();
  save.plays++;
  saveData(save);
  overlay.innerHTML = '';
  overlay.className = '';
  hudRefs = null;
  game.scene.stop('Menu');
  game.scene.start('Game');
}

function result(won: boolean, progress = 100) {
  resetMusic();
  const newHigh = session.score > save.highScore;
  save.highScore = Math.max(save.highScore, session.score);
  if (won) save.completed++;
  saveData(save);
  hudRefs = null;
  overlay.className = 'result-overlay';
  overlay.innerHTML = `
    <div class="result-card">
      <div class="modal-kicker">${won ? 'THE CONCRETE JUNGLE / COMPLETE' : 'INCIDENT REPORT / GAME OVER'}</div>
      <h2>${won ? 'HOLD POINT<br><em>RELEASED!</em>' : "YOU'VE BEEN<br><em>NCR'D!</em>"}</h2>
      <p>${won ? 'Good work, legend. That site is looking a whole lot better.' : 'Even legends have an off day, mate. Back on the tools?'}</p>
      <div class="result-score">
        <small>${newHigh ? '★ NEW HIGH SCORE ★' : 'TOTAL SCORE'}</small>
        <strong>${fmt(session.score)}</strong>
      </div>
      <div class="result-stats">
        <span>▣ ${session.clipboards}/${totalClips}<small>RECORDS</small></span>
        <span>✓ ${session.inspected.size}/${level.defects.length}<small>DEFECTS</small></span>
        ${
          won
            ? `<span>♥ ${session.health}/3<small>HEALTH</small></span>`
            : `<span>⚑ ${progress}%<small>SITE PROGRESS</small></span>`
        }
      </div>
      ${
        won
          ? `<div class="rating">QUALITY RATING <b>${rating(session.inspected.size, level.defects.length)}</b></div>`
          : `<p class="hint">HIGH SCORE &nbsp; ${fmt(save.highScore)}</p>`
      }
      <button class="primary" id="retry">${won ? 'PLAY AGAIN' : 'GIVE IT ANOTHER CRACK'} <span>→</span></button>
      <button class="how" id="menu">MAIN MENU</button>
    </div>`;
  document.querySelector<HTMLButtonElement>('#retry')!.onclick = start;
  document.querySelector<HTMLButtonElement>('#menu')!.onclick = () => {
    game.scene.stop('Game');
    game.scene.start('Menu');
  };
}

function hud() {
  overlay.innerHTML = `
    <div class="hud">
      <div class="hud-brand">A</div>
      <div class="hud-item"><small>SCORE</small><b id="score">0</b></div>
      <div class="hud-item"><small>HEALTH</small><b id="health" class="hearts">♥ ♥ ♥</b></div>
      <div class="hud-item"><small>RECORDS</small><b id="records">0/${totalClips}</b></div>
      <div class="hud-item"><small>DEFECTS</small><b id="defects">0/${level.defects.length}</b></div>
      <div class="hud-item power" id="power"></div>
      <div class="hud-actions">
        <button class="pause" data-music aria-label="Toggle background music">${icon('music')}</button>
        <button class="pause" id="pause" aria-label="Pause">Ⅱ</button>
      </div>
    </div>
    <div class="level-label">
      <div class="level-label-row"><span>01</span> THE CONCRETE JUNGLE <b id="progress">0%</b></div>
      <div class="level-progress"><div id="progress-bar"></div></div>
    </div>
    <div id="message"></div>
    <div id="prompt"></div>
    <div class="touch">
      <div class="touch-left">
        <button data-key="left" aria-label="Move left">◀</button>
        <button data-key="right" aria-label="Move right">▶</button>
      </div>
      <div class="touch-right">
        <button data-key="inspect" aria-label="Inspect">✓</button>
        <button data-key="jump" aria-label="Jump">▲</button>
      </div>
    </div>`;
  hudRefs = {
    score: document.querySelector('#score')!,
    health: document.querySelector('#health')!,
    records: document.querySelector('#records')!,
    defects: document.querySelector('#defects')!,
    power: document.querySelector('#power')!,
    progress: document.querySelector('#progress')!,
    progressBar: document.querySelector('#progress-bar')!,
    message: document.querySelector('#message')!,
    prompt: document.querySelector('#prompt')!,
    touchInspect: document.querySelector<HTMLButtonElement>('[data-key="inspect"]')!,
  };
  lastHud = { score: 0, health: 3, records: 0, defects: 0, power: '', prompt: '', progress: 0 };
  document.querySelector<HTMLButtonElement>('#pause')!.onclick = () => pause();
  buttonEvents();
  setupTouch();
}

const touch = { left: false, right: false, jump: false, inspect: false };

function setupTouch() {
  document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((el) => {
    const key = el.dataset.key as keyof typeof touch;
    const set = (v: boolean) => (e: PointerEvent) => {
      e.preventDefault();
      touch[key] = v;
      if (v) el.setPointerCapture(e.pointerId);
    };
    el.addEventListener('pointerdown', set(true));
    el.addEventListener('pointerup', set(false));
    el.addEventListener('pointercancel', set(false));
    el.addEventListener('lostpointercapture', () => {
      touch[key] = false;
    });
  });
}

function resumeGame() {
  document.querySelector('.modal-back')?.remove();
  if (game.scene.isPaused('Game')) {
    game.scene.resume('Game');
    if (save.sound && save.music) resumeMusic();
  }
}

function pause() {
  if (!game.scene.isActive('Game')) return;
  game.scene.pause('Game');
  pauseMusic();
  Object.keys(touch).forEach((k) => {
    touch[k as keyof typeof touch] = false;
  });
  overlay.insertAdjacentHTML(
    'beforeend',
    `
    <div class="modal-back">
      <div class="modal">
        <div class="modal-kicker">SMOKO BREAK</div>
        <h2>TOOLS DOWN.</h2>
        <p>Take five, mate. The concrete isn't going anywhere.</p>
        <button class="primary" id="resume">BACK TO IT <span>→</span></button>
        <button class="secondary" id="restart">RESTART LEVEL</button>
        <button class="secondary" data-sound data-label="SOUND"></button>
        <button class="secondary" data-music data-label="MUSIC"></button>
        <button class="how" id="quit">MAIN MENU</button>
      </div>
    </div>`,
  );
  const modalBack = overlay.querySelector<HTMLElement>('.modal-back');
  modalBack?.addEventListener('click', (e) => {
    if (e.target === modalBack) resumeGame();
  });
  document.querySelector<HTMLButtonElement>('#resume')!.onclick = resumeGame;
  document.querySelector<HTMLButtonElement>('#restart')!.onclick = () => {
    game.scene.stop('Game');
    start();
  };
  document.querySelector<HTMLButtonElement>('#quit')!.onclick = () => {
    game.scene.stop('Game');
    game.scene.start('Menu');
  };
  buttonEvents();
}

class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }
  create() {
    this.scene.start('Preload');
  }
}

class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }
  preload() {
    this.load.image('menu-art', menuArt);
    this.load.image('site-art', siteArt);
  }
  create() {
    prepareArt(this);
    prepareAudio();
    this.scene.start('Menu');
  }
}

class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }
  create() {
    this.add.image(0, 0, 'menu-art').setOrigin(0).setDisplaySize(960, 540);
    menu();
  }
}

const hazardBounds = {
  barrier: { x: -25, y: -12, w: 50, h: 28 },
  excavator: { x: -39, y: -29, w: 72, h: 47 },
  pipe: { x: -22, y: -24, w: 44, h: 40 },
  debris: { x: -13, y: -11, w: 26, h: 24 },
} as const;

type DefectEntry = {
  data: (typeof level.defects)[number];
  marker: Phaser.GameObjects.Container;
  alert: Phaser.GameObjects.Text;
};

type HazardEntry = {
  x: number;
  kind: (typeof level.hazards)[number]['kind'];
  visual: Phaser.GameObjects.Container;
  active: boolean;
};

const defectQuips: Record<string, string> = {
  crack: "Cracked slab already? That's an NCR.",
  bolts: 'Missing bolts? Who signed this bloody thing off?',
  rebar: "Exposed rebar! That's not a tolerance, that's a postcode.",
  misaligned: 'Bit optimistic calling that aligned, mate.',
  workmanship: "She'll be right? Not with that workmanship.",
};

class GameScene extends Phaser.Scene {
  player!: Phaser.Physics.Arcade.Sprite;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  platforms!: Phaser.Physics.Arcade.StaticGroup;
  ledges!: Phaser.Physics.Arcade.StaticGroup;
  flags = new Map<number, Phaser.GameObjects.Rectangle>();
  items!: Phaser.Physics.Arcade.StaticGroup;
  defects: DefectEntry[] = [];
  hazards: HazardEntry[] = [];
  near: (typeof level.defects)[number] | null = null;
  lastGround = 0;
  jumpQueued = -1000;
  jumpWas = false;
  inspectWas = false;
  downWas = false;
  dropUntil = 0;
  wasOnGround = false;
  peakFallSpeed = 0;
  finished = false;
  bannerTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('Game');
  }

  create() {
    this.defects = [];
    this.hazards = [];
    this.flags.clear();
    this.finished = false;
    this.lastGround = 0;
    this.jumpQueued = -1000;
    this.jumpWas = false;
    this.inspectWas = false;
    this.downWas = false;
    this.dropUntil = 0;
    this.wasOnGround = false;
    this.peakFallSpeed = 0;

    this.physics.world.setBounds(0, 0, level.width, 700);
    this.cameras.main.setBounds(0, 0, level.width, 540);
    drawBackdrop(this, level.width);

    const g = this.add.graphics();
    const gaps = level.trenches;
    let left = 0;
    for (const gap of gaps) {
      ground(g, left, 460, gap.x - left);
      left = gap.x + gap.w;
    }
    ground(g, left, 460, level.width - left);
    for (const gap of gaps) trench(g, gap.x, level.ground, gap.w);

    this.platforms = this.physics.add.staticGroup();
    this.ledges = this.physics.add.staticGroup();
    const rect = (x: number, y: number, w: number, h: number, group = this.platforms) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0x000000, 0);
      this.physics.add.existing(r, true);
      group.add(r);
    };

    left = 0;
    for (const gap of gaps) {
      rect(left, 460, gap.x - left, 80);
      left = gap.x + gap.w;
    }
    rect(left, 460, level.width - left, 80);
    rect(-20, 0, 20, 700);

    for (const p of level.platforms) {
      platform(g, p.x - p.w / 2, p.y, p.w);
      rect(p.x - p.w / 2, p.y, p.w, 18, this.ledges);
    }

    for (const cp of level.checkpoints) {
      g.fillStyle(0x27404c).fillRect(cp.x, 348, 5, 112);
      const flag = this.add.rectangle(cp.x + 5, 350, 94, 25, 0xf2bc3b).setOrigin(0).setStrokeStyle(2, 0x27404c);
      this.flags.set(cp.x, flag);
      this.add.text(cp.x + 11, 356, 'CHECKPOINT', {
        fontFamily: 'Arial',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#183238',
      });
    }

    g.fillStyle(0x314a40);
    g.fillRect(level.finish, 320, 9, 140);
    g.fillStyle(0xf2b930);
    g.fillRect(level.finish + 9, 325, 80, 47);
    this.add.text(level.finish + 18, 333, 'HOLD\nPOINT', {
      fontFamily: 'Arial',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#263d35',
    });

    this.items = this.physics.add.staticGroup();
    for (const item of level.items) {
      const sprite = this.add.image(item.x, item.y, item.kind);
      this.physics.add.existing(sprite, true);
      this.items.add(sprite);
      sprite.setData('item', item);
      this.tweens.add({ targets: sprite, y: item.y - 6, duration: 800, yoyo: true, repeat: -1, delay: item.x % 400 });
    }

    for (const defect of level.defects) {
      const marker = this.add.container(defect.x, 435);
      const badge = this.add.rectangle(0, -43, 20, 20, 0x323640).setStrokeStyle(2, 0xffbd3e);
      const alert = this.add
        .text(0, -43, '!', { fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: '#ffdc78' })
        .setOrigin(0.5);
      marker.add([defectArt(this, defect.kind), badge, alert]);
      this.defects.push({ data: defect, marker, alert });
    }

    for (const hazard of level.hazards) {
      const visual = this.add.container(hazard.x, 440);
      const y = hazard.kind === 'excavator' ? -18 : hazard.kind === 'pipe' ? -5 : 0;
      const img = this.add.image(0, y, hazard.kind);
      visual.add(img);
      const entry: HazardEntry = { ...hazard, visual, active: true };
      if (hazard.kind === 'excavator') {
        this.tweens.add({
          targets: visual,
          x: hazard.x + 104,
          duration: 2300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.InOut',
          onYoyo: () => img.setFlipX(true),
          onRepeat: () => img.setFlipX(false),
        });
      } else if (hazard.kind === 'debris') {
        visual.y = 275;
        visual.setAlpha(0);
        entry.active = false;
        const warning = this.add
          .rectangle(hazard.x, level.ground - 3, 60, 6, 0xf3bc43)
          .setStrokeStyle(1, 0x8e4532)
          .setAlpha(0.2);
        const sign = this.add
          .text(hazard.x, 316, '▼', {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#ffd664',
            stroke: '#54332b',
            strokeThickness: 3,
          })
          .setOrigin(0.5);
        this.tweens.chain({
          repeat: -1,
          tweens: [
            {
              targets: warning,
              alpha: 1,
              duration: 720,
              onStart: () => {
                sign.setVisible(true);
                visual.y = 275;
                visual.setAlpha(0);
                entry.active = false;
              },
            },
            {
              targets: visual,
              y: 441,
              alpha: 1,
              duration: 360,
              ease: 'Quad.In',
              onStart: () => {
                entry.active = true;
              },
              onComplete: () => {
                entry.active = false;
                sparks(this, hazard.x, 448, 0x9ba6a2, 6);
              },
            },
            {
              targets: [warning, visual],
              alpha: 0.2,
              duration: 290,
              onStart: () => sign.setVisible(false),
            },
            {
              targets: visual,
              alpha: 0,
              duration: 730,
            },
          ],
        });
      }
      this.hazards.push(entry);
    }

    this.player = this.physics.add.sprite(100, 400, 'bazza-idle').setDepth(3);
    this.player.setSize(25, 70).setOffset(12, 5).setCollideWorldBounds(false);
    (this.player.body as Phaser.Physics.Arcade.Body).setGravityY(1050);

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.ledges, undefined, (_player, ledge) => {
      if (this.time.now < this.dropUntil) return false;
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      const surface = (ledge as Phaser.Types.Physics.Arcade.GameObjectWithBody).body as Phaser.Physics.Arcade.StaticBody;
      return body.velocity.y >= 0 && body.prev.y + body.height <= surface.top + 1;
    });

    this.physics.add.overlap(this.player, this.items, (_player, object) => {
      const sprite = object as Phaser.GameObjects.Image;
      const item = sprite.getData('item') as (typeof level.items)[number];
      if (!session.collect(item.id, item.kind, this.time.now)) return;
      sprite.destroy();
      sparks(this, item.x, item.y);
      sound(item.kind);
      const message =
        item.kind === 'coffee'
          ? "HOW GOOD'S SMOKO!"
          : item.kind === 'roll'
            ? '+1 HEALTH'
            : item.kind === 'clipboard'
              ? '+100'
              : '+500';
      this.float(item.x, item.y, message);
    });

    this.cameras.main.startFollow(this.player, true, 0.09, 0.09, -180, 0);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('A,D,W,S,E,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    hud();
    this.showMessage('WELCOME TO SITE, MATE!', 'Hold jump for more height. Gold clipboards mark optional routes.');
  }

  float(x: number, y: number, text: string) {
    const t = this.add
      .text(x, y - 25, text, {
        fontFamily: 'Arial',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fff3b3',
        stroke: '#55432d',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: t, y: y - 65, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
  }

  showMessage(title: string, sub = '') {
    const el = hudRefs?.message ?? document.querySelector<HTMLElement>('#message');
    if (!el) return;
    el.innerHTML = `<b>${title}</b>${sub ? `<span>${sub}</span>` : ''}`;
    el.classList.add('visible');
    this.bannerTimer?.remove(false);
    this.bannerTimer = this.time.delayedCall(2800, () => el.classList.remove('visible'));
  }

  update() {
    if (this.finished) return;
    const now = this.time.now;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;
    if (onGround) {
      if (!this.wasOnGround && this.peakFallSpeed > 180) {
        sparks(this, this.player.x, this.player.y + 34, 0xd8c6a0, 5);
      }
      this.lastGround = now;
      this.peakFallSpeed = 0;
    } else {
      this.peakFallSpeed = Math.max(this.peakFallSpeed, body.velocity.y);
    }
    this.wasOnGround = onGround;

    const left = this.cursors.left.isDown || this.keys.A.isDown || touch.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || touch.right;
    const down = this.cursors.down.isDown || this.keys.S.isDown;
    const jump = this.cursors.up.isDown || this.keys.W.isDown || this.keys.SPACE.isDown || touch.jump;

    if (down && !this.downWas && onGround && this.player.y < level.ground - 40) {
      this.dropUntil = now + 220;
    }
    this.downWas = down;

    if (jump && !this.jumpWas) this.jumpQueued = now;
    this.jumpWas = jump;

    const speed = now < session.powerUntil ? 290 : 220;
    const accelLeft = body.velocity.x > 0 ? -2600 : -1400;
    const accelRight = body.velocity.x < 0 ? 2600 : 1400;
    body.setAccelerationX(left && !right ? accelLeft : right && !left ? accelRight : 0);
    body.setDragX(left || right ? 0 : 1800);
    body.setMaxVelocity(speed, 700);
    if (left !== right) this.player.setFlipX(left);

    if (now - this.jumpQueued < 140 && now - this.lastGround < 120) {
      body.setVelocityY(-490);
      this.jumpQueued = -1000;
      this.lastGround = -1000;
      sound('jump');
    }
    if (!jump && body.velocity.y < -180) body.setVelocityY(-180);

    const pose =
      now < session.invincibleUntil - 1150
        ? 'hurt'
        : !onGround
          ? body.velocity.y < 0
            ? 'jump'
            : 'fall'
          : Math.abs(body.velocity.x) > 25
            ? Math.floor(now / 100) % 2 === 0
              ? 'stride'
              : 'step'
            : 'idle';
    this.player.setTexture(`bazza-${pose}`);
    this.player.setAlpha(now < session.invincibleUntil && Math.floor(now / 100) % 2 === 0 ? 0.45 : 1);
    this.player.setTint(now < session.powerUntil ? 0xffdf78 : 0xffffff);

    if (this.player.y > 560) {
      session.invincibleUntil = 0;
      if (session.damage(now)) {
        body.reset(session.checkpoint, level.ground - 32);
        this.cameras.main.centerOn(session.checkpoint + 180, 270);
        this.jumpQueued = -1000;
        this.lastGround = -1000;
        this.hit('trench');
      }
    }

    for (const hazard of this.hazards) {
      if (!hazard.active) continue;
      const bounds = hazardBounds[hazard.kind];
      const hLeft = hazard.visual.x + bounds.x;
      const hTop = hazard.visual.y + bounds.y;
      if (
        body.right > hLeft &&
        body.left < hLeft + bounds.w &&
        body.bottom > hTop &&
        body.top < hTop + bounds.h &&
        session.damage(now)
      ) {
        body.setAccelerationX(0);
        body.setVelocity(this.player.x < hazard.visual.x ? -185 : 185, -210);
        this.hit(hazard.kind);
      }
    }

    for (const cp of level.checkpoints) {
      if (Math.abs(this.player.x - cp.x) <= 18 && session.checkpoint < cp.spawnX) {
        session.checkpoint = cp.spawnX;
        this.flags.get(cp.x)?.setFillStyle(0x91dbc1);
        this.showMessage('CHECKPOINT REACHED', 'Nice one. Your progress is locked in.');
        sound('checkpoint');
      }
    }

    const nearEntry =
      this.defects.find(
        (d) =>
          !session.inspected.has(d.data.id) &&
          Math.abs(this.player.x - d.data.x) < 65 &&
          Math.abs(this.player.y - 435) < 95,
      ) ?? null;
    this.near = nearEntry?.data ?? null;

    const promptText = this.near ? '[ E / ✓ ] INSPECT DODGY WORK' : '';
    if (hudRefs && promptText !== lastHud.prompt) {
      hudRefs.prompt.textContent = promptText;
      hudRefs.prompt.classList.toggle('visible', !!this.near);
      hudRefs.touchInspect.classList.toggle('is-ready', !!this.near);
      lastHud.prompt = promptText;
    }

    const inspect = this.keys.E.isDown || touch.inspect;
    if (inspect && !this.inspectWas && nearEntry && session.inspect(nearEntry.data.id)) {
      nearEntry.marker.setAlpha(0.45);
      nearEntry.alert.setText('✓');
      this.showMessage(defectQuips[nearEntry.data.kind] ?? "That's an NCR if I've ever seen one.");
      sparks(this, nearEntry.data.x, 400, 0xa6ede0);
      this.float(nearEntry.data.x, 400, '+250');
      sound('inspection');
    }
    this.inspectWas = inspect;

    this.syncHud(now);
    setMusicBoost(now < session.powerUntil);

    if (session.status === 'lost') {
      this.end(false);
    } else if (this.player.x > level.finish) {
      session.finish(totalClips, level.defects.length);
      this.end(true);
    }
  }

  private syncHud(now: number) {
    if (!hudRefs) return;
    if (session.score !== lastHud.score) {
      hudRefs.score.textContent = fmt(session.score);
      lastHud.score = session.score;
    }
    if (session.health !== lastHud.health) {
      hudRefs.health.textContent = '♥ '.repeat(session.health) + '♡ '.repeat(3 - session.health);
      lastHud.health = session.health;
    }
    if (session.clipboards !== lastHud.records) {
      hudRefs.records.textContent = `${session.clipboards}/${totalClips}`;
      lastHud.records = session.clipboards;
    }
    if (session.inspected.size !== lastHud.defects) {
      hudRefs.defects.textContent = `${session.inspected.size}/${level.defects.length}`;
      lastHud.defects = session.inspected.size;
    }
    const powerText = now < session.powerUntil ? `☕ SMOKO ${Math.ceil((session.powerUntil - now) / 1000)}s` : '';
    if (powerText !== lastHud.power) {
      hudRefs.power.textContent = powerText;
      lastHud.power = powerText;
    }
    const pct = Math.min(100, Math.max(0, Math.round((this.player.x / level.finish) * 100)));
    if (pct !== lastHud.progress) {
      hudRefs.progress.textContent = `${pct}%`;
      hudRefs.progressBar.style.width = `${pct}%`;
      lastHud.progress = pct;
    }
  }

  hit(kind: 'trench' | keyof typeof hazardBounds = 'trench') {
    if (session.status !== 'lost') sound('damage');
    this.cameras.main.shake(160, 0.008);
    const quips = {
      trench: [
        ['DOWN THE TRENCH!', "That's not a shortcut, mate."],
        ['SHOULD’VE CHECKED THE SWMS.', "Hope you've got your confined space ticket."],
        ['GROUND CONTROL TO BAZZA.', "Safety officer's gonna have a field day."],
      ],
      barrier: [
        ['MATE, IT WAS BRIGHT ORANGE.', 'Literally had a flashing light on it.'],
        ['BARRIER: 1, BAZZA: 0.', 'Hi-vis works both ways, legend.'],
        ['ROADWORK AHEAD? YEAH, OBVIOUSLY.', "Didn't even slow down for the cones."],
      ],
      excavator: [
        ['WATCH THE SWING RADIUS!', "The operator didn't even spill his iced coffee."],
        ['CLIPPED BY THE DIGGER!', 'Right of way goes to the 10-tonne machine.'],
        ['OI! CHECK YOUR BLIND SPOT!', "That's gonna need a toolbox talk."],
      ],
      pipe: [
        ['CLANG! MIND THE STORMWATER.', "Good thing you're wearing steel-caps."],
        ['PIPE DREAM GONE WRONG.', 'Who left a 300mm pipe right there?'],
        ['SHIN-DEEP IN CONCRETE!', "That's one way to test the drainage."],
      ],
      debris: [
        ['HEADS UP, LEGEND!', "That warning triangle wasn't just decorative."],
        ['HARD HAT EARNED ITS KEEP!', 'Bit heavier than a sausage roll, that one.'],
        ['GRAVITY: STILL UNDEFEATED.', 'Somebody forgot the exclusion zone.'],
      ],
    }[kind];
    const [title, sub] = quips[Math.floor(Math.random() * quips.length)];
    const pops =
      kind === 'pipe'
        ? ['CLANG!', 'SHIN BUSTER!']
        : kind === 'debris'
          ? ['BONK!', 'DUCK!']
          : ['STREWTH!', 'CRIKEY!', 'OORA!'];
    this.float(this.player.x, this.player.y - 24, pops[Math.floor(Math.random() * pops.length)]);
    this.showMessage(title, sub);
  }

  end(won: boolean) {
    this.finished = true;
    this.physics.pause();
    this.player.setTexture(won ? 'bazza-cheer' : 'bazza-hurt');
    if (won) sparks(this, this.player.x, this.player.y - 22, 0xffbd3e, 16);
    const pct = won ? 100 : Math.min(100, Math.max(0, Math.round((this.player.x / level.finish) * 100)));
    result(won, pct);
    sound(won ? 'victory' : 'defeat');
  }
}

game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 540,
  pixelArt: true,
  backgroundColor: '#9ed8d2',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [BootScene, PreloadScene, MainMenuScene, GameScene],
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.scene.isActive('Game')) pause();
});

window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.querySelector('.modal-back')) {
    resumeGame();
  } else if (game.scene.isActive('Game')) {
    pause();
  }
});
