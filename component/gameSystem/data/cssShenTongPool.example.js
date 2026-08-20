// cssShenTongPool.example.js — mẫu 5/20 nâng cấp cho thần thông CSS. `desc`
// chỉ dùng để hiển thị UI.

export const CSS_SHEN_TONG_POOL = [
    {
        id: 'css_upg_01',
        name: 'Layout phản đòn',
        desc: 'Đánh thường gây thêm sát thương phản đòn theo bố cục.',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.25);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`🎨 Layout phản đòn gây thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'css_upg_02',
        name: 'Flexbox linh hoạt',
        desc: 'Cộng thẳng +3% né tránh và +2% chính xác, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('🧩 Flexbox linh hoạt đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.dodge += 0.03; player.stats.accuracy += 0.02; },
        statBonus: [{ label: 'Né tránh', value: '+3%' }, { label: 'Chính xác', value: '+2%' }],
    },
    {
        id: 'css_upg_03',
        name: 'Animation hồi sinh khí',
        desc: 'Mỗi đòn đánh thường hồi lại 1 lượng nhỏ HP tối đa.',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.02);
            player.heal(heal);
            log(`💚 Animation hồi ${heal} HP!`);
        },
    },
    {
        id: 'css_upg_04',
        name: 'Specificity cường công',
        desc: 'Cộng thẳng +4 ATK, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('💪 Specificity cường công đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.atk += 4; },
        statBonus: [{ label: 'ATK', value: '+4' }],
    },
    {
        id: 'css_upg_05',
        name: 'Gradient chí mạng',
        desc: 'Cộng thẳng +0.1 hệ số sát thương chí mạng, vĩnh viễn.',
        trigger: 'ON_ATTACK',
        effect: (_player, _target, log) => log('🎯 Gradient chí mạng đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.critDmg += 0.1; },
        statBonus: [{ label: 'Sát thương chí mạng', value: '+10%' }],
    },
    // ... bổ sung cho đủ 20 nâng cấp theo mẫu trên
];
