document.getElementById('lotto-btn').addEventListener('click', () => {
  const numbers = [];
  while (numbers.length < 6) {
    const n = Math.floor(Math.random() * 45) + 1;
    if (!numbers.includes(n)) numbers.push(n);
  }
  numbers.sort((a, b) => a - b);

  const result = document.getElementById('lotto-result');
  result.innerHTML = numbers.map(n => `<span class="ball">${n}</span>`).join('');
});
