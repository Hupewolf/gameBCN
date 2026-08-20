// shenTongPool.example.js — VÍ DỤ pool nâng cấp cho thần thông "C" (5/20 nâng
// cấp mẫu, tự bổ sung cho đủ 20). Copy kiểu này ra cho JS/CSS/JAVA... mỗi
// thần thông 1 file riêng trong thư mục data/, rồi import vào nơi khởi tạo
// ShenTong instance.
//
// Mỗi upgrade là 1 object PLAIN (không phải class) để dễ random/so sánh bằng
// includes() trong ShenTong.unlockNextTier() — so sánh object thường theo
// tham chiếu nên object nào cũng phải là 1 instance DUY NHẤT trong pool
// (không tạo lại object mỗi lần gọi hàm, giữ nguyên các const dưới đây).
//
// `desc` chỉ dùng để hiển thị UI (card chọn nâng cấp) — KHÔNG ảnh hưởng logic.

export const C_SHEN_TONG_POOL = [
    {
        id: 'c_upg_01',
        name: 'Kiếm khí',
        desc: 'Đánh thường phóng thêm 1 luồng kiếm khí, gây thêm sát thương.',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.3);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`⚔️ Kiếm khí phóng thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'c_upg_02',
        name: 'Độc thích',
        desc: 'Đánh thường gắn độc, gây sát thương rải rác theo thời gian.',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            // Ví dụ hiệu ứng theo thời gian đơn giản — DoT 3 lần, mỗi 1s
            let ticks = 3;
            const dotDmg = Math.floor(player.stats.atk * 0.1);
            const id = setInterval(() => {
                if (ticks <= 0 || !target.isAlive) { clearInterval(id); return; }
                target.takeDamage(dotDmg, 1.0); // độc luôn trúng, không tính né
                ticks--;
            }, 1000);
            log('☠️ Gắn độc lên kẻ địch!');
        },
    },
    {
        id: 'c_upg_03',
        name: 'Hồi khí',
        desc: 'Mỗi đòn đánh thường hồi lại 1 lượng nhỏ HP tối đa.',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.02);
            player.heal(heal);
            log(`💚 Hồi ${heal} HP từ đòn đánh!`);
        },
    },
    {
        id: 'c_upg_04',
        name: 'Chính xác cương',
        desc: 'Cộng thẳng +5% chính xác, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        // Ví dụ upgrade KHÔNG gây thêm sát thương ngay mà cộng thẳng chỉ số
        // vĩnh viễn — nên áp dụng 1 LẦN lúc applyUpgrade(), không phải mỗi
        // lần đánh. Loại upgrade này nên được xử lý ở ShenTong.applyUpgrade()
        // thay vì trigger, effect ở đây chỉ log để không phá vỡ interface chung.
        effect: (_player, _target, log) => log('🎯 Chính xác cương đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.accuracy += 0.05; },
        statBonus: [{ label: 'Chính xác', value: '+5%' }],
    },
    {
        id: 'c_upg_05',
        name: 'Chí mạng cương',
        desc: 'Cộng thẳng +5% tỉ lệ chí mạng, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('🎯 Chí mạng cương đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.critRate += 0.05; },
        statBonus: [{ label: 'Chí mạng', value: '+5%' }],
    },
    // ... bổ sung cho đủ 20 nâng cấp theo mẫu trên
];
