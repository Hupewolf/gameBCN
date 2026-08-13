// thanThongProgress.js — Lưu/khôi phục tiến độ thần thông của người chơi.
//
// TẠM THỜI dùng localStorage (giống cách playerState.js/login.js đang làm),
// vì backend MockAPI của bạn quản chưa có endpoint riêng cho thần thông. Khi
// có API thật, chỉ cần đổi 2 hàm load()/save() bên dưới sang gọi fetch(),
// KHÔNG cần sửa thanThong.js — trang chỉ gọi qua đúng 2 hàm này.
//
// Vì sao KHÔNG lưu nguyên instance Player/ShenTong vào localStorage: instance
// class có method, JSON.stringify sẽ làm mất hết method đó. Thay vào đó chỉ
// lưu phần DATA THÔ tối thiểu (id thần thông -> số tầng đã mở + id các nâng
// cấp đã chọn), rồi mỗi lần tải trang DỰNG LẠI Player + ShenTong mới từ 0 và
// replay đúng các lựa chọn cũ vào — luôn cho ra đúng 1 trạng thái duy nhất,
// không sợ 2 nguồn dữ liệu lệch nhau.

import { Player } from '../entities/Player.js';
import { ShenTong } from '../skills/ShenTong.js';
import { SHEN_TONG_CATALOG } from '../data/shenTongCatalog.example.js';

const STORAGE_KEY = 'gameBCN_thanThongProgress';

// { C: { unlockedTiers: 2, selectedUpgradeIds: ['c_upg_05','c_upg_02'] }, JS: {...} }
function loadRaw() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
    } catch {
        return {};
    }
}

function saveRaw(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Dựng lại { player, shenTongs: Map<id, ShenTong> } từ dữ liệu đã lưu.
export function loadPlayerSession() {
    const raw = loadRaw();
    const player = new Player('Nhân');
    const shenTongs = new Map();

    SHEN_TONG_CATALOG.forEach(({ id, name, pool }) => {
        const shenTong = new ShenTong(id, name, pool);
        const saved = raw[id];

        if (saved) {
            shenTong.unlockedTiers = saved.unlockedTiers ?? 0;
            (saved.selectedUpgradeIds ?? []).forEach((upgId) => {
                const upg = pool.find(u => u.id === upgId);
                if (!upg) return; // pool đổi (xoá bớt nâng cấp) -> bỏ qua, không crash
                shenTong.applyUpgrade(player, upg);
            });
        }

        shenTongs.set(id, shenTong);
    });

    return { player, shenTongs };
}

// Lưu lại tiến độ hiện tại của TẤT CẢ thần thông (gọi sau mỗi lần chọn nâng cấp)
export function savePlayerSession(shenTongs) {
    const raw = {};
    shenTongs.forEach((shenTong, id) => {
        raw[id] = {
            unlockedTiers: shenTong.unlockedTiers,
            selectedUpgradeIds: shenTong.selectedUpgrades.map(u => u.id),
        };
    });
    saveRaw(raw);
}

// Dev-only: xoá sạch tiến độ để test lại từ đầu
export function resetProgress() {
    localStorage.removeItem(STORAGE_KEY);
}
