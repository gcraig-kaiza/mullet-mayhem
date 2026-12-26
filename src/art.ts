import type Phaser from 'phaser';

type Brush = (color: number, x: number, y: number, w: number, h: number) => void;
const ink = 0x252831;
const cream = 0xffebad;
const gold = 0xffbd3e;
const rust = 0xbd582f;
const skin = 0xf8ad68;
const hair = 0x59332e;
const steel = 0x536777;

function texture(scene: Phaser.Scene, key: string, width: number, height: number, paint: (pixel: Brush) => void) {
  if (scene.textures.exists(key)) return;
  const gfx = scene.make.graphics({ x: 0, y: 0 });
  paint((color, x, y, w, h) => gfx.fillStyle(color).fillRect(x * 2, y * 2, w * 2, h * 2));
  gfx.generateTexture(key, width, height);
  gfx.destroy();
}

export type BazzaPose = 'idle' | 'stride' | 'step' | 'jump' | 'fall' | 'hurt' | 'cheer';

export function prepareArt(scene: Phaser.Scene) {
  const poses: BazzaPose[] = ['idle', 'stride', 'step', 'jump', 'fall', 'hurt', 'cheer'];
  for (const pose of poses) {
    texture(scene, `bazza-${pose}`, 56, 86, (pixel) => {
      const p: Brush = (c, x, y, w, h) => pixel(c, x, y - 3, w, h);
      const airborne = pose === 'jump' || pose === 'fall' || pose === 'hurt';
      const bob = pose === 'step' || pose === 'hurt' ? 1 : 0;
      const head: Brush = (c, x, y, w, h) => p(c, x, y + bob, w, h);

      // Hair sits behind the shoulders and kicks back in motion.
      const tail = pose === 'idle' || pose === 'cheer' ? 4 : 1;
      head(ink, tail, 13, 12 - tail, 9);
      head(ink, tail + 2, 22, 9 - tail, 2);
      head(hair, tail + 1, 14, 10 - tail, 7);
      head(0xa55f3c, tail + 2, 15, 6 - (tail === 4 ? 2 : 0), 2);
      head(0x82432e, tail + 2, 19, 4, 2);

      const boot = (x: number, y: number, color: number) => {
        p(ink, x, y, 7, 5);
        p(color, x + 1, y + 1, 5, 2);
        p(steel, x + 4, y + 2, 2, 1);
      };
      const rearX = pose === 'stride' ? 4 : 9;
      const leadX = pose === 'stride' ? 16 : 14;
      const rearY = pose === 'step' || airborne ? 33 : 36;
      const leadY = pose === 'jump' ? 32 : pose === 'fall' ? 34 : 36;
      p(ink, rearX + 1, 31, 5, rearY - 29);
      p(rust, rearX + 2, 33, 3, rearY - 31);
      p(ink, leadX + 1, 31, 5, leadY - 29);
      p(skin, leadX + 2, 32, 3, leadY - 30);
      boot(rearX, rearY, 0x534141);
      boot(leadX, leadY, 0x775044);

      p(ink, 8, 26, 13, 8);
      p(0x354459, 9, 29, 11, 4);
      p(0x60788b, 10, 30, 4, 2);
      p(ink, 7, 19 + bob, 14, 10);
      p(rust, 8, 20 + bob, 12, 8);
      p(0xff793e, 9, 20 + bob, 10, 5);
      p(cream, 9, 24 + bob, 10, 1);
      p(0x9caeab, 9, 25 + bob, 10, 1);

      head(ink, 8, 9, 13, 11);
      head(hair, 9, 10, 4, 7);
      head(skin, 12, 10, 8, 9);
      head(0xffcd86, 15, 11, 5, 3);
      head(ink, 17, 12, 2, 1);
      head(skin, 20, 13, 2, 3);
      head(hair, 15, 15, 6, 2);
      head(hair, 14, 16, 3, 2);
      head(cream, 17, 17, 3, 1);
      head(rust, 13, 18, 5, 1);

      head(ink, 9, 3, 11, 7);
      head(ink, 7, 8, 16, 3);
      head(gold, 10, 4, 9, 5);
      head(0xe1802d, 8, 8, 14, 2);
      head(cream, 12, 4, 4, 2);
      head(gold, 8, 8, 14, 1);

      const board = pose === 'cheer' ? 4 : pose === 'jump' ? 16 : 20 + bob;
      p(ink, 19, board, 8, 11);
      p(rust, 20, board + 1, 6, 9);
      p(cream, 21, board + 2, 4, 6);
      p(steel, 22, board + 1, 2, 2);
      p(rust, 22, board + 5, 2, 1);
      p(skin, 18, board + 6, 4, 2);
    });
  }

  texture(scene, 'clipboard', 36, 36, (p) => {
    p(ink, 3, 3, 12, 14); p(ink, 6, 1, 6, 3);
    p(gold, 4, 4, 10, 12); p(rust, 4, 14, 10, 2);
    p(cream, 6, 5, 6, 8); p(0xffdf70, 7, 2, 4, 3);
    p(rust, 7, 8, 4, 1); p(rust, 7, 10, 3, 1);
    p(cream, 15, 1, 1, 5); p(cream, 13, 3, 5, 1);
  });
  texture(scene, 'certificate', 36, 36, (p) => {
    p(ink, 1, 3, 16, 12); p(gold, 2, 4, 14, 10);
    p(cream, 3, 5, 12, 8); p(rust, 5, 7, 7, 1);
    p(rust, 5, 9, 4, 1); p(0xb43d42, 11, 9, 3, 7);
    p(gold, 10, 9, 5, 4); p(cream, 12, 10, 1, 2);
  });
  texture(scene, 'coffee', 36, 36, (p) => {
    p(ink, 3, 4, 12, 3); p(ink, 4, 7, 10, 8); p(ink, 5, 15, 8, 2);
    p(cream, 4, 5, 10, 2); p(0xc78362, 5, 7, 8, 8);
    p(0x247977, 5, 9, 8, 4); p(cream, 8, 10, 2, 2);
    p(0xf57755, 10, 1, 2, 4); p(cream, 11, 2, 1, 1);
  });
  texture(scene, 'roll', 36, 36, (p) => {
    p(ink, 1, 7, 16, 7); p(ink, 3, 5, 12, 11);
    p(rust, 2, 8, 14, 5); p(gold, 4, 6, 10, 8);
    p(cream, 4, 7, 9, 2); p(rust, 6, 8, 2, 4);
    p(rust, 10, 8, 2, 4); p(0x753c37, 13, 9, 3, 3);
  });

  texture(scene, 'barrier', 60, 42, (p) => {
    p(ink, 2, 4, 26, 13); p(rust, 3, 5, 24, 11);
    p(0xfa8145, 3, 5, 24, 6);
    for (let x = 5; x < 24; x += 8) {
      p(cream, x + 2, 6, 3, 3); p(cream, x + 1, 9, 3, 3); p(cream, x, 12, 3, 3);
    }
    p(ink, 4, 17, 6, 3); p(ink, 20, 17, 6, 3);
  });
  texture(scene, 'pipe', 58, 52, (p) => {
    p(ink, 5, 3, 19, 22); p(ink, 1, 7, 27, 14);
    p(steel, 5, 5, 18, 18); p(steel, 3, 8, 23, 12);
    p(0xa2aba3, 6, 5, 14, 3); p(0xa2aba3, 4, 8, 6, 10);
    p(ink, 9, 8, 12, 12); p(ink, 7, 10, 16, 8);
    p(0x3c4c5a, 10, 10, 10, 8);
    p(0x667a81, 9, 18, 12, 2);
  });
  texture(scene, 'excavator', 106, 78, (p) => {
    p(ink, 4, 29, 37, 9); p(steel, 6, 31, 33, 5);
    for (let x = 7; x < 39; x += 4) p(0x9aa5a0, x, 32, 2, 3);
    p(ink, 7, 20, 29, 10); p(rust, 8, 21, 27, 8);
    p(gold, 9, 21, 24, 5);
    p(ink, 20, 10, 15, 13); p(gold, 21, 11, 13, 11);
    p(0x477f82, 23, 12, 9, 7); p(0xa6d7bd, 24, 12, 4, 2);
    p(ink, 35, 6, 8, 4); p(ink, 32, 9, 8, 4); p(ink, 40, 9, 6, 5);
    p(gold, 36, 7, 6, 2); p(gold, 34, 10, 5, 2);
    p(ink, 43, 12, 5, 12); p(rust, 44, 12, 3, 10);
    p(ink, 43, 23, 9, 6); p(steel, 44, 24, 6, 3);
  });
  texture(scene, 'debris', 34, 34, (p) => {
    p(ink, 3, 3, 11, 12); p(ink, 1, 6, 15, 7);
    p(steel, 3, 6, 11, 7); p(0x9ba6a2, 4, 4, 9, 5);
    p(0xc5c3a8, 4, 5, 4, 2); p(ink, 9, 6, 1, 4); p(ink, 10, 10, 3, 1);
  });
}

export function drawBackdrop(scene: Phaser.Scene, worldWidth: number) {
  const width = 960;
  const height = 540;
  const parallax = 0.34;
  for (let x = 0, i = 0; x < width + worldWidth * parallax; x += width, i++) {
    scene.add.image(x, 0, 'site-art').setOrigin(0).setDisplaySize(width, height)
      .setScrollFactor(parallax, 0).setFlipX(i % 2 === 1);
  }
  const fence = scene.add.graphics().setScrollFactor(0.68, 1);
  for (let x = 170; x < worldWidth; x += 320) {
    fence.fillStyle(0x35565a, 0.62);
    fence.fillRect(x, 397, 180, 3).fillRect(x, 452, 180, 3);
    for (let post = x; post <= x + 180; post += 45) {
      fence.fillRect(post, 394, 4, 66);
    }
    fence.lineStyle(1, 0x597271, 0.45);
    for (let mesh = x; mesh < x + 180; mesh += 12) {
      fence.lineBetween(mesh, 401, Math.min(mesh + 20, x + 180), 452);
    }
  }
}

export function ground(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number) {
  g.fillStyle(0x493341).fillRect(x, y, width, 80);
  g.fillStyle(0x774741).fillRect(x, y + 8, width, 22);
  g.fillStyle(0x9b5842).fillRect(x, y + 4, width, 10);
  g.fillStyle(0xe4a567).fillRect(x, y, width, 4);
  for (let offset = 6; offset < width - 8; offset += 12) {
    const depth = ((offset * 13 + x) % 55 + 55) % 55;
    const w = Math.min(5 + depth % 7, width - offset);
    g.fillStyle(depth % 2 ? 0x8d5449 : 0x62404a).fillRect(x + offset, y + 13 + depth, w, 2);
    if (depth < 22) g.fillStyle(0xb37452).fillRect(x + offset + 1, y + 7 + depth, 4, 2);
  }
}

export function trench(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number) {
  g.fillStyle(0x201f2c).fillRect(x, y + 5, width, 80);
  g.fillStyle(0x694353).fillRect(x, y + 5, 7, 80).fillRect(x + width - 7, y + 5, 7, 80);
  g.fillStyle(0xb87555).fillRect(x, y + 5, width, 3);
  g.fillStyle(0x463142).fillRect(x + 7, y + 9, width - 14, 13);
  for (const edge of [x - 18, x + width + 3]) {
    g.fillStyle(ink).fillRect(edge + 6, y - 25, 4, 25);
    g.fillStyle(gold).fillRect(edge, y - 23, 15, 9);
    g.fillStyle(ink).fillRect(edge + 3, y - 23, 3, 4).fillRect(edge + 7, y - 18, 3, 4);
  }
}

export function platform(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number) {
  g.fillStyle(ink).fillRect(x, y, w, 18);
  g.fillStyle(steel).fillRect(x + 2, y + 4, w - 4, 11);
  g.fillStyle(0xe0d1a8).fillRect(x, y, w, 3);
  g.fillStyle(0x8c9992).fillRect(x + 2, y + 4, w - 4, 4);
  for (let dx = 9; dx < w - 6; dx += 21) {
    g.fillStyle(0x334655).fillRect(x + dx, y + 10, 8, 3);
    g.fillStyle(0xa9b1a1).fillRect(x + dx, y + 9, 7, 1);
  }
  g.fillStyle(gold).fillRect(x + 3, y + 4, 4, 10).fillRect(x + w - 7, y + 4, 4, 10);
}

export function defectArt(scene: Phaser.Scene, kind: string) {
  const gfx = scene.add.graphics();
  const p: Brush = (c, x, y, w, h) => gfx.fillStyle(c).fillRect(x, y, w, h);
  p(ink, -23, -17, 46, 42);
  p(0xa1a69a, -21, -15, 42, 36);
  p(0xe0cab0, -21, -15, 42, 4);
  p(0x67777b, -21, 17, 42, 5);
  p(0xbdc1ab, -17, -4, 6, 3);
  p(0x838d84, 10, 5, 7, 3);
  if (kind === 'rebar') {
    p(ink, -14, -20, 28, 12);
    for (const x of [-10, 0, 10]) {
      p(ink, x - 2, -29, 6, 23);
      p(rust, x, -28, 3, 20);
      p(0xf7a95b, x, -25, 3, 2);
    }
  } else if (kind === 'bolts') {
    p(steel, -18, -7, 36, 19);
    p(0xc8c9ae, -18, -7, 36, 3);
    p(ink, -13, -2, 8, 8);
    p(ink, 5, -2, 8, 8);
  } else if (kind === 'misaligned') {
    p(ink, -24, -19, 52, 18);
    p(0xb5b59e, -22, -17, 48, 13);
    p(cream, -22, -17, 48, 3);
  } else if (kind === 'workmanship') {
    p(ink, -12, -18, 24, 33);
    p(rust, -10, -17, 20, 29);
    for (let y = -14; y < 12; y += 8) p(gold, -9, y, 18, 2);
    p(cream, -2, -13, 4, 18);
  } else {
    p(ink, -3, -15, 3, 9);
    p(ink, -7, -7, 7, 3);
    p(ink, -8, -6, 3, 10);
    p(ink, -8, 2, 13, 3);
    p(ink, 3, 2, 3, 15);
    p(cream, 6, 6, 2, 10);
  }
  return gfx;
}

export function sparks(scene: Phaser.Scene, x: number, y: number, color = gold, count = 8) {
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count;
    const distance = 19 + (i % 3) * 9;
    const dot = scene.add.rectangle(x, y, i % 2 ? 3 : 5, i % 2 ? 3 : 5, color).setDepth(5);
    scene.tweens.add({
      targets: dot, x: x + Math.cos(angle) * distance, y: y + Math.sin(angle) * distance,
      alpha: 0, duration: 420, ease: 'Quad.Out', onComplete: () => dot.destroy(),
    });
  }
}
