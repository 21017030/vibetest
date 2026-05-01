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

document.getElementById('theme-btn').addEventListener('click', () => {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('theme-btn').textContent = isDark ? '🌙 다크모드' : '☀️ 라이트모드';
});
