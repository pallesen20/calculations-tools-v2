document.addEventListener('DOMContentLoaded', () => {
  const taskBtns = document.querySelectorAll('.tte-task-btn');
  const distractBtns = document.querySelectorAll('.tte-distract-btn');
  const estimateInput = document.getElementById('tte-estimate');
  const resultEl = document.getElementById('tte-result');

  const TASK_MULT = { admin: 1.5, creative: 2.5, physical: 1.75, complex: 3.0 };
  const DISTRACT_MULT = { low: 1.0, medium: 1.25, high: 1.5 };

  taskBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      taskBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calculate();
    });
  });

  distractBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      distractBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calculate();
    });
  });

  estimateInput.addEventListener('input', calculate);
  estimateInput.addEventListener('change', calculate);

  function getActiveAttr(cls, attr) {
    const btn = document.querySelector('.' + cls + '.active');
    return btn ? btn.dataset[attr] : null;
  }

  function fmt(mins) {
    const m = Math.round(mins);
    if (m < 60) return m + ' min';
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem === 0 ? h + 'h' : h + 'h ' + rem + 'm';
  }

  function calculate() {
    const raw = parseFloat(estimateInput.value);
    if (!raw || raw <= 0) { resultEl.innerHTML = ''; return; }

    const task = getActiveAttr('tte-task-btn', 'task') || 'creative';
    const distract = getActiveAttr('tte-distract-btn', 'distract') || 'medium';

    const taskMult = TASK_MULT[task];
    const distractMult = DISTRACT_MULT[distract];
    const adjusted = raw * taskMult * distractMult;
    const minEst = adjusted * 0.75;
    const maxEst = adjusted * 1.35;
    const buffer = adjusted - raw;
    const calBlock = adjusted * 1.2;

    const distractPct = distract === 'high' ? 35 : distract === 'medium' ? 25 : 10;
    const restartPct = 20;
    const transitionPct = task === 'complex' ? 20 : 15;
    const scopePct = Math.max(5, 100 - distractPct - restartPct - transitionPct);

    resultEl.innerHTML =
      '<div class="tte-result-main">' +
        '<div class="tte-rl">Realistic estimate</div>' +
        '<div class="tte-rv">' + fmt(adjusted) + '</div>' +
        '<div class="tte-rs">You estimated ' + fmt(raw) + ' - buffer needed: +' + fmt(buffer) + '</div>' +
      '</div>' +
      '<div class="tte-grid">' +
        '<div class="tte-block"><div class="tte-rl">Best case</div><div class="tte-rv">' + fmt(minEst) + '</div></div>' +
        '<div class="tte-block"><div class="tte-rl">Worst case</div><div class="tte-rv">' + fmt(maxEst) + '</div></div>' +
        '<div class="tte-block"><div class="tte-rl">Calendar block</div><div class="tte-rv">' + fmt(calBlock) + '</div></div>' +
      '</div>' +
      '<div class="tte-breakdown">' +
        '<div class="tte-bd-title">Where the extra time goes</div>' +
        '<div class="tte-bd-row"><span class="tte-bd-label">Distraction &amp; refocusing</span><span class="tte-bd-val">' + distractPct + '%</span></div>' +
        '<div class="tte-bd-row"><span class="tte-bd-label">Restarting after interruption</span><span class="tte-bd-val">' + restartPct + '%</span></div>' +
        '<div class="tte-bd-row"><span class="tte-bd-label">Task transitions &amp; setup</span><span class="tte-bd-val">' + transitionPct + '%</span></div>' +
        '<div class="tte-bd-row"><span class="tte-bd-label">Underestimated scope</span><span class="tte-bd-val">' + scopePct + '%</span></div>' +
      '</div>';
  }

  calculate();
});
