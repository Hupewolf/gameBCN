// javaShenTongPool.example.js — mẫu 5/20 nâng cấp cho thần thông Java. `desc`
// chỉ dùng để hiển thị UI.

export const JAVA_SHEN_TONG_POOL = [
    {
        id: 'java_upg_01',
        name: 'Đóng gói cương giáp',
        desc: 'Cộng thẳng +6% né tránh, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('🛡️ Đóng gói cương giáp đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.dodge += 0.06; },
        statBonus: [{ label: 'Né tránh', value: '+6%' }],
    },
    {
        id: 'java_upg_02',
        name: 'Kế thừa trọng kích',
        desc: 'Đánh thường gây thêm 1 đòn trọng kích kế thừa.',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.4);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`⚔️ Kế thừa trọng kích gây thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'java_upg_03',
        name: 'Garbage Collector hồi phục',
        desc: 'Mỗi đòn đánh thường hồi lại 1 lượng nhỏ HP tối đa.',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.025);
            player.heal(heal);
            log(`💚 GC dọn rác, hồi ${heal} HP!`);
        },
    },
    {
        id: 'java_upg_04',
        name: 'JVM cường công',
        desc: 'Cộng thẳng +6 ATK, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('💪 JVM cường công đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.atk += 6; },
        statBonus: [{ label: 'ATK', value: '+6' }],
    },
    {
        id: 'java_upg_05',
        name: 'Đa hình chí mạng',
        desc: 'Cộng thẳng +4% tỉ lệ chí mạng và +0.05 hệ số chí mạng, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('🎯 Đa hình chí mạng đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.critRate += 0.04; player.stats.critDmg += 0.05; },
        statBonus: [{ label: 'Chí mạng', value: '+4%' }, { label: 'Sát thương chí mạng', value: '+5%' }],
    },
    // ... bổ sung cho đủ 20 nâng cấp theo mẫu trên
];
