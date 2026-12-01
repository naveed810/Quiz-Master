// ============================================================================
// QUIZMASTER - QUIZ RUNTIME CONTROLLER (quiz.html)
// One question at a time, 10-minute timer, question palette, anti-cheat submit
// ============================================================================

let currentQuestions = [];
let currentIndex = 0;
let userAnswers = {}; // questionId -> selectedOptionText string
let userOptionIndices = {}; // questionId -> optionIndex (0..3)
let timerSeconds = 600; // 10 minutes
let timerInterval = null;
let categoryId = null;
let categoryInfo = null;
let isSubmitting = false;

document.addEventListener('DOMContentLoaded', async () => {
  const user = getCurrentUser();
  const urlParams = new URLSearchParams(window.location.search);
  categoryId = urlParams.get('category');

  if (!user) {
    showToast('Please sign in or register to take a quiz.', 'info');
    setTimeout(() => {
      window.location.href = `login.html?redirect=${encodeURIComponent(window.location.search)}`;
    }, 1200);
    return;
  }

  if (!categoryId) {
    showToast('No quiz category selected. Redirecting to categories...', 'warning');
    setTimeout(() => {
      window.location.href = 'index.html#categories';
    }, 1500);
    return;
  }

  await loadQuizData();
  setupNavigationListeners();
});

async function loadQuizData() {
  const loadingEl = document.getElementById('quiz-loading');
  const contentEl = document.getElementById('quiz-content');

  try {
    const response = await apiFetch(`/questions/${categoryId}`);
    if (!response.success || !response.data || response.data.length === 0) {
      throw new Error(response.error || 'No questions available for this category.');
    }

    currentQuestions = response.data;
    categoryInfo = response.category;
    currentIndex = 0;
    userAnswers = {};
    userOptionIndices = {};

    if (loadingEl) loadingEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'block';

    const catTitleEl = document.getElementById('quiz-category-title');
    if (catTitleEl) {
      catTitleEl.textContent = categoryInfo ? `${categoryInfo.name} Assessment` : `${categoryId.toUpperCase()} Quiz`;
    }

    startCountdownTimer();
    renderPalette();
    renderCurrentQuestion();
  } catch (err) {
    if (loadingEl) {
      loadingEl.innerHTML = `
        <div class="glass-card" style="padding: 2.5rem; text-align: center;">
          <h3 style="color: var(--accent-red); margin-bottom: 1rem;">Failed to load quiz</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem;">${err.message}</p>
          <a href="index.html#categories" class="btn btn-secondary">Back to Categories</a>
        </div>
      `;
    }
    showToast(err.message, 'error');
  }
}

function startCountdownTimer() {
  const timerDisplay = document.getElementById('timer-display');
  const timerBox = document.getElementById('timer-box');

  function updateTimer() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    if (timerDisplay) {
      timerDisplay.textContent = formatted;
    }

    if (timerBox) {
      if (timerSeconds <= 60) {
        timerBox.className = 'timer-box danger';
      } else if (timerSeconds <= 180) {
        timerBox.className = 'timer-box warning';
      }
    }

    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      showToast('Time has expired! Submitting your quiz automatically...', 'warning');
      submitQuiz(true);
    } else {
      timerSeconds--;
    }
  }

  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);
}

function renderCurrentQuestion() {
  if (!currentQuestions || currentQuestions.length === 0) return;

  const q = currentQuestions[currentIndex];
  const total = currentQuestions.length;

  const qNumPill = document.getElementById('question-number-pill');
  if (qNumPill) qNumPill.textContent = `Question ${currentIndex + 1} of ${total}`;

  const progressBar = document.getElementById('quiz-progress-bar');
  if (progressBar) {
    const progressPercent = Math.round(((currentIndex + 1) / total) * 100);
    progressBar.style.width = `${progressPercent}%`;
  }

  const qText = document.getElementById('question-text');
  if (qText) qText.textContent = q.question_text;

  const optionsContainer = document.getElementById('options-container');
  if (optionsContainer) {
    const letters = ['A', 'B', 'C', 'D'];
    optionsContainer.innerHTML = (q.options || []).map((opt, idx) => {
      const isSelected = userOptionIndices[q.id] === idx;
      return `
        <button type="button" class="option-btn ${isSelected ? 'selected' : ''}" onclick="selectOption(${idx})">
          <div class="option-key">${letters[idx]}</div>
          <div class="option-text">${escapeHtml(opt)}</div>
          ${isSelected ? `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple-light)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          ` : ''}
        </button>
      `;
    }).join('');
  }

  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const submitBtn = document.getElementById('btn-submit-quiz');

  if (prevBtn) prevBtn.disabled = currentIndex === 0;

  if (currentIndex === total - 1) {
    if (nextBtn) nextBtn.style.display = 'none';
    if (submitBtn) submitBtn.style.display = 'inline-flex';
  } else {
    if (nextBtn) nextBtn.style.display = 'inline-flex';
    if (submitBtn) submitBtn.style.display = 'none';
  }

  renderPalette();
}

window.selectOption = function(optionIndex) {
  const q = currentQuestions[currentIndex];
  userOptionIndices[q.id] = optionIndex;
  userAnswers[q.id] = q.options[optionIndex];
  renderCurrentQuestion();
};

function renderPalette() {
  const paletteEl = document.getElementById('question-palette');
  if (!paletteEl) return;

  paletteEl.innerHTML = currentQuestions.map((q, idx) => {
    const isCurrent = idx === currentIndex;
    const isAnswered = userOptionIndices[q.id] !== undefined;
    let classes = 'palette-btn';
    if (isCurrent) classes += ' active';
    if (isAnswered) classes += ' answered';

    return `
      <button type="button" class="${classes}" onclick="jumpToQuestion(${idx})" title="Question ${idx + 1}">
        ${idx + 1}
      </button>
    `;
  }).join('');
}

window.jumpToQuestion = function(index) {
  if (index >= 0 && index < currentQuestions.length) {
    currentIndex = index;
    renderCurrentQuestion();
  }
};

function setupNavigationListeners() {
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const submitBtn = document.getElementById('btn-submit-quiz');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        renderCurrentQuestion();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentIndex < currentQuestions.length - 1) {
        currentIndex++;
        renderCurrentQuestion();
      }
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      promptSubmitModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      if (currentIndex < currentQuestions.length - 1) {
        currentIndex++;
        renderCurrentQuestion();
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      if (currentIndex > 0) {
        currentIndex--;
        renderCurrentQuestion();
      }
    } else if (['a', 'A', '1'].includes(e.key)) {
      selectOption(0);
    } else if (['b', 'B', '2'].includes(e.key)) {
      selectOption(1);
    } else if (['c', 'C', '3'].includes(e.key)) {
      selectOption(2);
    } else if (['d', 'D', '4'].includes(e.key)) {
      selectOption(3);
    }
  });
}

function promptSubmitModal() {
  const total = currentQuestions.length;
  const answeredCount = Object.keys(userOptionIndices).length;
  const unansweredCount = total - answeredCount;

  const modal = document.getElementById('submit-confirm-modal');
  const statsEl = document.getElementById('modal-answered-stats');

  if (statsEl) {
    statsEl.innerHTML = `
      <p style="margin-bottom: 0.5rem;">Answered: <strong style="color: var(--accent-green);">${answeredCount}</strong> / ${total}</p>
      ${unansweredCount > 0
        ? `<p style="color: var(--accent-amber);">⚠️ You have <strong>${unansweredCount}</strong> unanswered questions!</p>`
        : `<p style="color: var(--accent-purple-light);">✨ You answered all questions!</p>`}
    `;
  }

  if (modal) modal.classList.add('show');
}

window.closeSubmitModal = function() {
  const modal = document.getElementById('submit-confirm-modal');
  if (modal) modal.classList.remove('show');
};

window.submitQuiz = async function(isAutoSubmit = false) {
  if (isSubmitting) return;
  if (!currentQuestions || currentQuestions.length === 0) {
    showToast('No quiz questions loaded to submit.', 'error');
    return;
  }
  isSubmitting = true;

  clearInterval(timerInterval);
  closeSubmitModal();

  const formattedAnswers = currentQuestions.map(q => ({
    questionId: q.id,
    selectedOption: userAnswers[q.id] !== undefined ? userAnswers[q.id] : null,
    selectedOptionIndex: userOptionIndices[q.id] !== undefined ? userOptionIndices[q.id] : null
  }));

  const submitBtn = document.getElementById('btn-submit-quiz');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Grading Quiz...</span>`;
  }

  showToast('Evaluating your quiz on the server...', 'info');

  try {
    const response = await apiFetch('/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({
        categoryId,
        answers: formattedAnswers
      })
    });

    if (response.success && response.attemptId) {
      showToast('Score calculated successfully!', 'success');
      setTimeout(() => {
        window.location.href = `result.html?attemptId=${response.attemptId}`;
      }, 700);
    } else {
      throw new Error(response.error || 'Failed to submit quiz.');
    }
  } catch (err) {
    showToast(err.message || 'Submission error.', 'error');
    isSubmitting = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>Submit Quiz</span>`;
    }
  }
};

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
