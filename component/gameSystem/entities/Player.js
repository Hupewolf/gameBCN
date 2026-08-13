// Player.js — Character (Base) -> Player. Đại diện nhân vật CHÍNH trong trận
// đấu / hệ thống tu luyện. LƯU Ý: đây là lớp LOGIC chiến đấu (OOP), khác với
// object `playerState` ở component/header/playerState.js (chỉ là data hiển
// thị HUD, đọc từ localStorage/MockAPI). Khi wiring thật, Player.js nên là
// nguồn dữ liệu chiến đấu, còn playerState chỉ đọc lại để vẽ HUD — tránh có
// 2 nguồn sự thật (xem thêm ghi chú TODO_WIRING ở cuối file).

import { Character } from '../core/Character.js';

const LIFESPAN_MAX_MONTHS_PER_REALM = 1200; // mặc định cảnh giới đầu: 100 năm = 1200 tháng

export class Player extends Character {
    constructor(name, statsConfig = {}) {
        super(name, {
            hp: 200, atk: 25, critRate: 0.1, critDmg: 1.5, dodge: 0.08,
            ...statsConfig,
        });

        // ----- Tiến triển nhân vật -----
        this.level = 1;
        this.exp = 0;
        this.coins = 0;

        // ----- Cảnh giới (10 cảnh giới x 10 tầng) -----
        this.realm = 1;   // 1 -> 10
        this.realmTier = 0; // 0 -> 10 trong mỗi cảnh giới, max 10 thì đủ điều kiện đột phá

        // ----- Sinh tồn -----
        this.lifespanMonths = LIFESPAN_MAX_MONTHS_PER_REALM; // Thọ mệnh, giảm dần theo thời gian (statDecay lo phần giảm)
        this.mindState = 100; // Tâm cảnh (0 -> 100) — năng suất học, tụt nếu không học, tăng khi battle/học

        // ----- Thần thông -----
        this.shenTongs = new Map();     // id ('C', 'JS', 'CSS'...) -> instance ShenTong
        this.passiveUpgrades = [];      // TẤT CẢ nâng cấp đã chọn từ mọi thần thông (tối đa 5/thần thông)

        // ----- Túi đồ (chỉ hiển thị, không tương tác) -----
        this.items = [];
    }

    // Công thức EXP: Polynomial + Exponential nhẹ — càng lên cấp càng cần
    // nhiều exp hơn nhưng không tăng dựng đứng (tránh bực bội). Có thể tinh
    // chỉnh 2 hệ số (100, 1.8, 50) sau khi playtest thực tế.
    getRequiredExp() {
        return Math.floor(100 * Math.pow(this.level, 1.8) + 50 * this.level);
    }

    // Cộng exp, tự động lên cấp (có thể lên NHIỀU cấp cùng lúc nếu exp dư nhiều,
    // vd: phần thưởng lớn) nhờ vòng while thay vì if.
    addExp(amount) {
        this.exp += amount;
        while (this.exp >= this.getRequiredExp()) {
            this.exp -= this.getRequiredExp();
            this.level++;
            this.stats.increaseMaxHp(20, true);
            this.stats.atk += 5;
            this.dispatchEvent(new CustomEvent('levelUp', { detail: { level: this.level } }));
        }
    }

    // ----- Thần thông -----
    registerShenTong(shenTong) {
        this.shenTongs.set(shenTong.id, shenTong);
    }

    // Kích hoạt các nâng cấp có trigger tương ứng — gọi khi Player đánh thường
    // hoặc dùng skill, tuỳ nơi gọi truyền đúng `trigger` string (vd: 'ON_ATTACK').
    // Callback logCallback nhận (message: string) để BattleEngine tự quyết định
    // hiển thị lên UI kiểu gì, Player không đụng tới DOM.
    triggerUpgrades(trigger, target, logCallback = () => {}) {
        this.passiveUpgrades.forEach((upg) => {
            if (upg.trigger === trigger) upg.effect(this, target, logCallback);
        });
    }

    // ----- Sinh tồn -----
    // statDecay.js (đã có sẵn trong dự án) nên gọi các hàm này thay vì tự trừ
    // trực tiếp field, để logic "chết khi về 0" luôn nằm 1 chỗ duy nhất.
    decreaseLifespan(months = 1) {
        this.lifespanMonths = Math.max(0, this.lifespanMonths - months);
        if (this.lifespanMonths === 0 && this.isAlive) {
            this.isAlive = false;
            this.dispatchEvent(new CustomEvent('death', { detail: { character: this, cause: 'lifespan' } }));
        }
    }

    decreaseMindState(amount) {
        this.mindState = Math.max(0, this.mindState - amount);
        if (this.mindState === 0 && this.isAlive) {
            this.isAlive = false;
            this.dispatchEvent(new CustomEvent('death', { detail: { character: this, cause: 'mindState' } }));
        }
    }

    increaseMindState(amount) {
        this.mindState = Math.min(100, this.mindState + amount);
    }

    reset() {
        super.reset();
        // Thọ mệnh / tâm cảnh / exp / level KHÔNG reset ở đây — reset() chỉ
        // dùng để hồi máu vào trận mới, không phải hồi sinh nhân vật.
    }
}

// TODO_WIRING (đọc trước khi tích hợp thật):
// 1. playerState.js hiện đọc trực tiếp localStorage/MockAPI để vẽ HUD (hunger,
//    thirst, stress, xp, level). Khi Player.js đi vào dùng thật, nên chọn 1
//    trong 2 hướng — KHÔNG làm cả 2 nửa vời:
//      a) Player.js là nguồn dữ liệu duy nhất, playerState chỉ format lại để
//         vẽ HUD (Player -> playerState, 1 chiều).
//      b) Giữ playerState như hiện tại (đọc API/localStorage), Player.js chỉ
//         dùng RIÊNG trong lúc battle rồi đồng bộ ngược lại sau khi kết trận
//         (this.player.coins, this.player.exp,... -> gọi API lưu).
// 2. cultivation exp counter (Tu luyện) đang có TODO chờ quyết định mục đích
//    dùng — nếu exp đó cộng thẳng vào Player.addExp() thì gọi lại đúng hàm
//    này, không viết công thức lên cấp riêng ở chỗ khác.
