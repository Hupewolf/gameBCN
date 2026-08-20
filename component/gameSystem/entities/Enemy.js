// Enemy.js — Character (Base) -> Enemy (Base). Đây là lớp CHA CHUNG cho mọi
// loại quái. Creep/Elite/Boss giờ nằm ở FILE RIÊNG (Creep.js/Elite.js/Boss.js)
// trong cùng thư mục — mỗi loại 1 file để dễ kiểm soát, và sau này TẠO LOẠI
// QUÁI MỚI chỉ cần copy 1 trong 3 file đó làm mẫu, không phải lục trong 1
// file to gồm hết mọi loại.
//
//   Creep : chỉ đánh thường                       -> skills = []
//   Elite : đánh thường + 1 Skill                  -> skills = [skill]
//   Boss  : đánh thường + 2 Skill + 1 Ability nội tại
//
// Mọi thứ DÙNG CHUNG giữa 3 loại (skills, abilities, cooldown đánh thường,
// reset...) nằm HẾT ở đây — Creep/Elite/Boss chỉ khác nhau ở constructor gọi
// super() kèm cấu hình gì, KHÔNG lặp lại logic.
//
// Ability nội tại của Boss TÁI SỬ DỤNG class Ability đã có sẵn ở
// skills/Ability.js (bắt buộc override check(), có start()/stop() bật/tắt
// hiệu ứng) — không viết lại 1 hệ thống passive khác cho đỡ trùng lặp.

import { Character } from '../core/Character.js';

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

// ----- Scale chỉ số quái theo level người chơi, tránh phải khởi tạo tay
// từng con quái ngoài map — dùng CHUNG cho cả Creep/Elite/Boss. -----
export function scaleEnemyToLevel(enemy, playerLevel) {
    enemy.stats.increaseMaxHp(playerLevel * 15, true);
    enemy.stats.atk += playerLevel * 3;
    enemy.expReward += playerLevel * 5;
    enemy.coinReward += playerLevel * 2;
    return enemy;
}
