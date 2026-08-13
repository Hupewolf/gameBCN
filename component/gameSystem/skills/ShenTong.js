// ShenTong.js — 1 thần thông (C, JS, CSS, JAVA...) đại diện tiến độ học 1 ngôn
// ngữ/khu vực kiến thức. 5 tầng, mỗi tầng mở ra random 3 nâng cấp chọn 1,
// chọn xong gắn thẳng vào player.passiveUpgrades (tác động ngay, không cần
// trang bị).
//
// Mỗi "upgrade" trong pool là 1 object dạng:
//   { id, name, trigger: 'ON_ATTACK', effect: (player, target, log) => {...} }
// `trigger` phải khớp với string mà Player.triggerUpgrades() được gọi.

export class ShenTong {
    constructor(id, name, availablePool) {
        this.id = id;
        this.name = name;
        this.unlockedTiers = 0;      // 0 -> 5
        this.selectedUpgrades = [];  // tối đa 5 (1 upgrade/tầng)
        this.pool = availablePool;   // kho ~20 nâng cấp khả dụng của thần thông này
    }

    // Pass chứng chỉ -> mở tầng kế tiếp -> trả về 3 lựa chọn random.
    // Trả về null nếu đã max 5 tầng (nơi gọi tự kiểm tra trước khi hiện UI chọn).
    unlockNextTier() {
        if (this.unlockedTiers >= 5) return null;
        this.unlockedTiers++;

        const remaining = this.pool.filter(u => !this.selectedUpgrades.includes(u));
        // Fisher-Yates rút gọn qua sort — đủ dùng với pool nhỏ (~20 phần tử),
        // KHÔNG dùng cho mảng lớn vì độ ngẫu nhiên của .sort(() => random) lệch nhẹ.
        return [...remaining].sort(() => Math.random() - 0.5).slice(0, 3);
    }

    // Gắn 1 trong 3 lựa chọn vào player. Nên gọi ngay sau unlockNextTier(),
    // không lưu tạm 3 lựa chọn ở đâu khác để tránh lệch trạng thái.
    applyUpgrade(player, chosenUpgrade) {
        this.selectedUpgrades.push(chosenUpgrade);
        player.passiveUpgrades.push(chosenUpgrade);
        player.registerShenTong?.(this);

        // Một số nâng cấp chỉ cộng thẳng chỉ số 1 LẦN lúc chọn (vd: +5% chí
        // mạng vĩnh viễn) thay vì kích hoạt mỗi lần đánh -> khai báo onSelect
        // trong data pool (xem shenTongPool.example.js) thay vì effect.
        chosenUpgrade.onSelect?.(player);
    }
}
