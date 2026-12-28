import { describe, it, expect } from 'vitest';
import { Session, loadSave, saveData, rating } from '../src/model';
import { level, totalClips } from '../src/level';

describe('site session', () => {
  it('awards collectibles and inspections only once', () => {
    const s = new Session();
    expect(s.collect('clip1', 'clipboard', 0)).toBe(true);
    expect(s.collect('clip1', 'clipboard', 0)).toBe(false);
    expect(s.inspect('d1')).toBe(true);
    expect(s.inspect('d1')).toBe(false);
    expect(s.score).toBe(350);
  });

  it('applies completion and perfect bonuses once', () => {
    const s = new Session();
    s.collect('clip1', 'clipboard', 0);
    s.inspect('d1');
    s.finish(1, 1);
    expect(s.score).toBe(4100);
    s.finish(1, 1);
    expect(s.score).toBe(4100);
    expect(s.status).toBe('won');
  });

  it('limits damage during invincibility and ends at zero', () => {
    const s = new Session();
    expect(s.damage(0)).toBe(true);
    expect(s.damage(100)).toBe(false);
    s.damage(1500);
    s.damage(3000);
    expect(s.status).toBe('lost');
    expect(s.health).toBe(0);
  });

  it('expires coffee and caps health', () => {
    const s = new Session();
    s.collect('coffee', 'coffee', 100);
    expect(s.powerUntil).toBe(8100);
    s.collect('roll', 'roll', 100);
    expect(s.health).toBe(3);
  });

  it('starts a fresh session and reports ratings', () => {
    const a = new Session();
    a.checkpoint = 1800;
    a.inspect('d');
    const b = new Session();
    expect(b.checkpoint).toBe(100);
    expect(b.inspected.size).toBe(0);
    expect(rating(4, 5)).toBe('Top Quality, Mate');
    expect(rating(5, 5)).toBe('Certified Legend');
  });
});

describe('save data', () => {
  it('recovers from invalid data and saves high scores', () => {
    let value = 'not json';
    const store = {
      getItem: () => value,
      setItem: (_k: string, v: string) => {
        value = v;
      },
    };
    expect(loadSave(store).highScore).toBe(0);
    const data = loadSave(store);
    data.highScore = 4200;
    saveData(data, store);
    expect(loadSave(store).highScore).toBe(4200);
  });
});

describe('level integrity', () => {
  const inTrench = (x: number) => level.trenches.some((t) => x >= t.x && x <= t.x + t.w);

  it('has unique item and defect IDs within level bounds', () => {
    const itemIds = new Set(level.items.map((i) => i.id));
    const defectIds = new Set(level.defects.map((d) => d.id));
    expect(itemIds.size).toBe(level.items.length);
    expect(defectIds.size).toBe(level.defects.length);
    expect(totalClips).toBe(level.items.filter((i) => i.kind === 'clipboard').length);

    for (const item of level.items) {
      expect(item.x).toBeGreaterThan(0);
      expect(item.x).toBeLessThan(level.finish);
      expect(item.y).toBeGreaterThan(0);
      expect(item.y).toBeLessThan(level.ground);
    }
    for (const defect of level.defects) {
      expect(defect.x).toBeGreaterThan(0);
      expect(defect.x).toBeLessThan(level.finish);
      expect(inTrench(defect.x)).toBe(false);
    }
  });

  it('places checkpoints in order on solid ground before the finish', () => {
    let prevX = 0;
    for (const cp of level.checkpoints) {
      expect(cp.x).toBeGreaterThan(prevX);
      expect(cp.x).toBeLessThan(level.finish);
      expect(inTrench(cp.x)).toBe(false);
      expect(inTrench(cp.spawnX)).toBe(false);
      prevX = cp.x;
    }
  });
});
