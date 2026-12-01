// ============================================================================
// QUIZMASTER - RESULTS & REVIEW CONTROLLER (result.html)
// Circular Score Gauge Animation, Breakdown KPIs, Answer Review
// ============================================================================

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const attemptId = urlParams.get('attemptId');

  if (!attemptId) {
    showToast('No attempt ID provided. Redirecting to dashboard...', 'warning');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);
    return;
  }

  await loadResultData(attemptId);
});

async function loadResultData(attemptId) {
  const loadingEl = document.getElementById('result-loading');
  const contentEl = document.getElementById('result-content');

  try {
    const response = await apiFetch(`/results/${attemptId}`);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to load result details.');
    }

    const data = response.data;

    if (loadingEl) loadingEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'block';

    renderScoreCard(data);
    renderReviewList(data.review || []);
    setupActionButtons(data);
  } catch (err) {
    if (loadingEl) {
      loadingEl.innerHTML = `
        <div class="glass-card" style="padding: 2.5rem; text-align: center;">
          <h3 style="color: var(--accent-red); margin-bottom: 1rem;">Could not load results</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem;">${err.message}</p>
          <a href="index.html" class="btn btn-primary">Return to Dashboard</a>
        </div>
      `;
    }
    showToast(err.message, 'error');
  }
}

function renderScoreCard(data) {
  const catNameEl = document.getElementById('result-category-name');
  if (catNameEl) catNameEl.textContent = `${data.category_name || 'Quiz'} Results`;

  const studentNameEl = document.getElementById('result-student-name');
  if (studentNameEl) studentNameEl.textContent = `Completed by ${data.student_name || 'Student'}`;

  const totalQ = Number(data.total_questions) > 0 ? Number(data.total_questions) : 1;
  const percent = data.percentage !== undefined
    ? Math.round(Number(data.percentage) || 0)
    : Math.round(((Number(data.score) || 0) / totalQ) * 100);
  const percentEl = document.getElementById('gauge-percentage-text');
  if (percentEl) percentEl.textContent = `${percent}%`;

  const scoreFractionEl = document.getElementById('score-fraction-text');
  if (scoreFractionEl) {
    scoreFractionEl.textContent = `${data.correct_answers} / ${data.total_questions} Questions`;
  }

  // Animate Circular Gauge
  const gaugeFill = document.getElementById('gauge-fill-circle');
  if (gaugeFill) {
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    gaugeFill.style.strokeDasharray = `${circumference}`;
    gaugeFill.style.strokeDashoffset = `${circumference}`;

    if (percent >= 80) {
      gaugeFill.style.stroke = '#10b981';
    } else if (percent >= 60) {
      gaugeFill.style.stroke = '#8b5cf6';
    } else {
      gaugeFill.style.stroke = '#ef4444';
    }

    setTimeout(() => {
      const offset = circumference - (percent / 100) * circumference;
      gaugeFill.style.strokeDashoffset = `${offset}`;
    }, 200);
  }

  // Pass / Fail Status Pill (60% threshold)
  const statusPill = document.getElementById('result-status-badge');
  const isPassed = percent >= 60;
  if (statusPill) {
    if (isPassed) {
      statusPill.className = 'result-status-pill passed';
      statusPill.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        <span>Passed Successfully (${percent}%)</span>
      `;
    } else {
      statusPill.className = 'result-status-pill failed';
      statusPill.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        <span>Needs Improvement (< 60%)</span>
      `;
    }
  }

  // KPI boxes
  const correctEl = document.getElementById('kpi-correct');
  if (correctEl) correctEl.textContent = data.correct_answers;

  const incorrectEl = document.getElementById('kpi-incorrect');
  if (incorrectEl) incorrectEl.textContent = data.incorrect_answers;

  const timeEl = document.getElementById('kpi-time');
  if (timeEl) {
    timeEl.textContent = data.created_at ? new Date(data.created_at).toLocaleTimeString() : 'Recorded';
  }

  const accuracyEl = document.getElementById('kpi-accuracy');
  if (accuracyEl) accuracyEl.textContent = `${percent}%`;
}

function renderReviewList(reviews) {
  const container = document.getElementById('review-list-container');
  if (!container) return;

  if (!reviews || reviews.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); text-align: center;">No review answers recorded for this attempt.</p>`;
    return;
  }

  const letters = ['A', 'B', 'C', 'D'];

  container.innerHTML = reviews.map((item, idx) => {
    const isCorrect = item.is_correct;
    const statusClass = isCorrect ? 'correct' : 'incorrect';
    const statusIcon = isCorrect
      ? `<span class="badge badge-easy">✓ Correct</span>`
      : `<span class="badge badge-hard">✗ Incorrect</span>`;

    const userSelectedText = item.selected_option ? String(item.selected_option).trim() : '';
    const correctText = item.correct_option ? String(item.correct_option).trim() : '';

    const optionsHtml = (item.options || []).map((opt, optIdx) => {
      const optStr = String(opt).trim();
      let optClass = 'review-opt';
      let tag = '';

      const isThisCorrect = (optStr.toLowerCase() === correctText.toLowerCase());
      const isThisSelected = (optStr.toLowerCase() === userSelectedText.toLowerCase());

      if (isThisCorrect) {
        optClass += ' correct-answer';
        tag = `<span style="font-size: 0.75rem; font-weight: 700; color: #10b981;">(Correct Answer ✓)</span>`;
      } else if (isThisSelected && !isCorrect) {
        optClass += ' user-selected-wrong';
        tag = `<span style="font-size: 0.75rem; font-weight: 700; color: #ef4444;">(Your Selection)</span>`;
      }

      return `
        <div class="${optClass}">
          <span><strong>${letters[optIdx]}.</strong> ${escapeHtml(opt)}</span>
          ${tag}
        </div>
      `;
    }).join('');

    return `
      <div class="glass-card review-item ${statusClass}">
        <div class="review-header">
          <span class="question-number-pill">Question ${idx + 1}</span>
          ${statusIcon}
        </div>
        <div class="review-question-text">${escapeHtml(item.question_text)}</div>
        <div class="review-options">
          ${optionsHtml}
        </div>
      </div>
    `;
  }).join('');
}

function setupActionButtons(data) {
  const retakeBtn = document.getElementById('btn-retake-quiz');
  if (retakeBtn) {
    retakeBtn.addEventListener('click', () => {
      window.location.href = `quiz.html?category=${data.category_id}`;
    });
  }
}

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
