// ── 페이지 전환 ──────────────────────────────────────
// 네비게이션 버튼을 클릭하면 해당 페이지만 보이게 하고 나머지는 숨긴다
function navigateTo(pageId) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const targetBtn = document.querySelector(`.nav-btn[data-page="${pageId}"]`);
  if (targetBtn) targetBtn.classList.add('active');
  document.getElementById('page-' + pageId).classList.remove('hidden');
  window.scrollTo(0, 0);
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.page));
});

// 푸터 링크도 동일하게 페이지 전환
document.querySelectorAll('.footer-link').forEach(link => {
  link.addEventListener('click', () => navigateTo(link.dataset.page));
});

// ── 다크모드 ─────────────────────────────────────────
// 버튼 클릭 시 <html> 태그의 data-theme 속성을 바꿔 CSS 변수가 자동으로 전환된다
document.getElementById('theme-btn').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  // 현재 모드에 따라 버튼 텍스트도 업데이트
  document.getElementById('theme-btn').textContent = isDark ? '🌙 다크모드' : '☀️ 라이트모드';
});

// ── 동물상 AI ────────────────────────────────────────
// Teachable Machine에서 학습시킨 모델의 주소
const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/OLHDUKVqu/';
let model = null; // 모델이 로드되기 전까지는 null

// 페이지 로드 시 모델을 미리 불러놓는다 (분석 시 딜레이 방지)
async function loadModel() {
  try {
    // model.json: 모델 구조와 가중치 / metadata.json: 클래스 이름 등 부가 정보
    model = await tmImage.load(MODEL_URL + 'model.json', MODEL_URL + 'metadata.json');
    document.getElementById('model-status').textContent = '✅ 모델 준비 완료';
  } catch {
    document.getElementById('model-status').textContent = '❌ 모델 로딩 실패';
  }
}
loadModel();

// 이미지 파일을 받아 AI 예측을 실행하는 함수
async function handleFile(file) {
  // 이미지 파일이 아닌 경우 무시
  if (!file || !file.type.startsWith('image/')) return;

  const dropZone = document.getElementById('drop-zone');
  const dropContent = document.getElementById('drop-content');
  const img = document.getElementById('preview-img');

  // 업로드된 파일을 브라우저 메모리에서 URL로 변환해 <img>에 표시
  img.src = URL.createObjectURL(file);
  img.classList.remove('hidden');
  dropContent.classList.add('hidden'); // 안내 텍스트 숨김
  dropZone.classList.remove('drag-over');
  document.getElementById('result-wrap').classList.add('hidden'); // 이전 결과 초기화

  // 이미지가 완전히 로드된 후 예측 실행 (로드 전에 실행하면 빈 이미지를 분석할 수 있음)
  img.onload = async () => {
    if (!model) return;
    // predict()는 각 클래스별 확률을 배열로 반환 ex) [{className: 'dog', probability: 0.9}, ...]
    const predictions = await model.predict(img);
    // 확률 높은 순으로 정렬
    predictions.sort((a, b) => b.probability - a.probability);
    const top = predictions[0]; // 가장 확률이 높은 결과

    // 클래스 이름에 'dog' 또는 '강아지'가 포함되면 강아지상으로 판단
    const isDogTop = top.className.includes('dog') || top.className === '강아지';
    const resultLabel = document.getElementById('result-label');
    resultLabel.textContent = isDogTop ? '강아지상 🐶' : '고양이상 🐱';
    resultLabel.className = isDogTop ? 'result-dog' : 'result-cat';

    // 각 클래스의 확률을 퍼센트 바로 렌더링
    document.getElementById('result-bars').innerHTML = predictions.map(p => {
      const pct = (p.probability * 100).toFixed(1); // 소수점 1자리까지 표시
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
}

// 파일 선택 input으로 업로드한 경우
document.getElementById('img-upload').addEventListener('change', (e) => {
  handleFile(e.target.files[0]);
});

// ── 드래그 앤 드롭 ────────────────────────────────────
const dropZone = document.getElementById('drop-zone');

// 드롭존 클릭 시 숨겨진 파일 input을 대신 클릭 (파일 탐색기 열기)
dropZone.addEventListener('click', () => document.getElementById('img-upload').click());

// 파일을 드래그해서 드롭존 위에 올려놓은 상태 - 브라우저 기본 동작(파일 열기) 방지
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over'); // 테두리 강조
});

// 파일이 드롭존 영역 밖으로 나갔을 때 강조 해제
// relatedTarget: 마우스가 이동한 대상 요소 - 자식 요소로 이동한 경우엔 해제하지 않음
dropZone.addEventListener('dragleave', (e) => {
  if (!dropZone.contains(e.relatedTarget)) dropZone.classList.remove('drag-over');
});

// 파일을 드롭존에 놓았을 때 - 브라우저 기본 동작 방지 후 handleFile 실행
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  handleFile(e.dataTransfer.files[0]); // dataTransfer: 드래그로 전달된 파일 목록
});

// ── 로또 번호 생성 ────────────────────────────────────
// 1~45 사이의 숫자 6개를 중복 없이 랜덤으로 뽑아 오름차순으로 반환
function generateLotto() {
  const numbers = [];
  while (numbers.length < 6) {
    const n = Math.floor(Math.random() * 45) + 1; // 1 이상 45 이하의 정수
    if (!numbers.includes(n)) numbers.push(n); // 중복이면 버리고 다시 뽑음
  }
  return numbers.sort((a, b) => a - b);
}

// 실제 로또 공 색상 규칙에 맞게 번호별 색상 클래스 반환
function ballColor(n) {
  if (n <= 10) return 'yellow'; // 1~10
  if (n <= 20) return 'blue';   // 11~20
  if (n <= 30) return 'red';    // 21~30
  if (n <= 40) return 'gray';   // 31~40
  return 'green';               // 41~45
}

// 버튼 클릭 시 5게임 분량의 번호를 화면에 렌더링
document.getElementById('lotto-btn').addEventListener('click', () => {
  const result = document.getElementById('lotto-result');
  result.innerHTML = ''; // 이전 결과 초기화
  for (let i = 0; i < 5; i++) {
    const row = document.createElement('div');
    row.className = 'lotto-row';
    // 게임 번호 라벨 (1게임, 2게임 ...)
    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = `${i + 1}게임`;
    row.appendChild(label);
    // 번호마다 공 모양 span 생성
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
// 폼 제출 시 페이지 이동 없이 Formspree API로 비동기 전송
document.getElementById('contact-form').addEventListener('submit', async (e) => {
  e.preventDefault(); // 브라우저 기본 폼 제출(페이지 이동) 방지
  const status = document.getElementById('form-status');
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true; // 중복 제출 방지
  btn.textContent = '전송 중...';

  const res = await fetch(e.target.action, {
    method: 'POST',
    body: new FormData(e.target), // 폼 데이터를 그대로 전송
    headers: { Accept: 'application/json' } // JSON 응답 요청 (Formspree 요구사항)
  });

  if (res.ok) {
    status.textContent = '문의가 성공적으로 전송되었습니다. 감사합니다!';
    status.className = 'status-success';
    e.target.reset(); // 전송 성공 시 폼 초기화
  } else {
    status.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
    status.className = 'status-error';
  }
  btn.disabled = false;
  btn.textContent = '문의 보내기';
});
