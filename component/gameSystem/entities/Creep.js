// Creep.js — Loại quái ĐƠN GIẢN NHẤT: chỉ đánh thường, không skill, không
// ability. Muốn tạo 1 loại quái mới cũng "cấp thấp" giống Creep thì copy
// nguyên file này, đổi tên class + default autoAttackCooldown là xong.

import { Enemy } from './Enemy.js';

export class Creep extends Enemy {
    constructor(name, statsConfig, rewards = {}) {
        super(name, statsConfig, { ...rewards, autoAttackCooldown: rewards.autoAttackCooldown ?? 3.0 });
    }
}
