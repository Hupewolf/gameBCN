// shenTongCatalog.example.js — Danh sách TẤT CẢ thần thông trong game, dùng
// để render UI trang thanThong. Muốn thêm thần thông mới (vd: 'PYTHON'):
//   1. Tạo pythonShenTongPool.example.js theo mẫu shenTongPool.example.js (C)
//   2. Thêm 1 block vào CATALOG bên dưới, import pool tương ứng
// Không cần sửa thanThong.js — trang tự đọc danh sách này để vẽ UI.

import { C_SHEN_TONG_POOL } from './shenTongPool.example.js';
import { JS_SHEN_TONG_POOL } from './jsShenTongPool.example.js';
import { CSS_SHEN_TONG_POOL } from './cssShenTongPool.example.js';
import { JAVA_SHEN_TONG_POOL } from './javaShenTongPool.example.js';

export const SHEN_TONG_CATALOG = [
    { id: 'C', name: 'Thần Thông C', icon: 'fa-solid fa-microchip', color: '96, 165, 250', pool: C_SHEN_TONG_POOL },
    { id: 'JS', name: 'Thần Thông JavaScript', icon: 'fa-brands fa-js', color: '250, 204, 21', pool: JS_SHEN_TONG_POOL },
    { id: 'CSS', name: 'Thần Thông CSS', icon: 'fa-brands fa-css3-alt', color: '96, 165, 250', pool: CSS_SHEN_TONG_POOL },
    { id: 'JAVA', name: 'Thần Thông Java', icon: 'fa-brands fa-java', color: '248, 113, 113', pool: JAVA_SHEN_TONG_POOL },
];
