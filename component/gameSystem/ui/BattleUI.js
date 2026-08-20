// BattleUI.js — UI ĐƠN GIẢN cho BattleEngine (component/gameSystem/battleEngine.js).
// CHỈ vẽ + lắng nghe event, KHÔNG chứa logic chiến đấu nào — mọi tính toán
// (sát thương, né, đúng/sai,...) đều nằm trong BattleEngine/Character, đúng
// nguyên tắc tách UI khỏi logic đã bàn khi xây battleEngine.js.
//
// Cách dùng:
//   const engine = new BattleEngine(player, enemy);
//   const ui = new BattleUI(engine);
//   ui.open(); // tự appendChild overlay vào <body>, gọi engine.start()
//
// Muốn nhúng vào Cột giữa 1 trang khác thay vì overlay toàn màn hình thì
// truyền { container: someElement } — xem constructor bên dưới.

export class BattleUI {
    constructor(engine, { container = null } = {}) {
        this.engine = engine;
        this._container = container; // null -> tự tạo overlay full-screen gắn vào <body>
        this._root = null;
        this._listeners = []; // lưu lại để gỡ hết khi destroy(), tránh rò rỉ listener

        this._buildDom();
        this._bindEngineEvents();
        this._bindUiEvents();
    }

    open() {
        this._root.classList.add('gsb-overlay--visible');
        this._renderNames();
        this._updateHpBars();
        this._log(`⚔️ Trận đấu bắt đầu: ${this.engine.player.name} VS ${this.engine.enemy.name}`);
        this.engine.start();
    }

    close() {
        this._root.classList.remove('gsb-overlay--visible');
    }

    // Gỡ hoàn toàn khỏi DOM + gỡ mọi event listener đã đăng ký — gọi khi
    // chắc chắn không dùng lại UI này nữa (khác close(), chỉ ẩn tạm).
    destroy() {
        this.engine.flee();
        this._listeners.forEach(({ target, type, fn }) => target.removeEventListener(type, fn));
        this._listeners = [];
        this._root.remove();
    }

    // ----- Dựng khung HTML 1 lần duy nhất -----
    _buildDom() {
        const root = document.createElement('div');
        root.className = this._container ? 'gsb-embedded' : 'gsb-overlay';
        root.innerHTML = `
            <div class="gsb-panel">
                <!-- Enemy -->
                <div class="gsb-side">
                    <div class="gsb-name" id="gsb-enemy-name"></div>
                    <div class="gsb-hpbar"><div class="gsb-hpfill gsb-hpfill--enemy" id="gsb-enemy-hpfill"></div></div>
                    <div class="gsb-hptext" id="gsb-enemy-hptext"></div>
                    <div class="gsb-ability-row" id="gsb-ability-row"></div>
                </div>

                <!-- Player -->
                <div class="gsb-side">
                    <div class="gsb-name" id="gsb-player-name"></div>
                    <div class="gsb-hpbar"><div class="gsb-hpfill gsb-hpfill--player" id="gsb-player-hpfill"></div></div>
                    <div class="gsb-hptext" id="gsb-player-hptext"></div>
                </div>

                <!-- Trắc nghiệm -->
                <div class="gsb-quiz">
                    <div class="gsb-timerbar"><div class="gsb-timerfill" id="gsb-timerfill"></div></div>
                    <p class="gsb-question" id="gsb-question"></p>
                    <div class="gsb-choices" id="gsb-choices"></div>
                </div>

                <!-- Log ngắn -->
                <div class="gsb-log" id="gsb-log"></div>

                <button class="gsb-flee-btn" id="gsb-flee-btn" title="Rút lui">
                    <i class="fa-solid fa-person-running"></i>
                </button>
            </div>

            <!-- Màn kết trận -->
            <div class="gsb-end" id="gsb-end">
                <div class="gsb-end-title" id="gsb-end-title"></div>
                <div class="gsb-end-rewards" id="gsb-end-rewards"></div>
                <button class="gsb-end-btn" id="gsb-end-btn">Đóng</button>
            </div>
        `;

        (this._container ?? document.body).appendChild(root);
        this._root = root;
        this._el = (id) => root.querySelector(`#${id}`);
    }

    // ----- Nối event của BattleEngine -> vẽ lại UI -----
    _bindEngineEvents() {
        this._on(this.engine, 'question', (e) => this._renderQuestion(e.detail));
        this._on(this.engine, 'answered', (e) => this._renderAnswered(e.detail));
        this._on(this.engine, 'playerDamage', (e) => this._onPlayerDamage(e.detail));
        this._on(this.engine, 'enemyDamage', (e) => this._onEnemyDamage(e.detail));
        this._on(this.engine, 'abilityToggle', (e) => this._onAbilityToggle(e.detail));
        this._on(this.engine, 'log', (e) => this._log(e.detail.message));
        this._on(this.engine, 'end', (e) => this._renderEnd(e.detail));
    }

    _bindUiEvents() {
        this._on(this._el('gsb-flee-btn'), 'click', () => this.engine.flee());
        this._on(this._el('gsb-end-btn'), 'click', () => this.close());
    }

    // Helper: addEventListener + tự lưu lại để destroy() gỡ sạch
    _on(target, type, fn) {
        target.addEventListener(type, fn);
        this._listeners.push({ target, type, fn });
    }

    // ----- Render -----
    _renderNames() {
        this._el('gsb-enemy-name').textContent = this.engine.enemy.name;
        this._el('gsb-player-name').textContent = this.engine.player.name;
    }

    _updateHpBars() {
        this._setHpBar('enemy', this.engine.enemy.stats.hp, this.engine.enemy.stats.maxHp);
        this._setHpBar('player', this.engine.player.stats.hp, this.engine.player.stats.maxHp);
    }

    _setHpBar(who, hp, maxHp) {
        const percent = maxHp > 0 ? Math.max(0, hp / maxHp) * 100 : 0;
        this._el(`gsb-${who}-hpfill`).style.width = `${percent}%`;
        this._el(`gsb-${who}-hptext`).textContent = `${Math.max(0, Math.round(hp))} / ${maxHp}`;
    }

    _renderQuestion({ question, choices, timeLimitMs }) {
        this._el('gsb-question').textContent = question;

        const choicesEl = this._el('gsb-choices');
        choicesEl.innerHTML = choices.map((choice, i) => `
            <button class="gsb-choice-btn" data-index="${i}">${choice}</button>
        `).join('');

        choicesEl.querySelectorAll('.gsb-choice-btn').forEach((btn) => {
            this._on(btn, 'click', () => this.engine.submitAnswer(Number(btn.dataset.index)));
        });

        // Thanh đếm ngược: đổi width từ 100% -> 0% bằng CSS transition, không
        // cần tự setInterval đếm số trong UI (đỡ lệch nhịp so với engine).
        const timerEl = this._el('gsb-timerfill');
        timerEl.style.transition = 'none';
        timerEl.style.width = '100%';
        // ép trình duyệt tính lại layout trước khi đổi transition, không thì
        // animation sẽ không chạy (bug CSS transition kinh điển)
        void timerEl.offsetWidth;
        timerEl.style.transition = `width ${timeLimitMs}ms linear`;
        timerEl.style.width = '0%';
    }

    _renderAnswered({ isCorrect, isTimeout }) {
        this._root.querySelectorAll('.gsb-choice-btn').forEach((btn) => { btn.disabled = true; });
        if (isTimeout) this._log('⏰ Hết giờ! Không kịp trả lời.');
        else if (isCorrect) this._log('✅ Đúng! Tung đòn đánh thường.');
        else this._log('❌ Sai rồi, không có gì xảy ra.');
    }

    _onPlayerDamage({ amount, isDodged, isCrit }) {
        this._updateHpBars();
        if (isDodged) this._log(`🌀 ${this.engine.enemy.name} né đòn của bạn!`);
        else this._log(`💥 Bạn gây ${amount} sát thương${isCrit ? ' 🎯 CHÍ MẠNG' : ''}!`);
    }

    _onEnemyDamage({ amount, isDodged, isCrit, skillName }) {
        this._updateHpBars();
        if (isDodged) this._log(`🌀 Bạn né được [${skillName}]!`);
        else this._log(`💢 ${this.engine.enemy.name} dùng [${skillName}] gây ${amount} sát thương${isCrit ? ' 🎯' : ''}!`);
    }

    _onAbilityToggle({ ability, isActive }) {
        const row = this._el('gsb-ability-row');
        const id = `gsb-ability-${ability.name.replace(/\s+/g, '-')}`;
        if (isActive) {
            if (!row.querySelector(`#${id}`)) {
                row.insertAdjacentHTML('beforeend', `<span class="gsb-ability-badge" id="${id}">${ability.name}</span>`);
            }
            this._log(`🔶 ${this.engine.enemy.name} kích hoạt nội tại [${ability.name}]!`);
        } else {
            row.querySelector(`#${id}`)?.remove();
        }
    }

    _log(message) {
        const logEl = this._el('gsb-log');
        const line = document.createElement('div');
        line.className = 'gsb-log-line';
        line.textContent = message;
        logEl.appendChild(line);
        logEl.scrollTop = logEl.scrollHeight;
        // Giới hạn số dòng log để không phình DOM vô hạn trong trận dài
        while (logEl.children.length > 30) logEl.removeChild(logEl.firstChild);
    }

    _renderEnd({ result, rewards }) {
        this._el('gsb-question').textContent = '';
        this._el('gsb-choices').innerHTML = '';

        const titleEl = this._el('gsb-end-title');
        const rewardsEl = this._el('gsb-end-rewards');

        if (result === 'WIN') {
            titleEl.textContent = '🏆 CHIẾN THẮNG';
            rewardsEl.textContent = rewards ? `+${rewards.exp} EXP · +${rewards.coins} Coin` : '';
        } else if (result === 'LOSE') {
            titleEl.textContent = '☠️ THẤT BẠI';
            rewardsEl.textContent = '';
        } else {
            titleEl.textContent = '🏳️ ĐÃ RÚT LUI';
            rewardsEl.textContent = '';
        }

        this._el('gsb-end').classList.add('gsb-end--visible');
        this._el('gsb-flee-btn').classList.add('gsb-hidden');
    }
}
