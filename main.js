// 문제 칸을 만들고 채점한다
function makeQuiz(list, onGraded) {
    const form = document.getElementById('quiz-form');
    const box = document.getElementById('questions-container');
    const stats = document.getElementById('stats');
    const button = form.querySelector('button[type=submit]');
    const start = Date.now();
    let warned = false, done = false;
    list.forEach((q) => {
        const row = document.createElement('label');
        row.className = 'row';
        row.innerHTML = `<span>${q.question}</span><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" class="answer"><b class="mark"></b>`;
        box.appendChild(row);
    });
    const inputs = [...box.querySelectorAll('input')];
    inputs.forEach((input, i) => {
        input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && inputs[i + 1]) { e.preventDefault(); inputs[i + 1].focus(); }
        });
    });
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (done) return;
        const blank = inputs.filter((x) => x.value === '');
        if (blank.length && !warned) {
            warned = true;
            stats.textContent = `빈칸이 ${blank.length}개 있습니다. 모르면 채점하기를 한 번 더 누르세요.`;
            blank[0].focus();
            return;
        }
        done = true;
        const wrong = [];
        inputs.forEach((input, i) => {
            const ok = input.value !== '' && Number(input.value) === list[i].answer;
            input.readOnly = true;
            input.parentElement.classList.add(ok ? 'ok' : 'no');
            input.parentElement.querySelector('.mark').textContent = ok ? '맞음' : '틀림';
            if (!ok) wrong.push(list[i]);
        });
        button.hidden = true;
        onGraded(wrong, Math.round((Date.now() - start) / 1000), inputs);
    });
    if (inputs[0]) inputs[0].focus({ preventScroll: true });
}

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
