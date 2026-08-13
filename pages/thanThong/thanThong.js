// thanThong.js — UI cho hệ thống Thần Thông, wire trực tiếp vào các class OOP
// thật trong component/gameSystem (không mock giả class): ShenTong.unlockNextTier()
// / applyUpgrade() y hệt logic đã viết, chỉ thêm lớp UI (art-card mô tả thần
// thông + danh sách 5 tầng nâng cấp, modal ngẫu nhiên-3-chọn-1) lên trên.
//
// Pool của C lấy từ data/shenTongPool.example.js (đã có sẵn trong dự án).
// Pool của JS/CSS/JAVA là dữ liệu mẫu viết theo ĐÚNG khuôn shenTongPool.example.js
// mô tả (mỗi thần thông 1 file riêng trong data/ khi làm thật) — để UI có đủ
// 4 thần thông demo như game mô tả (C, JS, CSS, JAVA).

import { ShenTong } from '../../component/gameSystem/skills/ShenTong.js';
import { Stats } from '../../component/gameSystem/core/Stats.js';
import { C_SHEN_TONG_POOL } from '../../component/gameSystem/data/shenTongPool.example.js';

// ----- Pool mẫu cho JS / CSS / JAVA (theo đúng khuôn C_SHEN_TONG_POOL) -----
const JS_SHEN_TONG_POOL = [
    {
        id: 'js_upg_01',
        name: 'Vòng Lặp Vô Tận',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.2);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`🔁 Vòng lặp phóng thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'js_upg_02',
        name: 'Callback Trì Hoãn',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.4);
            setTimeout(() => { if (target.isAlive) target.takeDamage(dmg, 1.0); }, 1500);
            log('⏳ Callback trì hoãn được xếp hàng!');
        },
    },
    {
        id: 'js_upg_03',
        name: 'Garbage Collector Tâm',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.02);
            player.heal(heal);
            log(`💚 Dọn rác hồi ${heal} HP!`);
        },
    },
    {
        id: 'js_upg_04',
        name: 'Ép Kiểu Cương',
        trigger: 'ON_ATTACK',
        effect: (_p, _t, log) => log('🎯 Ép kiểu cương đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.critDmg += 0.1; },
    },
    {
        id: 'js_upg_05',
        name: 'Closure Thủ',
        trigger: 'ON_ATTACK',
        effect: (_p, _t, log) => log('🛡️ Closure thủ đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.dodge += 0.05; },
    },
];

const CSS_SHEN_TONG_POOL = [
    {
        id: 'css_upg_01',
        name: 'Gradient Trảm',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.25);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`🎨 Gradient trảm gây thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'css_upg_02',
        name: 'Animation Nhiễu',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            let ticks = 3;
            const dotDmg = Math.floor(player.stats.atk * 0.08);
            const id = setInterval(() => {
                if (ticks <= 0 || !target.isAlive) { clearInterval(id); return; }
                target.takeDamage(dotDmg, 1.0);
                ticks--;
            }, 1000);
            log('✨ Nhiễu animation lên kẻ địch!');
        },
    },
    {
        id: 'css_upg_03',
        name: 'Backdrop Hộ Thể',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.03);
            player.heal(heal);
            log(`💠 Backdrop hồi ${heal} HP!`);
        },
    },
    {
        id: 'css_upg_04',
        name: 'Specificity Cương',
        trigger: 'ON_ATTACK',
        effect: (_p, _t, log) => log('🎯 Specificity cương đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.bonusDmg += 3; },
    },
    {
        id: 'css_upg_05',
        name: 'Responsive Nhãn',
        trigger: 'ON_ATTACK',
        effect: (_p, _t, log) => log('🎯 Responsive nhãn đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.accuracy += 0.04; },
    },
];

const JAVA_SHEN_TONG_POOL = [
    {
        id: 'java_upg_01',
        name: 'OOP Trọng Kích',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.35);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`☕ OOP trọng kích gây thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'java_upg_02',
        name: 'Try-Catch Hộ Thể',
        trigger: 'ON_ATTACK',
        effect: (player, _target, log) => {
            const heal = Math.floor(player.stats.maxHp * 0.03);
            player.heal(heal);
            log(`🧯 Try-Catch chặn lỗi, hồi ${heal} HP!`);
        },
    },
    {
        id: 'java_upg_03',
        name: 'Multithread Song Kích',
        trigger: 'ON_ATTACK',
        effect: (player, target, log) => {
            const dmg = Math.floor(player.stats.atk * 0.15);
            target.takeDamage(dmg, player.stats.accuracy);
            log(`🧵 Luồng phụ đánh thêm ${dmg} sát thương!`);
        },
    },
    {
        id: 'java_upg_04',
        name: 'Static Bền Bỉ',
        trigger: 'ON_ATTACK',
        effect: (_p, _t, log) => log('🎯 Static bền bỉ đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.atk += 3; },
    },
    {
        id: 'java_upg_05',
        name: 'Immutable Vững Chãi',
        trigger: 'ON_ATTACK',
        effect: (_p, _t, log) => log('🎯 Immutable vững chãi đã kích hoạt sẵn.'),
        onSelect: (player) => { player.stats.increaseMaxHp(15, true); },
    },
];

// ----- Mô tả hiển thị UI (tooltip / card / tier-row) + nhãn phân loại,
// tách riêng khỏi pool để không đụng vào shape gốc mà ShenTong.js/Player.js
// đang dùng -----
const UPGRADE_META = {
    c_upg_01: { desc: 'Mỗi đòn đánh thường phóng thêm 30% ATK sát thương kiếm khí.', kind: 'Sát thương' },
    c_upg_02: { desc: 'Gắn độc lên địch, tự trừ máu liên tục theo thời gian.', kind: 'Độc' },
    c_upg_03: { desc: 'Hồi 2% HP tối đa sau mỗi đòn đánh thường.', kind: 'Hồi phục' },
    c_upg_04: { desc: 'Cộng thẳng +5% chính xác, vĩnh viễn.', kind: 'Chỉ số' },
    c_upg_05: { desc: 'Cộng thẳng +5% tỉ lệ chí mạng, vĩnh viễn.', kind: 'Chỉ số' },

    js_upg_01: { desc: 'Mỗi đòn đánh thường lặp lại thêm 20% ATK sát thương.', kind: 'Sát thương' },
    js_upg_02: { desc: 'Xếp hàng 1 đòn đánh trễ 1.5s, gây 40% ATK sát thương chắc trúng.', kind: 'Sát thương' },
    js_upg_03: { desc: 'Hồi 2% HP tối đa sau mỗi đòn đánh thường.', kind: 'Hồi phục' },
    js_upg_04: { desc: 'Cộng thẳng +10% hệ số sát thương chí mạng, vĩnh viễn.', kind: 'Chỉ số' },
    js_upg_05: { desc: 'Cộng thẳng +5% tỉ lệ né tránh, vĩnh viễn.', kind: 'Chỉ số' },

    css_upg_01: { desc: 'Mỗi đòn đánh thường gây thêm 25% ATK sát thương.', kind: 'Sát thương' },
    css_upg_02: { desc: 'Gắn hiệu ứng nhiễu 3 nhịp, mỗi nhịp 8% ATK sát thương.', kind: 'Độc' },
    css_upg_03: { desc: 'Hồi 3% HP tối đa sau mỗi đòn đánh thường.', kind: 'Hồi phục' },
    css_upg_04: { desc: 'Cộng thẳng +3 sát thương cộng thêm, vĩnh viễn.', kind: 'Chỉ số' },
    css_upg_05: { desc: 'Cộng thẳng +4% chính xác, vĩnh viễn.', kind: 'Chỉ số' },

    java_upg_01: { desc: 'Mỗi đòn đánh thường gây thêm 35% ATK sát thương.', kind: 'Sát thương' },
    java_upg_02: { desc: 'Hồi 3% HP tối đa sau mỗi đòn đánh thường.', kind: 'Hồi phục' },
    java_upg_03: { desc: 'Một luồng phụ đánh thêm 15% ATK sát thương cùng lúc.', kind: 'Sát thương' },
    java_upg_04: { desc: 'Cộng thẳng +3 ATK, vĩnh viễn.', kind: 'Chỉ số' },
    java_upg_05: { desc: 'Cộng thẳng +15 HP tối đa (hồi đầy), vĩnh viễn.', kind: 'Chỉ số' },
};

// ----- Định nghĩa 4 thần thông hiển thị trên UI -----
const STT_DEFS = [
    {
        id: 'C',
        name: 'Thiên Cang Quyết',
        tag: 'Ngôn ngữ C',
        accent: 'c',
        category: 'Công Kích - Chỉ Số',
        desc: 'Cội nguồn vạn pháp — nền móng của mọi thần thông khác.',
        baseEffect: 'Khi đánh thường, có cơ hội phóng thêm kiếm khí gây thêm sát thương thuần, tích lũy thành nội lực vững chắc theo thời gian.',
        pool: C_SHEN_TONG_POOL,
    },
    {
        id: 'JS',
        name: 'Huyền Ảo Tâm Kinh',
        tag: 'JavaScript',
        accent: 'js',
        category: 'Công Kích - Khống Chế',
        desc: 'Biến hoá khôn lường, linh hoạt ứng biến trong mọi thế cục.',
        baseEffect: 'Đòn đánh thường có thể phân thân theo thời gian, dồn sát thương trễ hoặc lặp lại linh hoạt tùy tình huống trận đấu.',
        pool: JS_SHEN_TONG_POOL,
    },
    {
        id: 'CSS',
        name: 'Vọng Sắc Chân Ý',
        tag: 'CSS',
        accent: 'css',
        category: 'Hồi Phục - Bổ Trợ',
        desc: 'Diện mạo vạn hình — tô vẽ lại quy tắc của không gian.',
        baseEffect: 'Đòn đánh thường nhuộm sắc lên mục tiêu, gây sát thương lan toả theo thời gian và tự phục hồi khí huyết cho bản thân.',
        pool: CSS_SHEN_TONG_POOL,
    },
    {
        id: 'JAVA',
        name: 'Bất Diệt Cà Phê Công',
        tag: 'Java',
        accent: 'java',
        category: 'Phòng Ngự - Chỉ Số',
        desc: 'Vững như bàn thạch, bền bỉ trường tồn qua vạn lần biên dịch.',
        baseEffect: 'Đòn đánh thường vững chãi, ít biến động, thiên về tích lũy sát thương ổn định và độ bền lâu dài.',
        pool: JAVA_SHEN_TONG_POOL,
    },
];

const QUALITY_BY_TIER = ['Phàm Giai', 'Linh Giai', 'Linh Giai', 'Huyền Giai', 'Huyền Giai', 'Thần Thoại'];

// ----- Player giả lập (chỉ để UI hoạt động độc lập) — dùng ĐÚNG class Stats
// thật, nên mọi onSelect (+chỉ số) trong pool áp dụng và phản ánh số liệu
// thật lên nội bộ player.stats -----
const BASE_STATS_CONFIG = { hp: 200, atk: 25, critRate: 0.1, critDmg: 1.5, dodge: 0.08 };

const player = {
    stats: new Stats(BASE_STATS_CONFIG),
    passiveUpgrades: [],
    shenTongs: new Map(),
    registerShenTong(st) { this.shenTongs.set(st.id, st); },
    heal(amount) { this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + amount); },
};

// Tính lại toàn bộ player.stats từ đầu (dùng khi Reset một thần thông, vì
// Stats không lưu delta theo từng nguồn nên phải build lại từ con số gốc +
// áp lại onSelect của những nâng cấp còn đang sở hữu)
function recomputeStats() {
    player.stats = new Stats(BASE_STATS_CONFIG);
    STT_DEFS.forEach((def) => {
        const inst = sttInstances.get(def.id);
        inst.selectedUpgrades.forEach((u) => { if (u.onSelect) u.onSelect(player); });
    });
}

// ----- Khởi tạo instance ShenTong thật cho từng thần thông -----
const sttInstances = new Map();
STT_DEFS.forEach((def) => {
    sttInstances.set(def.id, new ShenTong(def.id, def.name, def.pool));
});

// pendingChoices: id thần thông -> mảng nâng cấp đang chờ người chơi chọn
// (do unlockNextTier() của ShenTong.js đã tăng unlockedTiers ngay khi gọi,
// nên nếu người chơi đóng modal mà chưa chọn, tầng đó vẫn ở trạng thái
// "đã mở, chờ chọn" — không ngẫu nhiên lại từ đầu khi mở lại modal)
const pendingChoices = new Map();

let activeId = STT_DEFS[0].id;

// ================= Helpers =================
function currentDef() { return STT_DEFS.find((d) => d.id === activeId); }

function highlightNumbers(text) {
    return text.replace(/([+-]?\d+(\.\d+)?%?)/g, '<b>$1</b>');
}

// ================= SVG helpers =================
function lockIconSVG() {
    return '<svg viewBox="0 0 24 24"><path d="M12 17a2 2 0 002-2 2 2 0 00-2-2 2 2 0 00-2 2 2 2 0 002 2m6-9a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V10a2 2 0 012-2h1V6a5 5 0 0110 0v2h1m-6-5a3 3 0 00-3 3v2h6V6a3 3 0 00-3-3z"/></svg>';
}

function certIconSVG() {
    return '<svg viewBox="0 0 24 24"><path d="M12 2 2 7l10 5 8-4.09V17h2V7L12 2m0 8.5L4.5 7 12 3.5 19.5 7 12 10.5M6 13.18v4.9L12 21l6-2.92v-4.9l-6 2.92-6-2.92z"/></svg>';
}

function trainIconSVG() {
    return '<svg viewBox="0 0 24 24"><path d="M12 2a9 9 0 100 18 9 9 0 000-18m.5 4v5.25l4.25 2.5-.75 1.25-5-3V6h1.5z"/></svg>';
}

function eventIconSVG() {
    return '<svg viewBox="0 0 24 24"><path d="M12 2 15 9l7 1-5.2 5 1.4 7L12 18.5 5.8 22l1.4-7L2 10l7-1z"/></svg>';
}

function upgradeIconSVG() {
    return '<svg viewBox="0 0 24 24"><path d="M12 2 15 9l7 1-5.2 5 1.4 7L12 18.5 5.8 22l1.4-7L2 10l7-1z"/></svg>';
}

function emblemSVG(sttId, label) {
    const gid = `grad-${sttId}`;
    return `<svg viewBox="0 0 100 100">
        <defs>
            <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" style="stop-color:var(--acc-a)"/>
                <stop offset="100%" style="stop-color:var(--acc-b)"/>
            </linearGradient>
        </defs>
        <rect x="12" y="12" width="76" height="76" rx="14" transform="rotate(45 50 50)" fill="url(#${gid})" stroke="#1a1408" stroke-width="3"/>
        <text x="50" y="61" text-anchor="middle" font-size="${label.length > 2 ? 22 : 30}"  font-weight="700" fill="#1a1408">${label}</text>
    </svg>`;
}

// ================= Render: sidebar =================
const sttListEl = document.getElementById('sttList');
const learnedCountEl = document.getElementById('learnedCount');

function renderSidebar() {
    sttListEl.innerHTML = '';
    let totalChosen = 0;

    STT_DEFS.forEach((def) => {
        const inst = sttInstances.get(def.id);
        totalChosen += inst.selectedUpgrades.length;
        const pct = Math.round((inst.unlockedTiers / 5) * 100);
        const maxed = inst.selectedUpgrades.length >= 5;

        const el = document.createElement('div');
        el.className = 'stt-item' + (def.id === activeId ? ' active' : '') + (maxed ? ' maxed' : '');
        el.dataset.accent = def.accent;
        el.innerHTML = `
            <div class="stt-orb">
                <div class="orb-ring" style="--pct:${pct}"></div>
                ${emblemSVG('side-' + def.id, def.id)}
            </div>
            <div class="stt-text">
                <div class="stt-item-name">${def.name}</div>
                <div class="stt-item-sub">
                    <span>${def.tag}</span>
                    <span class="stt-item-tier">${inst.unlockedTiers}/5</span>
                </div>
            </div>`;
        el.addEventListener('click', () => { activeId = def.id; renderAll(); });
        sttListEl.appendChild(el);
    });

    learnedCountEl.textContent = `${totalChosen}/20`;
}

// ================= Render: art card (trái) =================
const artLabelTextEl = document.getElementById('artLabelText');
const artFrameEl = document.getElementById('artFrame');
const artEmblemEl = document.getElementById('artEmblem');
const artQualityEl = document.getElementById('artQuality');
const artCategoryEl = document.getElementById('artCategory');
const artDescEl = document.getElementById('artDesc');
const artEffectEl = document.getElementById('artEffect');
const obtainIcon1El = document.getElementById('obtainIcon1');
const obtainIcon2El = document.getElementById('obtainIcon2');
const obtainIcon3El = document.getElementById('obtainIcon3');

function renderArtCard() {
    const def = currentDef();
    const inst = sttInstances.get(def.id);

    artFrameEl.dataset.accent = def.accent;
    artLabelTextEl.textContent = def.name;
    artEmblemEl.innerHTML = emblemSVG('art-' + def.id, def.id);
    artQualityEl.textContent = QUALITY_BY_TIER[inst.unlockedTiers];
    artCategoryEl.textContent = def.category;
    artDescEl.textContent = def.desc;

    let effectText = def.baseEffect;
    if (inst.selectedUpgrades.length > 0) {
        const last = inst.selectedUpgrades[inst.selectedUpgrades.length - 1];
        const meta = UPGRADE_META[last.id] || {};
        effectText += ` Gần nhất lĩnh ngộ <b>${last.name}</b>: ${meta.desc || ''}`;
    }
    artEffectEl.innerHTML = highlightNumbers(effectText);

    obtainIcon1El.innerHTML = certIconSVG();
    obtainIcon2El.innerHTML = trainIconSVG();
    obtainIcon3El.innerHTML = eventIconSVG();
}

// ================= Render: tier panel (phải) =================
const tierPanelSubEl = document.getElementById('tierPanelSub');
const certActionEl = document.getElementById('certAction');
const certActionTextEl = document.getElementById('certActionText');
const certBtnEl = document.getElementById('certBtn');
const tierRowsEl = document.getElementById('tierRows');

function renderTierPanel() {
    const def = currentDef();
    const inst = sttInstances.get(def.id);
    certActionEl.dataset.accent = def.accent;
    tierRowsEl.dataset.accent = def.accent;

    const pending = pendingChoices.get(def.id);
    const maxed = inst.unlockedTiers >= 5 && inst.selectedUpgrades.length >= 5;

    certBtnEl.classList.toggle('pending', !!pending);
    if (maxed) {
        certActionTextEl.innerHTML = `<b>${def.name}</b> đã viên mãn cả 5 tầng.`;
        certBtnEl.textContent = 'Đã viên mãn';
        certBtnEl.disabled = true;
    } else if (pending) {
        certActionTextEl.innerHTML = `Tầng <b>${inst.unlockedTiers}</b> đã mở — hãy chọn 1 thuộc tính.`;
        certBtnEl.textContent = 'Chọn nâng cấp ngay';
        certBtnEl.disabled = false;
    } else {
        certActionTextEl.innerHTML = `Đã mở <b>${inst.unlockedTiers}</b>/5 tầng.`;
        certBtnEl.textContent = 'Đạt chứng chỉ';
        certBtnEl.disabled = false;
    }

    tierRowsEl.innerHTML = '';
    for (let tier = 1; tier <= 5; tier++) {
        const chosen = inst.selectedUpgrades[tier - 1];
        const isReady = pending && tier === inst.unlockedTiers;
        let state = 'locked';
        if (chosen) state = 'chosen';
        else if (isReady) state = 'ready';

        const row = document.createElement('div');
        row.className = `tier-row ${state}`;

        let iconInner = '';
        if (state === 'locked') iconInner = lockIconSVG();
        else iconInner = `<span class="tier-num">${tier}</span>`;

        let titleHtml = `Tầng ${tier}`;
        let descHtml = 'Chưa mở khoá. Cần đạt chứng chỉ để ngẫu nhiên 3 thuộc tính rồi chọn 1.';
        if (state === 'chosen') {
            const meta = UPGRADE_META[chosen.id] || {};
            titleHtml = `Tầng ${tier} — ${chosen.name} <span class="tier-row-tag">${meta.kind || 'Nâng cấp'}</span>`;
            descHtml = highlightNumbers(meta.desc || '');
        } else if (state === 'ready') {
            titleHtml = `Tầng ${tier} <span class="tier-row-tag">Chờ chọn</span>`;
            descHtml = 'Tầng đã mở khoá — bấm để ngẫu nhiên 3 thuộc tính và chọn 1 gắn vĩnh viễn.';
        }

        row.innerHTML = `
            <div class="tier-icon">${iconInner}</div>
            <div class="tier-row-body">
                <div class="tier-row-title">${titleHtml}</div>
                <div class="tier-row-desc">${descHtml}</div>
            </div>`;

        if (state === 'ready') row.addEventListener('click', () => openModal(def.id));
        row.addEventListener('mouseenter', (e) => showTooltip(e, def, tier, chosen, state));
        row.addEventListener('mousemove', (e) => moveTooltip(e));
        row.addEventListener('mouseleave', hideTooltip);

        tierRowsEl.appendChild(row);
    }

    tierPanelSubEl.textContent = `${def.tag} — đạt chứng chỉ tương ứng để mở tầng, ngẫu nhiên 3 chọn 1 nâng cấp gắn vĩnh viễn.`;
}

certBtnEl.addEventListener('click', () => {
    const def = currentDef();
    const inst = sttInstances.get(def.id);
    if (inst.unlockedTiers >= 5 && inst.selectedUpgrades.length >= 5) return;

    if (pendingChoices.get(def.id)) { openModal(def.id); return; }

    const choices = inst.unlockNextTier(); // logic thật từ ShenTong.js
    if (!choices) return;
    pendingChoices.set(def.id, choices);
    renderAll();
    openModal(def.id);
});

// ================= Tooltip =================
const tooltipEl = document.getElementById('tooltip');
const tipTitleEl = document.getElementById('tipTitle');
const tipBodyEl = document.getElementById('tipBody');

function showTooltip(e, def, tier, chosen, state) {
    tipTitleEl.textContent = `Tầng ${tier} — ${def.name}`;
    if (state === 'chosen') {
        const meta = UPGRADE_META[chosen.id] || {};
        tipBodyEl.innerHTML = `${meta.desc || ''}<span class="tooltip-tag">${meta.kind || 'Nâng cấp'}</span>`;
    } else if (state === 'ready') {
        tipBodyEl.textContent = 'Tầng đã mở khoá — bấm để chọn 1 trong các nâng cấp.';
    } else {
        tipBodyEl.textContent = 'Chưa mở khoá. Cần đạt chứng chỉ tương ứng để mở tầng này.';
    }
    tooltipEl.classList.add('show');
    moveTooltip(e);
}

function moveTooltip(e) {
    const w = tooltipEl.offsetWidth;
    const h = tooltipEl.offsetHeight;
    let left = e.clientX + 16;
    let top = e.clientY + 16;
    if (left + w > window.innerWidth - 10) left = e.clientX - w - 16;
    if (top + h > window.innerHeight - 10) top = e.clientY - h - 16;
    tooltipEl.style.left = left + 'px';
    tooltipEl.style.top = top + 'px';
}

function hideTooltip() { tooltipEl.classList.remove('show'); }

// ================= Modal chọn nâng cấp =================
const modalOverlayEl = document.getElementById('modalOverlay');
const modalCardsEl = document.getElementById('modalCards');
const modalCloseEl = document.getElementById('modalClose');

function openModal(sttId) {
    const def = STT_DEFS.find((d) => d.id === sttId);
    const choices = pendingChoices.get(sttId) || [];
    modalOverlayEl.dataset.accent = def.accent;
    modalCardsEl.innerHTML = '';
    choices.forEach((upg) => {
        const meta = UPGRADE_META[upg.id] || {};
        const card = document.createElement('div');
        card.className = 'up-card';
        card.innerHTML = `
            <div class="up-card-icon">${upgradeIconSVG()}</div>
            <div class="up-card-name">${upg.name}</div>
            <div class="up-card-desc">${meta.desc || 'Nâng cấp thần thông.'}</div>
            <div class="up-card-tag">${meta.kind || 'Nâng cấp'}</div>`;
        card.addEventListener('click', () => chooseUpgrade(sttId, upg));
        modalCardsEl.appendChild(card);
    });
    modalOverlayEl.classList.add('show');
}

function closeModal() { modalOverlayEl.classList.remove('show'); }
modalCloseEl.addEventListener('click', closeModal);
modalOverlayEl.addEventListener('click', (e) => { if (e.target === modalOverlayEl) closeModal(); });

function chooseUpgrade(sttId, upgrade) {
    const inst = sttInstances.get(sttId);
    inst.applyUpgrade(player, upgrade); // logic thật từ ShenTong.js (+ onSelect nếu có)
    pendingChoices.delete(sttId);
    closeModal();
    renderAll();
}

// ================= Reset =================
const resetOneBtnEl = document.getElementById('resetOneBtn');
const resetAllBtnEl = document.getElementById('resetAllBtn');

function resetOne(sttId) {
    const def = STT_DEFS.find((d) => d.id === sttId);
    const fresh = new ShenTong(def.id, def.name, def.pool);
    sttInstances.set(sttId, fresh);
    pendingChoices.delete(sttId);
    player.passiveUpgrades = player.passiveUpgrades.filter((u) => !def.pool.includes(u));
    recomputeStats();
    renderAll();
}

resetOneBtnEl.addEventListener('click', () => resetOne(activeId));
resetAllBtnEl.addEventListener('click', () => {
    STT_DEFS.forEach((def) => {
        sttInstances.set(def.id, new ShenTong(def.id, def.name, def.pool));
    });
    pendingChoices.clear();
    player.passiveUpgrades = [];
    recomputeStats();
    renderAll();
});

// ================= Render tổng =================
function renderAll() {
    renderSidebar();
    renderArtCard();
    renderTierPanel();
}

renderAll();
