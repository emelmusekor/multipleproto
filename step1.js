const dan = Number(new URLSearchParams(location.search).get('dan'));
const pick = dan >= 2 && dan <= 9;
const table = [];
for (let a = pick ? dan : 2; a <= (pick ? dan : 9); a++) {
    for (let b = 1; b <= 9; b++) table.push({ question: `${a} × ${b} =`, answer: a * b });
}
const questions = shuffle(table).slice(0, pick ? 9 : 20);

makeQuiz(questions, (wrong, seconds) => {
    localStorage.setItem('wrongAnswers', JSON.stringify(wrong));
    document.getElementById('stats').textContent =
        `${questions.length}문제 중 ${questions.length - wrong.length}문제를 맞혔습니다. 걸린 시간 ${seconds}초`;
    document.getElementById('after').innerHTML = (wrong.length
        ? '<a class="btn" href="step2.html">틀린 문제 다시 풀기</a>'
        : '<p class="cheer">모두 맞혔습니다!</p>') +
        `<a class="btn" href="step1.html?dan=${pick ? dan : 'all'}">새 문제 풀기</a>`;
});
