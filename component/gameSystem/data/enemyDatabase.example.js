// enemyDatabase.example.js — ĐÂY LÀ FILE DUY NHẤT designer cần mở để THÊM 1
// CON QUÁI MỚI (Creep/Elite/Boss). Copy file này thành enemyDatabase.js thật
// rồi chỉnh, không cần hiểu Enemy.js/Character.js/BattleEngine.js hoạt động
// thế nào.
//
// ===== HƯỚNG DẪN THÊM 1 CON QUÁI MỚI (không cần code) =====
//   1. Copy nguyên 1 block trong ENEMY_DATABASE bên dưới (chọn block cùng
//      `type` với loại quái muốn thêm: 'creep' / 'elite' / 'boss').
//   2. Đổi KEY (vd: BUG_404 -> BUG_500) — đây là "mã định danh", dùng để gọi
//      createEnemyFromConfig('BUG_500') ở chỗ khác trong code.
//   3. Đổi name, stats (hp/atk/critRate/critDmg/dodge/accuracy/bonusDmg —
//      thiếu field nào thì tự lấy mặc định, xem core/Stats.js).
//   4. Đổi rewards.expReward / coinReward / autoAttackCooldown (giây giữa 2
//      đòn đánh thường).
//   5. spawnWeight = trọng số random khi tự sinh quái trên map (số càng lớn
//      càng dễ gặp). Không bắt buộc cộng đúng 100, hàm random tự tính tỉ lệ.
//   6. Riêng Elite: có thêm field `skill` (1 object). Riêng Boss: có thêm
//      field `skills` (mảng, có thể nhiều hơn 2 nếu muốn) và `ability`
//      (tên string, LẤY TỪ danh sách có sẵn trong abilityRegistry.js — không
//      gõ tuỳ ý, gõ sai tên sẽ báo lỗi rõ ràng ngay khi tạo quái).
//   7. XONG. Không cần sửa Creep.js/Elite.js/Boss.js/BattleEngine.js hay bất
//      kỳ file code nào khác — createEnemyFromConfig() tự đọc field `type`
//      để tạo đúng Creep/Elite/Boss (mỗi loại nằm 1 file riêng trong
//      entities/, xem entities/Enemy.js để rõ vì sao tách vậy).
//
// ===== MUỐN 1 NỘI TẠI (ability) HOÀN TOÀN MỚI, CHƯA CÓ SẴN? =====
//   Đó là lúc CẦN lập trình viên — mở data/abilityRegistry.js, thêm 1 class
//   nhỏ + đăng ký tên vào ABILITY_REGISTRY (xem hướng dẫn ngay đầu file đó).
//   Sau khi có tên mới trong registry thì designer lại tự do dùng tên đó ở
//   đây, không cần đụng code nữa.

import { scaleEnemyToLevel } from '../entities/Enemy.js';
import { Creep } from '../entities/Creep.js';
import { Elite } from '../entities/Elite.js';
import { Boss } from '../entities/Boss.js';
import { createAbility } from './abilityRegistry.js';

export const ENEMY_DATABASE = {

    // ----- CREEP: chỉ đánh thường, không cần skill/ability -----
    BUG_404: {
        type: 'creep',
        name: 'Sâu Bug 404',
        spawnWeight: 60,
        stats: { hp: 60, atk: 8 },
        rewards: { expReward: 10, coinReward: 5, autoAttackCooldown: 3.0 },
    },

    // ----- ELITE: đánh thường + đúng 1 skill -----
    THREAD_KILLER: {
        type: 'elite',
        name: 'Kẻ Huỷ Diệt Luồng',
        spawnWeight: 30,
        stats: { hp: 150, atk: 15 },
        rewards: { expReward: 40, coinReward: 20, autoAttackCooldown: 2.5 },
        skill: { name: 'Nhiễu tín hiệu', cooldown: 6.0, damageMultiplier: 1.6 },
    },

    // ----- BOSS: đánh thường + nhiều skill (thường 2) + 1 ability nội tại -----
    NULL_POINTER: {
        type: 'boss',
        name: 'Trùm NullPointerException',
        spawnWeight: 5,
        stats: { hp: 1000, atk: 40, critRate: 0.2 },
        rewards: { expReward: 500, coinReward: 250 },
        skills: [
            { name: 'Memory Leak', cooldown: 5.0, damageMultiplier: 1.4 },
            { name: 'Stack Overflow', cooldown: 9.0, damageMultiplier: 2.2 },
        ],
        ability: 'regen', // tên có sẵn trong abilityRegistry.js
    },
    DDOS: {
        type: 'boss',
        name: 'Trùm DDoS Attacker',
        spawnWeight: 5,
        stats: { hp: 1500, atk: 30, critRate: 0.1 },
        rewards: { expReward: 650, coinReward: 300 },
        skills: [
            { name: 'SYN Flood', cooldown: 3.5, damageMultiplier: 1.2 },
            { name: 'HTTP Packet Storm', cooldown: 7.0, damageMultiplier: 2.0 },
        ],
        ability: 'enrage',
    },

    // ... thêm quái mới bằng cách copy 1 trong 3 block trên
};

// ----- Factory: đọc field `type` trong config, tự tạo đúng class -----
// Đây là NƠI DUY NHẤT biết Creep/Elite/Boss là gì — designer không cần biết.
export function createEnemyFromConfig(key) {
    const cfg = ENEMY_DATABASE[key];
    if (!cfg) throw new Error(`Không tìm thấy enemy config: "${key}" trong enemyDatabase.js`);

    switch (cfg.type) {
        case 'creep':
            return new Creep(cfg.name, cfg.stats, cfg.rewards);

        case 'elite':
            return new Elite(cfg.name, cfg.stats, { ...cfg.rewards, skill: cfg.skill });

        case 'boss': {
            const boss = new Boss(cfg.name, cfg.stats, { ...cfg.rewards, skills: cfg.skills });
            if (cfg.ability) boss.addAbility(createAbility(cfg.ability));
            return boss;
        }

        default:
            throw new Error(`Config "${key}" có type "${cfg.type}" không hợp lệ (chỉ nhận creep/elite/boss).`);
    }
}

// ----- Random 1 quái theo spawnWeight (weighted random, dùng cho spawn ngoài map) -----
export function createRandomEnemy() {
    const entries = Object.entries(ENEMY_DATABASE);
    const totalWeight = entries.reduce((sum, [, cfg]) => sum + (cfg.spawnWeight ?? 1), 0);

    let roll = Math.random() * totalWeight;
    for (const [key, cfg] of entries) {
        roll -= cfg.spawnWeight ?? 1;
        if (roll <= 0) return createEnemyFromConfig(key);
    }
    // fallback phòng lỗi làm tròn số thực — không bao giờ nên rơi vào đây
    return createEnemyFromConfig(entries[0][0]);
}

// Random + scale theo level người chơi (dùng khi spawn trên map tông môn)
export function createRandomEnemyScaled(playerLevel = 1) {
    return scaleEnemyToLevel(createRandomEnemy(), playerLevel);
}
