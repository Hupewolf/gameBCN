// Skill.js — Kĩ năng CHỦ ĐỘNG, tự động tung theo hồi chiêu (cooldown), KHÔNG
// theo lượt. Dùng cho "2 kĩ năng theo thời gian" của Boss, "1 kĩ năng" của
// Elite, hoặc kĩ năng chủ động của thần thông sau này.
//
// PHÂN BIỆT với Ability.js (component/battleSystem/Ability.js) đang có sẵn:
//   - Ability  = cơ chế BỊ ĐỘNG, bật/tắt theo ĐIỀU KIỆN (vd: máu < 50% thì
//                glitch màn hình). Không tự gây sát thương, chỉ đổi trạng thái.
//                -> Dùng làm "1 nội tại" của Boss, TÁI SỬ DỤNG file cũ luôn,
//                   không viết lại.
//   - Skill    = cơ chế CHỦ ĐỘNG, tự activate khi ĐỦ THỜI GIAN hồi chiêu, và
//                gây sát thương trực tiếp lên target.
// Boss = đánh thường (Character.calculateAttackDamage) + 2 Skill + 1 Ability.
// Elite = đánh thường + 1 Skill. Creep = chỉ đánh thường (không cần Skill).
//
// Cách dùng:
//   const skill = new Skill({ name: 'Stack Overflow', cooldown: 9, damageMultiplier: 2.2 });
//   if (skill.isReady()) skill.cast(boss, player);

export class Skill {
    constructor({ name, cooldown, damageMultiplier = 1.0, effect = null }) {
        this.name = name;
        this.cooldown = cooldown;               // giây
        this.damageMultiplier = damageMultiplier; // hệ số nhân vào atk của caster
        this.effect = effect;                    // hàm phụ (độc, hồi máu,...), tuỳ chọn: (caster, target) => void
        this.lastUsedTime = 0;                   // timestamp lần dùng gần nhất
    }

    // Kiểm tra đã hồi xong chưa. `now` truyền vào từ BattleEngine để cả battle
    // dùng chung 1 mốc thời gian, tránh gọi Date.now() rải rác nhiều chỗ.
    isReady(now = Date.now()) {
        return (now - this.lastUsedTime) >= this.cooldown * 1000;
    }

    // Tung skill: caster gây sát thương lên target theo damageMultiplier.
    // Cập nhật lastUsedTime NGAY LẬP TỨC (trước khi tính toán gì khác) để
    // tránh trường hợp game loop gọi cast() 2 lần liên tiếp trong cùng 1 tick
    // do lỗi logic ở nơi gọi -> đây là điểm hay bug nhất nếu quên set trước.
    cast(caster, target) {
        this.lastUsedTime = Date.now();

        const rawDmg = Math.floor(caster.stats.atk * this.damageMultiplier + caster.stats.bonusDmg);
        const result = target.takeDamage(rawDmg, caster.stats.accuracy);

        if (this.effect) this.effect(caster, target);

        return { skillName: this.name, damage: result.damage, isDodged: result.isDodged };
    }
}
