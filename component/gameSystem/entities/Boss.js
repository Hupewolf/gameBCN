// Boss.js — Đánh thường + NHIỀU Skill (mảng rewards.skills, thường 2) + 1
// Ability nội tại (rewards.ability, instance có sẵn — xem data/abilityRegistry.js
// để tạo instance đúng cách). Muốn tạo 1 loại quái mới "cấp cao" nhiều chiêu
// + nội tại thì copy file này.

import { Enemy } from './Enemy.js';
import { Skill } from '../skills/Skill.js';

export class Boss extends Enemy {
    constructor(name, statsConfig, rewards = {}) {
        super(name, statsConfig, { ...rewards, autoAttackCooldown: rewards.autoAttackCooldown ?? 3.0 });
        (rewards.skills ?? []).forEach(s => this.addSkill(new Skill(s)));
        if (rewards.ability) this.addAbility(rewards.ability);
    }
}
