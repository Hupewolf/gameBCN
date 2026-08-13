// TimeManager.js — Module "TimeManager" trong sơ đồ hệ thống.
//
// VẤN ĐỀ nó giải quyết: hiện tại mỗi hệ thống trong game tự mở 1 setInterval
// riêng (BattleEngine tick chiến đấu, statDecay.js giảm đói/khát mỗi 5s, sau
// này còn thọ mệnh/tâm cảnh, rồi coreloop hàng ngày random creep/elite/kỳ
// ngộ...). Càng nhiều tính năng, càng nhiều setInterval rời rạc chạy song
// song -> khó kiểm soát, khó pause đồng loạt (vd: khi chuyển tab ẩn/hiện),
// và mỗi cái tự lệch nhịp nhau (drift).
//
// GIẢI PHÁP: 1 TimeManager chỉ mở ĐÚNG 1 setInterval (tick nhanh, mặc định
// 100ms). Ai cần chạy định kỳ thì register(id, callback, intervalMs) — nó tự
// tính khi nào tới lượt gọi callback dựa trên mốc thời gian thật (Date.now()),
// không cần tự mở interval riêng nữa. Muốn dừng thì unregister(id).
//
// Cách dùng:
//   import { globalTimeManager } from './TimeManager.js';
//   globalTimeManager.register('battle-tick', (now) => {...}, 100);
//   globalTimeManager.start();
//   ...
//   globalTimeManager.unregister('battle-tick');
//
// LƯU Ý: mỗi module (BattleEngine, statDecay,...) có thể dùng `globalTimeManager`
// (đồng hồ chung toàn game) HOẶC tự new TimeManager() riêng nếu muốn cô lập
// (vd: test unit, hoặc 1 trận đấu cần pause riêng mà không ảnh hưởng thọ mệnh
// đang chạy nền). BattleEngine.js mặc định tự tạo instance riêng cho mình nếu
// không được truyền vào — xem battleEngine.js.

export class TimeManager {
    constructor(tickMs = 100) {
        this.tickMs = tickMs;
        this._timers = new Map(); // id -> { callback, intervalMs, lastFired }
        this._intervalId = null;
    }

    get isRunning() {
        return this._intervalId !== null;
    }

    start() {
        if (this.isRunning) return;
        this._intervalId = setInterval(() => this._tick(), this.tickMs);
    }

    stop() {
        if (!this.isRunning) return;
        clearInterval(this._intervalId);
        this._intervalId = null;
    }

    // Đăng ký 1 tác vụ định kỳ. Nếu `id` đã tồn tại thì GHI ĐÈ (tránh đăng ký
    // trùng 1 id 2 lần tạo ra 2 timer chồng nhau — lỗi hay gặp nếu quên
    // unregister trước khi register lại).
    register(id, callback, intervalMs) {
        this._timers.set(id, { callback, intervalMs, lastFired: Date.now() });
    }

    unregister(id) {
        this._timers.delete(id);
    }

    hasTimer(id) {
        return this._timers.has(id);
    }

    _tick() {
        const now = Date.now();
        this._timers.forEach((timer) => {
            if (now - timer.lastFired >= timer.intervalMs) {
                timer.lastFired = now;
                timer.callback(now);
            }
        });
    }
}

// Đồng hồ dùng chung toàn game — dùng cho các hệ thống chạy nền xuyên suốt
// (statDecay, thọ mệnh, tâm cảnh, coreloop hàng ngày...). BattleEngine KHÔNG
// bắt buộc dùng cái này (xem lý do ở battleEngine.js).
export const globalTimeManager = new TimeManager();
