import type Phaser from 'phaser';

type Brush = (color: number, x: number, y: number, w?: number, h?: number) => void;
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
  paint((color, x, y, w = 1, h = 1) => gfx.fillStyle(color).fillRect(x, y, w, h));
  gfx.generateTexture(key, width, height);
  gfx.destroy();
}

export type BazzaPose = 'idle' | 'stride' | 'step' | 'jump' | 'fall' | 'hurt' | 'cheer';

export function prepareArt(scene: Phaser.Scene) {
  const poses: BazzaPose[] = ['idle', 'stride', 'step', 'jump', 'fall', 'hurt', 'cheer'];
  for (const pose of poses) {
    texture(scene, `bazza-${pose}`, 56, 86, (p) => {
      const bob = pose === 'step' || pose === 'hurt' ? 2 : 0;
      const h: Brush = (c, x, y, w = 1, hgt = 1) => p(c, x, y + bob, w, hgt);

      // Flowing mullet behind head/shoulders, kicks back when moving or jumping
      const flow = pose === 'idle' || pose === 'cheer' ? 0 : pose === 'stride' || pose === 'jump' ? 5 : 3;
      const mx = 10 - flow;
      h(ink, mx + 2, 19, 14 + flow, 4);
      h(ink, mx, 23, 15 + flow, 14);
      h(ink, mx + 1, 37, 12 + flow, 5);
      h(ink, mx + 3, 42, 9, 3);
      h(hair, mx + 2, 21, 13 + flow, 16);
      h(hair, mx + 3, 37, 10 + flow, 4);
      h(0x82432e, mx + 2, 24, 9 + flow, 3);
      h(0xa55f3c, mx + 3, 25, 6 + flow, 2);
      h(0x82432e, mx + 3, 31, 8 + flow, 3);
      h(0xa55f3c, mx + 4, 32, 5 + flow, 1);
      h(0x3f221f, mx + 4, 38, 7, 3);

      // Legs & steel-cap work boots (aligned so soles land at y = 76)
      const boot = (x: number, y: number, leather: number, shade: number) => {
        p(ink, x, y, 14, 10);
        p(leather, x + 2, y + 2, 10, 5);
        p(0x9a6b56, x + 3, y + 2, 5, 2);
        p(steel, x + 9, y + 3, 3, 3);
        p(0xa9b7c0, x + 10, y + 3, 2, 1);
        p(shade, x + 1, y + 7, 12, 2);
        // Boot sole tread
        p(ink, x + 1, y + 9, 3, 1);
        p(ink, x + 6, y + 9, 3, 1);
        p(ink, x + 10, y + 9, 3, 1);
      };

      const rearX = pose === 'stride' ? 8 : pose === 'jump' ? 14 : 17;
      const leadX = pose === 'stride' ? 31 : pose === 'jump' ? 28 : 26;
      const rearY = pose === 'step' ? 62 : pose === 'jump' ? 60 : pose === 'fall' ? 63 : pose === 'hurt' ? 61 : 66;
      const leadY = pose === 'jump' ? 58 : pose === 'fall' ? 64 : pose === 'hurt' ? 63 : 66;

      // Rear leg
      p(ink, rearX + 2, 54, 10, rearY - 52);
      p(0xd1854a, rearX + 4, 55, 6, rearY - 54);
      p(cream, rearX + 3, rearY - 3, 8, 3);
      // Lead leg
      p(ink, leadX + 2, 54, 10, leadY - 52);
      p(skin, leadX + 4, 55, 6, leadY - 54);
      p(0xffcd86, leadX + 5, 56, 2, Math.max(0, leadY - 58));
      p(cream, leadX + 3, leadY - 3, 8, 3);

      boot(rearX, rearY, 0x5c4642, 0x382a2a);
      boot(leadX, leadY, 0x7c5344, 0x4c332d);

      // Navy tradie cargo shorts
      p(ink, 16, 46 + bob, 24, 14);
      p(0x2d3a4d, 18, 48 + bob, 20, 10);
      p(0x435770, 19, 49 + bob, 16, 6);
      p(0x60788b, 20, 51 + bob, 6, 4); // Cargo pocket
      p(ink, 26, 54 + bob, 2, 6); // Shorts split
      // Belt & buckle
      p(0x3a2824, 18, 46 + bob, 20, 3);
      p(gold, 26, 46 + bob, 4, 3);

      // Hi-vis orange shirt with silver reflective tape
      p(ink, 14, 30 + bob, 28, 18);
      p(rust, 16, 32 + bob, 24, 14);
      p(0xff793e, 17, 32 + bob, 22, 11);
      p(0xff9b54, 19, 32 + bob, 14, 4); // Shoulder highlight
      // Reflective tape: horizontal band + vertical braces
      p(0x9caeab, 17, 40 + bob, 22, 3);
      p(cream, 17, 40 + bob, 22, 1);
      p(0x9caeab, 19, 32 + bob, 3, 9);
      p(0x9caeab, 32, 32 + bob, 3, 9);
      p(cream, 19, 32 + bob, 1, 8);
      p(cream, 32, 32 + bob, 1, 8);

      // Back arm (left side of torso)
      const backArmY = pose === 'cheer' ? 18 : pose === 'jump' ? 28 : 34 + bob;
      p(ink, 11, backArmY, 6, 12);
      p(0xff793e, 12, backArmY + 1, 4, 5);
      p(skin, 12, backArmY + 6, 4, 5);

      // Head & face
      h(ink, 16, 12, 24, 20);
      h(hair, 18, 14, 7, 13); // Sideburns / hair at temple
      h(skin, 23, 14, 15, 16);
      h(0xffcd86, 26, 15, 10, 5); // Forehead highlight
      h(skin, 38, 19, 4, 5); // Nose
      h(0xffcd86, 38, 20, 2, 2);
      h(0xd8874b, 22, 20, 3, 4); // Ear

      // Eye expression
      if (pose === 'hurt') {
        h(ink, 31, 17, 4, 2);
        h(ink, 32, 19, 3, 2);
      } else if (pose === 'cheer') {
        h(ink, 31, 18, 5, 2);
      } else {
        h(0xffffff, 31, 17, 4, 3);
        h(ink, 33, 17, 2, 3);
      }

      // Bushy Aussie 'stache & grin
      h(hair, 28, 23, 12, 4);
      h(0x82432e, 30, 23, 8, 2);
      h(hair, 26, 25, 4, 3);
      h(cream, 32, 27, 5, 2);
      h(rust, 27, 28, 9, 2);

      // Yellow construction hard hat
      h(ink, 17, 2, 22, 12);
      h(ink, 14, 10, 30, 5); // Brim outline
      h(gold, 19, 4, 18, 8);
      h(0xffe178, 22, 4, 10, 3); // Crown highlight
      h(0xffe178, 26, 2, 4, 3); // Top ridge
      h(0xe1802d, 19, 10, 18, 2); // Hat band shadow
      h(0xe1802d, 16, 11, 26, 3); // Brim
      h(gold, 16, 11, 26, 1); // Brim top highlight

      // Clipboard & front arm
      const board = pose === 'cheer' ? 6 : pose === 'jump' ? 28 : pose === 'hurt' ? 32 : 35 + bob;
      p(ink, 36, board, 15, 20);
      p(rust, 38, board + 2, 11, 16);
      p(gold, 39, board + 2, 9, 14);
      p(cream, 40, board + 4, 7, 11);
      p(steel, 41, board + 1, 5, 4); // Metal clip
      p(0x9caeab, 42, board + 2, 3, 1);
      p(rust, 41, board + 7, 4, 1); // Inspection lines
      p(0x2d8a68, 41, board + 10, 5, 1); // Green tick line
      // Hand gripping clipboard
      p(ink, 33, board + 9, 8, 6);
      p(skin, 34, board + 10, 6, 4);
    });
  }

  // Golden quality clipboard (36x36)
  texture(scene, 'clipboard', 36, 36, (p) => {
    p(ink, 6, 4, 24, 28);
    p(ink, 12, 1, 12, 6);
    p(rust, 8, 6, 20, 24);
    p(gold, 8, 6, 20, 21);
    p(0xffe178, 9, 7, 18, 3);
    // Paper sheet
    p(cream, 11, 9, 14, 18);
    p(0xffffff, 12, 10, 12, 3);
    // Silver clip
    p(steel, 13, 3, 10, 5);
    p(0xb7c6cd, 14, 3, 8, 2);
    // Checkmarks & lines
    p(0x2d8a68, 13, 14, 3, 2);
    p(rust, 17, 14, 6, 2);
    p(0x2d8a68, 13, 18, 3, 2);
    p(rust, 17, 18, 5, 2);
    p(rust, 13, 22, 9, 2);
    // Sparkle
    p(0xffffff, 30, 3, 2, 8);
    p(0xffffff, 27, 6, 8, 2);
  });

  // Prestigious quality certificate with wax seal & ribbons (36x36)
  texture(scene, 'certificate', 36, 36, (p) => {
    // Ribbon tails
    p(ink, 21, 21, 9, 13);
    p(0x9e2b32, 23, 22, 5, 10);
    p(0xd6454d, 24, 22, 2, 9);
    // Certificate frame
    p(ink, 2, 5, 32, 23);
    p(gold, 4, 7, 28, 19);
    p(0xffe178, 4, 7, 28, 2);
    p(cream, 6, 9, 24, 15);
    p(0xffffff, 7, 10, 22, 3);
    // Header & ruled lines
    p(rust, 9, 12, 14, 2);
    p(0x8a7965, 9, 16, 11, 1);
    p(0x8a7965, 9, 19, 9, 1);
    // Gold-rimmed crimson wax seal
    p(ink, 20, 17, 11, 11);
    p(gold, 21, 18, 9, 9);
    p(0xc9383f, 22, 19, 7, 7);
    p(0xff7e78, 24, 21, 2, 2);
  });

  // Iced coffee ("SMOKO") cup with lid & striped straw (36x36)
  texture(scene, 'coffee', 36, 36, (p) => {
    // Angled straw
    p(ink, 19, 1, 5, 9);
    p(0xf57755, 20, 2, 3, 7);
    p(cream, 20, 4, 3, 2);
    // Domed lid
    p(ink, 7, 7, 22, 6);
    p(cream, 9, 9, 18, 3);
    p(0xffffff, 11, 9, 10, 1);
    // Tapered cup body
    p(ink, 8, 13, 20, 19);
    p(ink, 10, 30, 16, 4);
    p(0xc78362, 10, 14, 16, 16); // Iced coffee fill
    p(0xe5a882, 11, 15, 5, 13); // Highlight
    p(0x8f563e, 22, 15, 3, 13); // Shadow
    // Teal brand sleeve + logo
    p(0x247977, 10, 18, 16, 8);
    p(0x3ca39a, 11, 19, 6, 6);
    p(cream, 16, 20, 4, 4);
  });

  // Golden flaky-pastry Aussie sausage roll (36x36)
  texture(scene, 'roll', 36, 36, (p) => {
    // Outer silhouette
    p(ink, 2, 12, 32, 14);
    p(ink, 5, 9, 26, 20);
    // Savoury meat ends peeking out left & right
    p(0x753c37, 4, 14, 4, 10);
    p(0x9e5045, 5, 16, 2, 5);
    p(0x753c37, 28, 14, 4, 10);
    p(0x9e5045, 29, 16, 2, 5);
    // Golden baked puff pastry body
    p(0xd98336, 7, 11, 22, 16);
    p(gold, 8, 11, 20, 12);
    p(0xffe178, 10, 12, 16, 4);
    // Flaky diagonal pastry score marks
    p(rust, 12, 12, 3, 9);
    p(rust, 18, 12, 3, 9);
    p(rust, 24, 12, 3, 9);
    p(0xffe178, 11, 13, 1, 5);
    p(0xffe178, 17, 13, 1, 5);
    p(0xffe178, 23, 13, 1, 5);
    // Sesame / herb flecks on top
    p(cream, 14, 12, 2, 1);
    p(cream, 21, 14, 2, 1);
    p(0x5b7c4f, 16, 13, 1, 1);
    p(0x5b7c4f, 26, 13, 1, 1);
    // Toasted bottom crust
    p(0x9f4b28, 8, 24, 20, 3);
  });

  // Roadwork barrier with reflective stripes & amber beacon (60x42)
  texture(scene, 'barrier', 60, 42, (p) => {
    // Amber warning beacon on top
    p(ink, 26, 1, 8, 7);
    p(gold, 28, 3, 4, 4);
    p(0xffffff, 29, 3, 2, 2);
    // Main barrier board
    p(ink, 4, 8, 52, 25);
    p(rust, 6, 10, 48, 21);
    p(0xfa8145, 6, 10, 48, 14);
    // Diagonal cream reflective stripes
    for (let x = 10; x < 48; x += 15) {
      p(cream, x + 4, 11, 6, 5);
      p(cream, x + 2, 16, 6, 6);
      p(cream, x, 22, 6, 7);
    }
    // Weighted feet
    p(ink, 8, 33, 12, 7);
    p(ink, 40, 33, 12, 7);
    p(steel, 10, 34, 8, 4);
    p(steel, 42, 34, 8, 4);
  });

  // Concrete storm pipe (58x52)
  texture(scene, 'pipe', 58, 52, (p) => {
    p(ink, 10, 5, 38, 42);
    p(ink, 2, 13, 54, 28);
    p(steel, 10, 8, 36, 36);
    p(steel, 5, 15, 46, 24);
    p(0xa2aba3, 12, 8, 28, 7);
    p(0xa2aba3, 7, 15, 12, 18);
    p(0xc5c3a8, 14, 10, 14, 3);
    // Inner bore
    p(ink, 18, 15, 24, 24);
    p(ink, 14, 19, 32, 16);
    p(0x2d3a46, 19, 18, 22, 18);
    p(0x3c4c5a, 21, 20, 18, 12);
    p(0x667a81, 18, 34, 24, 4);
  });

  // Mini excavator (106x78)
  texture(scene, 'excavator', 106, 78, (p) => {
    // Tracks & rollers
    p(ink, 8, 58, 74, 18);
    p(0x323b45, 12, 61, 66, 12);
    p(steel, 14, 62, 62, 8);
    for (let x = 15; x < 74; x += 9) {
      p(ink, x, 63, 5, 6);
      p(0x9aa5a0, x + 1, 64, 3, 4);
    }
    // Lower chassis
    p(ink, 14, 40, 58, 20);
    p(rust, 16, 42, 54, 16);
    p(gold, 18, 42, 48, 10);
    p(0xffe178, 20, 43, 30, 3);
    // Cab & tinted glass
    p(ink, 40, 18, 30, 26);
    p(gold, 42, 20, 26, 22);
    p(0x477f82, 46, 23, 18, 14);
    p(0xa6d7bd, 48, 24, 8, 4); // Glass reflection
    // Exhaust pipe
    p(ink, 35, 24, 5, 16);
    p(steel, 36, 25, 3, 14);
    // Boom & dipper arm
    p(ink, 68, 12, 18, 8);
    p(ink, 64, 18, 16, 8);
    p(ink, 80, 18, 12, 10);
    p(gold, 70, 14, 14, 4);
    p(gold, 68, 20, 11, 4);
    p(ink, 86, 24, 10, 24);
    p(rust, 88, 25, 6, 21);
    p(0xa9b7c0, 82, 27, 4, 12); // Hydraulic piston
    // Toothed steel bucket
    p(ink, 86, 46, 18, 12);
    p(steel, 88, 48, 13, 7);
    p(0x9aa5a0, 90, 49, 8, 2);
  });

  // Falling concrete debris (34x34)
  texture(scene, 'debris', 34, 34, (p) => {
    p(ink, 6, 5, 22, 24);
    p(ink, 2, 11, 30, 14);
    p(steel, 6, 11, 22, 14);
    p(0x9ba6a2, 8, 8, 18, 10);
    p(0xc5c3a8, 9, 9, 8, 4);
    p(ink, 17, 12, 2, 8);
    p(ink, 19, 19, 6, 2);
    // Exposed rusty rebar tip
    p(rust, 26, 9, 5, 3);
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
  const p: Brush = (c, x, y, w = 1, h = 1) => gfx.fillStyle(c).fillRect(x, y, w, h);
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
