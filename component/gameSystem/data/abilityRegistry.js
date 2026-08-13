// abilityRegistry.js — Danh mục các "nội tại" (Ability) ĐÃ VIẾT SẴN, designer
// chỉ cần gõ ĐÚNG TÊN (string) trong enemyDatabase.example.js để gắn cho Boss,
// không cần biết Ability.js/Enemy.js là gì.
//
// Ranh giới rõ ràng:
//   - Designer: chọn ability có sẵn trong danh sách bên dưới, chỉnh số liệu
//     (threshold, %,...) ngay tại đây nếu muốn — vẫn chỉ là số, không phải logic.
//   - Lập trình viên: khi cần 1 HÀNH VI HOÀN TOÀN MỚI (chưa từng có), thêm 1
//     class nhỏ ở file này rồi đăng ký vào ABILITY_REGISTRY — CHỈ sửa đúng 1
//     file này, không đụng gì tới Enemy.js/BattleEngine.js/Boss nào khác.

import { Ability } from '../skills/Ability.js';

// ----- 'regen' — hồi máu định kỳ trong lúc còn sống -----
class RegenAbility extends Ability {
    constructor(percentPerTick = 0.01, intervalMs = 3000) {
        super('Hồi phục nội tại');
        this.percentPerTick = percentPerTick;
        this.intervalMs = intervalMs;
        this._timerId = null;
    }
    check(enemy) { return enemy.isAlive; }
    start() {
        this._timerId = setInterval(() => {
            const enemy = this.boss; // field `boss` là tên chung, dùng được cho mọi Enemy (Creep/Elite/Boss)
            if (!enemy || !enemy.isAlive) return;
            enemy.heal(enemy.stats.maxHp * this.percentPerTick);
        }, this.intervalMs);
    }
    stop() {
        clearInterval(this._timerId);
        this._timerId = null;
    }
}

// ----- 'enrage' — dưới ngưỡng máu thì cộng thẳng % ATK, hồi máu lại thì trừ về -----
class EnrageAbility extends Ability {
    constructor(threshold = 0.3, atkBonusPercent = 0.5) {
        super('Cuồng nộ');
        this.threshold = threshold;
        this.atkBonusPercent = atkBonusPercent;
        this._bonusApplied = 0; // lưu đúng số đã cộng để trừ lại chính xác lúc stop()
    }
    check(enemy) { return enemy.stats.hpPercent <= this.threshold; }
    start() {
        const enemy = this.boss;
        this._bonusApplied = Math.floor(enemy.stats.atk * this.atkBonusPercent);
        enemy.stats.atk += this._bonusApplied;
    }
    stop() {
        const enemy = this.boss;
        enemy.stats.atk -= this._bonusApplied;
        this._bonusApplied = 0;
    }
}

// Tên ở đây = tên designer gõ trong enemyDatabase.example.js (field `ability`)
export const ABILITY_REGISTRY = {
    regen: () => new RegenAbility(),
    enrage: () => new EnrageAbility(),
};

// Dùng bởi enemyDatabase.example.js — báo lỗi RÕ RÀNG ngay khi tạo quái nếu
// designer gõ sai tên (thay vì im lặng bỏ qua, dễ làm mất công tìm bug).
export function createAbility(id) {
    const factory = ABILITY_REGISTRY[id];
    if (!factory) {
        throw new Error(
            `Không tìm thấy ability "${id}" trong abilityRegistry.js. ` +
            `Kiểm tra lại tên trong enemyDatabase.example.js, hoặc nhờ lập ` +
            `trình viên thêm ability mới vào ABILITY_REGISTRY.`
        );
    }
    return factory();
}
