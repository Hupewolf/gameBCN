// ApiQuiz.js — Module "ApiQuiz" trong sơ đồ hệ thống. Hiện tại chỉ bọc lại
// data/questionBank.js (mock database, copy nguyên từ battleSystem cũ), NHƯNG
// mọi nơi khác trong game (BattleEngine, tu luyện,...) chỉ nên import từ ĐÂY,
// không import thẳng questionBank.js. Lý do: sau này khi bạn quản MockAPI
// backend làm xong API câu hỏi thật, chỉ cần sửa DUY NHẤT hàm fetchQuestion()
// bên dưới (đổi từ đọc mảng cục bộ sang gọi fetch() thật) — không phải sửa
// lại BattleEngine hay bất kỳ chỗ nào khác đang dùng nó.

import { questionBank, getRandomQuestion } from '../data/questionBank.js';

export class ApiQuiz {
    // @param {number} excludeIndex - index câu hỏi vừa hỏi trước đó, tránh lặp lại
    // @returns {{question, choices, correctIndex, _index} | null}
    static fetchQuestion(excludeIndex = -1) {
        return getRandomQuestion(excludeIndex);
    }

    // Chừa sẵn — khi có API thật thì viết logic fetch() ở đây, giữ nguyên
    // shape trả về {question, choices, correctIndex, _index} để không phải
    // sửa nơi gọi. Có thể làm async, BattleEngine sẽ cần await khi đó.
    //
    // static async fetchFromRemote(excludeIndex = -1) {
    //     const res = await fetch(`${API_BASE}/quiz/random?exclude=${excludeIndex}`);
    //     return res.json();
    // }

    static get totalQuestions() {
        return questionBank.length;
    }
}
