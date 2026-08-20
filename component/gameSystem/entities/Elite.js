// Elite.js — Đánh thường + ĐÚNG 1 Skill (truyền qua rewards.skill khi tạo).
// Muốn tạo 1 loại quái mới "cấp trung" có đúng 1 chiêu thì copy file này.

import { Enemy } from './Enemy.js';
import { Skill } from '../skills/Skill.js';

export class Elite extends Enemy {
    constructor(name, statsConfig, rewards = {}) {
        super(name, statsConfig, { ...rewards, autoAttackCooldown: rewards.autoAttackCooldown ?? 2.5 });
        if (rewards.skill) this.addSkill(new Skill(rewards.skill));
    }
}
