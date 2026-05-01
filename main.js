// ── 페이지 전환 ──────────────────────────────────────
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    btn.classList.add('active');
    document.getElementById('page-' + btn.dataset.page).classList.remove('hidden');
  });
});

// ── 다크모드 ─────────────────────────────────────────
document.getElementById('theme-btn').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('theme-btn').textContent = isDark ? '🌙 다크모드' : '☀️ 라이트모드';
});

// ── 동물상 AI ────────────────────────────────────────
const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/OLHDUKVqu/';
let model = null;

async function loadModel() {
  try {
    model = await tmImage.load(MODEL_URL + 'model.json', MODEL_URL + 'metadata.json');
    document.getElementById('model-status').textContent = '✅ 모델 준비 완료';
  } catch {
    document.getElementById('model-status').textContent = '❌ 모델 로딩 실패';
  }
}
loadModel();

document.getElementById('img-upload').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const img = document.getElementById('preview-img');
  img.src = URL.createObjectURL(file);
  document.getElementById('preview-wrap').classList.remove('hidden');
  document.getElementById('result-wrap').classList.add('hidden');
  document.getElementById('upload-text').textContent = file.name;

  img.onload = async () => {
    if (!model) return;
    const predictions = await model.predict(img);

    predictions.sort((a, b) => b.probability - a.probability);
    const top = predictions[0];

    const label = top.className.includes('dog') || top.className === '강아지' ? '강아지상 🐶' : '고양이상 🐱';
    const resultLabel = document.getElementById('result-label');
    resultLabel.textContent = label;
    resultLabel.className = top.className.includes('dog') || top.className === '강아지' ? 'result-dog' : 'result-cat';

    const barsEl = document.getElementById('result-bars');
    barsEl.innerHTML = predictions.map(p => {
      const pct = (p.probability * 100).toFixed(1);
      const isDog = p.className.includes('dog') || p.className === '강아지';
      return `
        <div class="bar-row">
          <span class="bar-label">${isDog ? '강아지상 🐶' : '고양이상 🐱'}</span>
          <div class="bar-track">
            <div class="bar-fill ${isDog ? 'dog' : 'cat'}" style="width:${pct}%"></div>
          </div>
          <span class="bar-pct">${pct}%</span>
        </div>`;
    }).join('');

    document.getElementById('result-wrap').classList.remove('hidden');
    document.getElementById('model-status').textContent = '';
  };
});

// ── 로또 ─────────────────────────────────────────────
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

// ── 제휴 문의 폼 ──────────────────────────────────────
document.getElementById('contact-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = '전송 중...';

  const res = await fetch(e.target.action, {
    method: 'POST',
    body: new FormData(e.target),
    headers: { Accept: 'application/json' }
  });

  if (res.ok) {
    status.textContent = '문의가 성공적으로 전송되었습니다. 감사합니다!';
    status.className = 'status-success';
    e.target.reset();
  } else {
    status.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
    status.className = 'status-error';
  }
  btn.disabled = false;
  btn.textContent = '문의 보내기';
});
