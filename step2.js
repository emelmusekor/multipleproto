let retryQuestions = [];
try { retryQuestions = JSON.parse(localStorage.getItem('wrongAnswers')) || []; } catch (e) { /* 기록이 없으면 빈 목록 */ }

if (!retryQuestions.length) {
    document.getElementById('stats').textContent = '다시 풀 문제가 없습니다.';
    document.getElementById('finish-button').hidden = true;
} else {
    makeQuiz(shuffle(retryQuestions.slice()), (wrong, seconds, inputs) => {
        localStorage.setItem('wrongAnswers', JSON.stringify(wrong));
        document.getElementById('stats').textContent = wrong.length
            ? `아직 틀린 문제가 ${wrong.length}개 있습니다.`
            : '틀렸던 문제를 모두 맞혔습니다!';
        inputs.forEach((input) => {
            const row = input.parentElement;
            const q = wrong.find((x) => x.question === row.firstElementChild.textContent);
            if (q) row.querySelector('.mark').textContent = `정답 ${q.answer}`;
        });
        if (wrong.length) {
            document.getElementById('after').innerHTML = '<a class="btn" href="step2.html">한 번 더 풀기</a>';
        }
    });
}
