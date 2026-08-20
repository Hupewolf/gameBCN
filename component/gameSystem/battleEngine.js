// battleEngine.js — Đây chính là module "BattleMode RealtimeCooldown" trong
// sơ đồ hệ thống: nối Player + Enemy (Creep/Elite/Boss) + ApiQuiz lại với
// nhau, chạy real-time (tick qua TimeManager, mặc định 100ms), KHÔNG theo lượt.
//
// KHÁC BattleManager.js hiện tại (component/battleSystem/) ở chỗ: BattleManager
// tự vẽ luôn HTML overlay bên trong nó (UI + logic dính chung 1 file).
// BattleEngine ở đây CHỈ LÀ LOGIC THUẦN, không đụng DOM — mọi thay đổi trạng
// thái đều bắn qua CustomEvent (extends EventTarget, giống Boss.js/Character.js).
// UI (1 file BattleManager2 hoặc component riêng) chỉ addEventListener rồi tự
// vẽ. Tách vậy để: (1) test logic bằng node không cần trình duyệt, (2) tái sử
// dụng cùng 1 engine cho cả "đấu boss ngoài map" lẫn "tu luyện" (chỉ cần đổi
// cách gọi, không phải viết lại quiz+timer).
//
// Sự kiện engine bắn ra (UI lắng nghe):
//   'question'   detail: {question, choices, timeLimitMs}
//   'answered'   detail: {isCorrect, isTimeout, correctIndex, selectedIndex}
//   'playerDamage' / 'enemyDamage'  detail: {amount, isCrit?, skillName?, hp, maxHp}
//   'abilityToggle' detail: {ability, isActive}   (nội tại boss bật/tắt)
//   'end'        detail: {result: 'WIN'|'LOSE', rewards?: {exp, coins}}

import { ApiQuiz } from './core/ApiQuiz.js';
import { TimeManager } from './core/TimeManager.js';

const TICK_MS = 100;

export class BattleEngine extends EventTarget {
    // @param {TimeManager} [options.timeManager] - đồng hồ để đăng ký tick chiến
    //   đấu. KHÔNG truyền thì BattleEngine tự tạo 1 TimeManager RIÊNG cho chính
    //   nó (mặc định, an toàn — trận đấu này start/stop độc lập với mọi hệ thống
    //   khác). Truyền globalTimeManager vào nếu muốn tick chiến đấu dùng chung
    //   đồng hồ với statDecay/thọ mệnh (gộp lại còn 1 interval duy nhất cho cả
    //   game) — không bắt buộc, tuỳ fen quyết định khi wiring thật.
    constructor(player, enemy, { questionTimeLimitMs = 10000_000, timeManager = null } = {}) {
        super();
        this.player = player;
        this.enemy = enemy;
        this.questionTimeLimitMs = questionTimeLimitMs;

        this.isRunning = false;
        this.currentQuestion = null;
        this._lastQuestionIndex = -1;
        this._questionStartTime = 0;

        this._timeManager = timeManager ?? new TimeManager(TICK_MS);
        this._ownsTimeManager = !timeManager; // tự tạo -> tự chịu trách nhiệm start()/stop() nó
        this._tickTimerId = `battle-tick-${Math.random().toString(36).slice(2, 8)}`;
        this._questionTimeoutId = null;
    }

    start() {
        this.player.reset();
        this.enemy.reset();
        this.isRunning = true;

        this._timeManager.register(this._tickTimerId, () => this._tick(), TICK_MS);
        if (this._ownsTimeManager) this._timeManager.start();
        this._loadNextQuestion();
    }

    // ----- Vòng lặp real-time: kĩ năng + đánh thường của Enemy -----
    _tick() {
        if (!this.isRunning) return;
        const now = Date.now();

        this._updateAbilities();
        this._tryEnemySkills(now);
        this._tryEnemyAutoAttack(now);
        this._checkBattleEnd();
    }

    _updateAbilities() {
        if (!('abilities' in this.enemy)) return;
        const before = this.enemy.abilities.map(a => a.isActive);
        this.enemy.updateAbilities();
        this.enemy.abilities.forEach((ability, i) => {
            if (ability.isActive !== before[i]) {
                this.dispatchEvent(new CustomEvent('abilityToggle', { detail: { ability, isActive: ability.isActive } }));
            }
        });
    }

    // Chỉ tung TỐI ĐA 1 skill mỗi tick (skill đầu tiên trong mảng đã sẵn sàng
    // được ưu tiên) — tránh trường hợp 2 skill cùng hồi xong 1 lúc thì bắn cả
    // 2 dồn dập, làm player không kịp phản ứng.
    _tryEnemySkills(now) {
        if (!('skills' in this.enemy) || !this.enemy.skills.length) return;
        const ready = this.enemy.getReadySkills(now);
        if (!ready.length) return;

        const skill = ready[0];
        const result = skill.cast(this.enemy, this.player);
        this._reportEnemyAction(result, skill.name);
    }

    _tryEnemyAutoAttack(now) {
        if (!this.enemy.canAutoAttack?.(now)) return;
        this.enemy.lastAttackTime = now;

        const atkInfo = this.enemy.calculateAttackDamage();
        const result = this.player.takeDamage(atkInfo.damage, this.enemy.stats.accuracy);
        this._reportEnemyAction({ ...result, isCrit: atkInfo.isCrit }, 'Đánh thường');
    }

    _reportEnemyAction(result, skillName) {
        this.dispatchEvent(new CustomEvent('enemyDamage', {
            detail: {
                skillName,
                amount: result.damage,
                isDodged: result.isDodged,
                isCrit: !!result.isCrit,
                hp: this.player.stats.hp,
                maxHp: this.player.stats.maxHp,
            },
        }));
    }

    _checkBattleEnd() {
        if (!this.player.isAlive) this.stop('LOSE');
        else if (!this.enemy.isAlive) this.stop('WIN');
    }

    // ----- Trắc nghiệm: đúng = đánh thường, sai/hết giờ = không làm gì -----
    _loadNextQuestion() {
        this._clearQuestionTimeout();
        if (!this.isRunning) return;

        const q = ApiQuiz.fetchQuestion(this._lastQuestionIndex);
        if (!q) return; // ngân hàng câu hỏi rỗng — nơi gọi tự xử lý nếu cần
        this._lastQuestionIndex = q._index;
        this.currentQuestion = q;
        this._questionStartTime = Date.now();

        this.dispatchEvent(new CustomEvent('question', {
            detail: { question: q.question, choices: q.choices, timeLimitMs: this.questionTimeLimitMs },
        }));

        this._questionTimeoutId = setTimeout(() => {
            if (this.isRunning) this.submitAnswer(-1); // -1 = hết giờ
        }, this.questionTimeLimitMs);
    }

    _clearQuestionTimeout() {
        if (this._questionTimeoutId !== null) {
            clearTimeout(this._questionTimeoutId);
            this._questionTimeoutId = null;
        }
    }

    // UI gọi hàm này khi người chơi bấm chọn đáp án (hoặc -1 khi hết giờ)
    submitAnswer(selectedIndex) {
        if (!this.isRunning || !this.currentQuestion) return;
        this._clearQuestionTimeout();

        const q = this.currentQuestion;
        const isTimeout = selectedIndex === -1;
        const isCorrect = !isTimeout && selectedIndex === q.correctIndex;

        this.dispatchEvent(new CustomEvent('answered', {
            detail: { isCorrect, isTimeout, correctIndex: q.correctIndex, selectedIndex },
        }));

        if (isCorrect) {
            const atkInfo = this.player.calculateAttackDamage();
            const result = this.enemy.takeDamage(atkInfo.damage, this.player.stats.accuracy);
            this.dispatchEvent(new CustomEvent('playerDamage', {
                detail: {
                    amount: result.damage, isDodged: result.isDodged, isCrit: atkInfo.isCrit,
                    hp: this.enemy.stats.hp, maxHp: this.enemy.stats.maxHp,
                },
            }));
            // Nâng cấp thần thông kích hoạt theo đòn đánh thường
            this.player.triggerUpgrades?.('ON_ATTACK', this.enemy,
                (msg) => this.dispatchEvent(new CustomEvent('log', { detail: { message: msg } })));
        }

        this._checkBattleEnd();
        if (this.isRunning) this._loadNextQuestion();
    }

    stop(result) {
        if (!this.isRunning) return;
        this.isRunning = false;

        this._timeManager.unregister(this._tickTimerId);
        if (this._ownsTimeManager) this._timeManager.stop();
        this._clearQuestionTimeout();

        let rewards = null;
        if (result === 'WIN') {
            rewards = { exp: this.enemy.expReward, coins: this.enemy.coinReward };
            this.player.addExp(rewards.exp);
            this.player.coins += rewards.coins;
        }

        this.dispatchEvent(new CustomEvent('end', { detail: { result, rewards } }));
    }

    // Rút lui giữa chừng — không tính thắng/thua, không phát reward
    flee() {
        if (!this.isRunning) return;
        this.isRunning = false;
        this._timeManager.unregister(this._tickTimerId);
        if (this._ownsTimeManager) this._timeManager.stop();
        this._clearQuestionTimeout();
        this.dispatchEvent(new CustomEvent('end', { detail: { result: 'FLEE', rewards: null } }));
    }
}
