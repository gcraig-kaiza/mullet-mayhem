export const BALANCE = { clipboard: 100, certificate: 500, defect: 250, completion: 1000, health: 250, all: 1000, powerMs: 8000 } as const;
export type Save = { version: 1; highScore: number; sound: boolean; music: boolean; completed: number; plays: number };
export const defaultSave = (): Save => ({ version: 1, highScore: 0, sound: true, music: true, completed: 0, plays: 0 });
export function loadSave(storage: Pick<Storage, 'getItem'> = localStorage): Save { try { const d = JSON.parse(storage.getItem('mullet-mayhem') || 'null'); if (!d || d.version !== 1) return defaultSave(); return { version: 1, highScore: Number.isFinite(d.highScore) && d.highScore >= 0 ? d.highScore : 0, sound: typeof d.sound === 'boolean' ? d.sound : true, music: typeof d.music === 'boolean' ? d.music : true, completed: Number.isFinite(d.completed) ? d.completed : 0, plays: Number.isFinite(d.plays) ? d.plays : 0 }; } catch { return defaultSave(); } }
export function saveData(data: Save, storage: Pick<Storage, 'setItem'> = localStorage) { try { storage.setItem('mullet-mayhem', JSON.stringify(data)); } catch { /* storage may be unavailable */ } }
export function rating(found: number, total: number) { const p = total ? found / total : 1; return p >= 1 ? 'Certified Legend' : p >= .8 ? 'Top Quality, Mate' : p >= .6 ? 'Not Too Shabby' : p >= .4 ? 'Needs Improvement' : "She'll Be Wrong"; }
export class Session {
 score = 0; health = 3; collected = new Set<string>(); inspected = new Set<string>(); checkpoint = 100; powerUntil = 0; invincibleUntil = 0; status: 'playing'|'won'|'lost' = 'playing';
 collect(id: string, kind: 'clipboard'|'certificate'|'coffee'|'roll', now: number) { if (this.collected.has(id) || this.status !== 'playing') return false; this.collected.add(id); if (kind === 'clipboard') this.score += BALANCE.clipboard; if (kind === 'certificate') this.score += BALANCE.certificate; if (kind === 'coffee') this.powerUntil = now + BALANCE.powerMs; if (kind === 'roll') this.health = Math.min(3, this.health + 1); return true; }
 inspect(id: string) { if (this.inspected.has(id) || this.status !== 'playing') return false; this.inspected.add(id); this.score += BALANCE.defect; return true; }
 damage(now: number) { if (this.status !== 'playing' || now < this.invincibleUntil) return false; this.health--; this.invincibleUntil = now + 1500; if (this.health <= 0) this.status = 'lost'; return true; }
 finish(clipboards: number, defects: number) { if (this.status !== 'playing') return; this.score += BALANCE.completion + this.health * BALANCE.health + (this.clipboards === clipboards ? BALANCE.all : 0) + (this.inspected.size === defects ? BALANCE.all : 0); this.status = 'won'; }
 get clipboards() { return [...this.collected].filter(x => x.startsWith('clip')).length; }
}
