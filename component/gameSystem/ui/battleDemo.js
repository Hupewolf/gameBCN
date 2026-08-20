// battleDemo.js — CHỈ để test nhanh BattleUI, không phải code chính thức của
// game (không tạo Player thật từ playerState). Bấm 1 trong 3 nút góc trái để
// mở trận đấu demo.

import { Player } from '../entities/Player.js';
import { createEnemyFromConfig } from '../data/enemyDatabase.example.js';
import { BattleEngine } from '../battleEngine.js';
import { BattleUI } from './BattleUI.js';

document.querySelectorAll('[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const player = new Player('Nhân (demo)');
        const enemy = createEnemyFromConfig(btn.dataset.key);
        const engine = new BattleEngine(player, enemy);
        const ui = new BattleUI(engine);
        ui.open();
    });
});
