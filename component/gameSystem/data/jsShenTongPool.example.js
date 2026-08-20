// jsShenTongPool.example.js — mẫu 5/20 nâng cấp cho thần thông JS. Nhân bản
// từ shenTongPool.example.js (thần thông C) — xem file đó để rõ quy tắc
// viết `effect`/`onSelect`. `desc` chỉ dùng để hiển thị UI.

export const JS_SHEN_TONG_POOL = [
    {
        id: 'js_upg_01',
        name: 'Callback ám ảnh',
        desc: 'Đánh thường kích hoạt thêm 1 đòn callback, gây thêm sát thương.',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.35);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`🌀 Callback ám ảnh gây thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'js_upg_02',
        name: 'Async né tránh',
        desc: 'Cộng thẳng +4% né tránh, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('⏳ Async né tránh đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.dodge += 0.04; },
        statBonus: [{ label: 'Né tránh', value: '+4%' }],
    },
    {
        id: 'js_upg_03',
        name: 'Event Loop hồi phục',
        desc: 'Mỗi đòn đánh thường hồi lại 1 lượng nhỏ HP tối đa.',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.015);
            player.heal(heal);
            log(`💚 Event Loop hồi ${heal} HP!`);
        },
    },
    {
        id: 'js_upg_04',
        name: 'Prototype cường hoá',
        desc: 'Cộng thẳng +3 ATK, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('💪 Prototype cường hoá đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.atk += 3; },
        statBonus: [{ label: 'ATK', value: '+3' }],
    },
    {
        id: 'js_upg_05',
        name: 'Chí mạng bất đồng bộ',
        desc: 'Cộng thẳng +5% tỉ lệ chí mạng, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('🎯 Chí mạng bất đồng bộ đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.critRate += 0.05; },
        statBonus: [{ label: 'Chí mạng', value: '+5%' }],
    },
    // ... bổ sung cho đủ 20 nâng cấp theo mẫu trên
];
