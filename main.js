function generateLotto() {
  const numbers = [];
  while (numbers.length < 6) {
    const n = Math.floor(Math.random() * 45) + 1;
    if (!numbers.includes(n)) numbers.push(n);
  }
  return numbers.sort((a, b) => a - b);
}

function ballColor(n) {
  if (n <= 10) return 'yellow';
  if (n <= 20) return 'blue';
  if (n <= 30) return 'red';
  if (n <= 40) return 'gray';
  return 'green';
}

document.getElementById('lotto-btn').addEventListener('click', () => {
  const result = document.getElementById('lotto-result');
  result.innerHTML = '';

  for (let i = 0; i < 5; i++) {
    const row = document.createElement('div');
    row.className = 'lotto-row';

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = `${i + 1}게임`;
    row.appendChild(label);

    generateLotto().forEach(n => {
      const ball = document.createElement('span');
      ball.className = `ball ${ballColor(n)}`;
      ball.textContent = n;
      row.appendChild(ball);
    });

    result.appendChild(row);
  }
});

const contactForm = document.getElementById('contact-form');
contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const btn = contactForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = '전송 중...';

  const res = await fetch(contactForm.action, {
    method: 'POST',
    body: new FormData(contactForm),
    headers: { Accept: 'application/json' }
  });

  if (res.ok) {
    status.textContent = '문의가 성공적으로 전송되었습니다. 감사합니다!';
    status.className = 'status-success';
    contactForm.reset();
  } else {
    status.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
    status.className = 'status-error';
  }
  btn.disabled = false;
  btn.textContent = '문의 보내기';
});

document.getElementById('theme-btn').addEventListener('click', () => {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('theme-btn').textContent = isDark ? '🌙 다크모드' : '☀️ 라이트모드';
});
