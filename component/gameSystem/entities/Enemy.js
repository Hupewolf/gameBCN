// Enemy.js — Character (Base) -> Enemy (Base) -> Creep, Elite, Boss.
// Đúng sơ đồ Polymorphism đã bàn: cả 3 loại đều LÀ 1 Enemy, chỉ khác nhau ở
// bộ kĩ năng (skills) và cooldown đánh thường.
//
//   Creep : chỉ đánh thường                       -> skills = []
//   Elite : đánh thường + 1 Skill                  -> skills = [skill]
//   Boss  : đánh thường + 2 Skill + 1 Ability nội tại
//
// Ability nội tại của Boss TÁI SỬ DỤNG class Ability đã có sẵn ở
// component/battleSystem/Ability.js (bắt buộc override check(), có
// start()/stop() bật/tắt hiệu ứng) — không viết lại 1 hệ thống passive khác
// cho đỡ trùng lặp và đỡ phải học 2 kiểu code cho cùng 1 khái niệm.

import { Character } from '../core/Character.js';
import { Skill } from '../skills/Skill.js';
// Ability (nội tại) không cần import ở đây — Enemy chỉ nhận instance có sẵn
// qua addAbility(), nơi TẠO Ability con (vd: RegenAbility) mới cần import
// từ '../skills/Ability.js' (đã chuyển vào gameSystem, không còn phụ thuộc battleSystem).

export class Enemy extends Character {
    constructor(name, statsConfig, { expReward = 0, coinReward = 0, autoAttackCooldown = 3.0 } = {}) {
        super(name, statsConfig);
        this.expReward = expReward;
        this.coinReward = coinReward;
        this.autoAttackCooldown = autoAttackCooldown; // giây giữa 2 đòn đánh thường tự động
        this.lastAttackTime = 0;
        this.skills = [];       // danh sách Skill (Elite: 1, Boss: 2, Creep: 0)
        this.abilities = [];    // danh sách Ability nội tại (chỉ Boss mới có)
    }

    addSkill(skill) {
        this.skills.push(skill);
        return this;
    }

    addAbility(ability) {
        ability.boss = this; // giữ nguyên tên field `boss` để tương thích Ability.js hiện có
        this.abilities.push(ability);
        return this;
    }

    // Soát lại toàn bộ Ability nội tại — gọi mỗi tick từ BattleEngine.
    // Copy nguyên logic "chỉ start()/stop() khi kết quả ĐỔI" từ Boss.js cũ để
    // hành vi nội tại không bị lệch giữa 2 hệ thống.
    updateAbilities() {
        this.abilities.forEach((ability) => {
            const shouldBeActive = !!ability.check(this);
            if (shouldBeActive && !ability.isActive) {
                ability.isActive = true;
                ability.start();
            } else if (!shouldBeActive && ability.isActive) {
                ability.isActive = false;
                ability.stop();
            }
        });
    }

    // Có skill nào sẵn sàng dùng không (Boss ưu tiên skill mạnh hơn trước —
    // do BattleEngine tự quyết định thứ tự, hàm này chỉ trả về danh sách sẵn sàng)
    getReadySkills(now = Date.now()) {
        return this.skills.filter(s => s.isReady(now));
    }

    canAutoAttack(now = Date.now()) {
        return (now - this.lastAttackTime) >= this.autoAttackCooldown * 1000;
    }

    reset() {
        super.reset();
        this.lastAttackTime = 0;
        this.skills.forEach(s => { s.lastUsedTime = 0; });
        this.abilities.forEach(a => {
            if (a.isActive) { a.isActive = false; a.stop(); }
        });
    }
}

export class Creep extends Enemy {
    constructor(name, statsConfig, rewards = {}) {
        super(name, statsConfig, { ...rewards, autoAttackCooldown: rewards.autoAttackCooldown ?? 3.0 });
    }
}

export class Elite extends Enemy {
    constructor(name, statsConfig, rewards = {}) {
        super(name, statsConfig, { ...rewards, autoAttackCooldown: rewards.autoAttackCooldown ?? 2.5 });
        if (rewards.skill) this.addSkill(new Skill(rewards.skill));
    }
}

export class Boss extends Enemy {
    constructor(name, statsConfig, rewards = {}) {
        super(name, statsConfig, { ...rewards, autoAttackCooldown: rewards.autoAttackCooldown ?? 3.0 });
        (rewards.skills ?? []).forEach(s => this.addSkill(new Skill(s)));
        if (rewards.ability) this.addAbility(rewards.ability);
    }
}

// ----- Ví dụ scale chỉ số theo level người chơi, tránh phải khởi tạo tay
// từng con quái ngoài map (ý tưởng anh Vũ có nhắc: config data + hàm scale) -----
export function scaleEnemyToLevel(enemy, playerLevel) {
    enemy.stats.increaseMaxHp(playerLevel * 15, true);
    enemy.stats.atk += playerLevel * 3;
    enemy.expReward += playerLevel * 5;
    enemy.coinReward += playerLevel * 2;
    return enemy;
}
