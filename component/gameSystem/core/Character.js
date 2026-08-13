// Character.js — Lớp CHA cho mọi thực thể có thể chiến đấu (Player, Creep,
// Elite, Boss). Đây là chỗ gom logic tính né/chí mạng/sát thương DÙNG CHUNG,
// để Player và Enemy không phải viết lại 2 lần (tránh 2 công thức lệch nhau
// -> bug khó tìm).
//
// Character extends EventTarget — GIỐNG HỆT cách Boss.js hiện tại đang làm
// (component/battleSystem/Boss.js). Lý do dùng lại pattern này thay vì
// callback/console.log như bản nháp: 1 hành động (nhận sát thương) có thể kích
// hoạt NHIỀU việc cùng lúc ở UI (số dmg bay lên, rung khung hình, cập nhật
// thanh máu,...) mà Character không cần biết UI là gì. BattleEngine hay
// BattleManager chỉ việc addEventListener('damage'/'death') là xong.
//
// KHÔNG dùng field `hp` rời — mọi chỉ số (kể cả hp/maxHp) đều nằm trong
// this.stats (instance của Stats). Tránh tình trạng có 2 nguồn sự thật
// (this.hp và this.stats.hp) dễ lệch nhau.

import { Stats } from './Stats.js';

export class Character extends EventTarget {
    constructor(name, statsConfig = {}) {
        super();
        this.name = name;
        this.stats = new Stats(statsConfig);
        this.isAlive = true;
    }

    // ----- Nhận sát thương -----
    // @param {number} amount - sát thương thô (đã tính base/skill multiplier)
    // @param {number} attackerAccuracy - stats.accuracy của bên tấn công, mặc định 1.0 (100%)
    // @returns {{damage:number, isDodged:boolean}}
    takeDamage(amount, attackerAccuracy = 1.0) {
        if (!this.isAlive) return { damage: 0, isDodged: false };

        // effectiveDodge = né của mình - (chính xác đối thủ vượt mốc 100%)
        // accuracy gốc luôn là 1.0 (100%) chứ không phải 0, nên phần "vượt mốc"
        // là (attackerAccuracy - 1.0). Né càng cao hoặc đối thủ càng thiếu
        // chính xác thì effectiveDodge càng lớn -> càng dễ né.
        const effectiveDodge = Math.max(0, this.stats.dodge - (attackerAccuracy - 1.0));

        if (Math.random() < effectiveDodge) {
            this.dispatchEvent(new CustomEvent('dodge', { detail: { character: this } }));
            return { damage: 0, isDodged: false };
        }

        const dmg = Math.max(0, Math.round(amount));
        this.stats.hp = Math.max(0, this.stats.hp - dmg);

        this.dispatchEvent(new CustomEvent('damage', {
            detail: { amount: dmg, hp: this.stats.hp, maxHp: this.stats.maxHp, character: this },
        }));

        if (this.stats.hp === 0 && this.isAlive) {
            this.isAlive = false;
            this.dispatchEvent(new CustomEvent('death', { detail: { character: this } }));
        }

        return { damage: dmg, isDodged: false };
    }

    // Hồi máu — không vượt quá maxHp, không hồi khi đã chết
    heal(amount) {
        if (!this.isAlive) return;
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + Math.max(0, Math.round(amount)));
        this.dispatchEvent(new CustomEvent('heal', { detail: { hp: this.stats.hp, maxHp: this.stats.maxHp } }));
    }

    // Tính sát thương đòn ĐÁNH THƯỜNG (dùng khi trả lời trắc nghiệm đúng, hoặc
    // Enemy auto-attack theo cooldown). Skill riêng (Skill.js) có công thức
    // nhân hệ số damageMultiplier riêng, KHÔNG gọi hàm này.
    calculateAttackDamage() {
        const isCrit = Math.random() < this.stats.critRate;
        const baseDmg = this.stats.atk + this.stats.bonusDmg;
        const finalDmg = isCrit ? baseDmg * this.stats.critDmg : baseDmg;
        return { damage: Math.floor(finalDmg), isCrit };
    }

    // Reset lại để đánh trận mới (map lại từ pool, không tạo instance mới
    // cho tốn bộ nhớ) — enemy trên map giữ nguyên instance, chỉ reset khi vào trận
    reset() {
        this.stats.hp = this.stats.maxHp;
        this.isAlive = true;
    }
}
