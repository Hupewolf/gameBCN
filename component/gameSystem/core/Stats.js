// Stats.js — Khối chỉ số chiến đấu dùng chung cho MỌI Character (Player, Creep,
// Elite, Boss). Tách riêng thành 1 class thay vì nhét thẳng field vào Character
// để sau này dễ mở rộng (buff/debuff tạm thời, cộng trừ chỉ số theo trang bị,...)
// mà không phải sửa logic của Character.
//
// Không truyền field nào thì lấy giá trị mặc định — không truyền thì 100 hp,
// truyền thì ghi đè đúng field đó (destructuring + default value).
//
// Cách dùng:
//   const stats = new Stats({ hp: 200, atk: 25, critRate: 0.1 });

export class Stats {
    constructor({
        hp = 100,
        atk = 10,
        critRate = 0.05,   // Tỉ lệ chí mạng (0 -> 1)
        critDmg = 1.5,     // Hệ số sát thương khi chí mạng (x1.5)
        dodge = 0.05,      // Tỉ lệ né tránh (0 -> 1)
        accuracy = 1.0,    // Độ chính xác — mốc gốc LUÔN LÀ 1.0 (100%), không phải 0
        bonusDmg = 0,      // Sát thương cộng thêm (flat, cộng sau atk)
    } = {}) {
        this.maxHp = hp;
        this.hp = hp;
        this.atk = atk;
        this.critRate = critRate;
        this.critDmg = critDmg;
        this.dodge = dodge;
        this.accuracy = accuracy;
        this.bonusDmg = bonusDmg;
    }

    // % HP còn lại, dùng để vẽ thanh máu hoặc làm điều kiện cho Ability (nội tại)
    get hpPercent() {
        return this.maxHp > 0 ? this.hp / this.maxHp : 0;
    }

    // Cộng thêm max HP (vd: lên cấp) và hồi đầy — dùng trong Player.addExp()
    increaseMaxHp(amount, fullHeal = true) {
        this.maxHp = Math.max(1, this.maxHp + amount);
        if (fullHeal) this.hp = this.maxHp;
        else this.hp = Math.min(this.hp, this.maxHp);
    }
}
