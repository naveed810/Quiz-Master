// ============================================================================
// QUIZMASTER - ADMIN DASHBOARD CONTROLLER (admin.html)
// Protected Question Bank CRUD & Attempts Audit (BIGINT IDs & text correct_option)
// ============================================================================

let currentAdminTab = 'questions';
let cachedCategories = [];
let editingQuestionId = null;

document.addEventListener('DOMContentLoaded', async () => {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    showToast('Unauthorized: Administrative access required.', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1200);
    return;
  }

  setupAdminTabs();
  setupQuestionModal();

  await loadCategories();
  await loadAdminStats();
  await loadQuestions('all');
});

function setupAdminTabs() {
  const tabBtns = document.querySelectorAll('.admin-tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      currentAdminTab = target;

      document.getElementById('tab-questions-content').style.display = target === 'questions' ? 'block' : 'none';
      document.getElementById('tab-attempts-content').style.display = target === 'attempts' ? 'block' : 'none';

      if (target === 'attempts') {
        loadAttempts();
      }
    });
  });
}

async function loadAdminStats() {
  try {
    const res = await apiFetch('/admin/stats');
    if (res.success && res.data) {
      document.getElementById('stat-students').textContent = res.data.total_students;
      document.getElementById('stat-attempts').textContent = res.data.total_attempts;
      document.getElementById('stat-questions').textContent = res.data.total_questions;
      document.getElementById('stat-avg-score').textContent = `${res.data.average_score}%`;
    }
  } catch (err) {
    console.error('Failed to load admin stats:', err);
  }
}

async function loadCategories() {
  try {
    const res = await apiFetch('/categories');
    if (res.success && res.data) {
      cachedCategories = res.data;

      const filterSelect = document.getElementById('admin-cat-filter');
      if (filterSelect) {
        filterSelect.innerHTML = `<option value="all">All Categories</option>` +
          cachedCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

        filterSelect.addEventListener('change', () => {
          loadQuestions(filterSelect.value);
        });
      }

      const modalSelect = document.getElementById('modal-cat-select');
      if (modalSelect) {
        modalSelect.innerHTML = cachedCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
      }
    }
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
}

async function loadQuestions(catFilter = 'all') {
  const container = document.getElementById('admin-questions-list');
  if (!container) return;

  container.innerHTML = `<div style="text-align: center; padding: 2rem; color: var(--text-muted);">Loading questions...</div>`;

  try {
    const url = catFilter === 'all' ? '/admin/questions' : `/admin/questions?category=${catFilter}`;
    const res = await apiFetch(url);

    if (!res.success || !res.data || res.data.length === 0) {
      container.innerHTML = `
        <div class="glass-card" style="padding: 2.5rem; text-align: center; color: var(--text-muted);">
          <p>No questions found in this category.</p>
        </div>
      `;
      return;
    }

    const questions = res.data;
    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = questions.map((q, idx) => {
      const correctStr = String(q.correct_option || '').trim().toLowerCase();

      const optionsHtml = (q.options || []).map((opt, optIdx) => {
        const isCorrect = String(opt).trim().toLowerCase() === correctStr;
        return `
          <div style="font-size: 0.9rem; padding: 0.4rem 0.75rem; border-radius: 6px; margin-bottom: 0.3rem; background: ${isCorrect ? 'rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.35); color: #34d399;' : 'rgba(255, 255, 255, 0.03);'};">
            <strong>${letters[optIdx]}.</strong> ${escapeHtml(opt)} ${isCorrect ? '✓ (Correct)' : ''}
          </div>
        `;
      }).join('');

      return `
        <div class="glass-card" style="padding: 1.75rem; margin-bottom: 1.25rem;">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 0.85rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
              <span class="badge" style="background: rgba(139, 92, 246, 0.2); color: var(--accent-purple-light); font-weight: 700;">#${q.id}</span>
              <span class="badge" style="background: rgba(255, 255, 255, 0.08);">${escapeHtml(q.category_name)}</span>
            </div>
            <div style="display: flex; gap: 0.5rem;">
              <button class="btn btn-secondary btn-sm" onclick="openEditModal(${q.id})" title="Edit Question">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                <span>Edit</span>
              </button>
              <button class="btn btn-danger btn-sm" onclick="deleteQuestion(${q.id})" title="Delete Question">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>

          <h4 style="font-size: 1.15rem; margin-bottom: 1rem; font-weight: 600;">${escapeHtml(q.question_text)}</h4>
          <div style="margin-bottom: 0.5rem;">${optionsHtml}</div>
        </div>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = `<div style="color: var(--accent-red); text-align: center; padding: 2rem;">Error: ${err.message}</div>`;
  }
}

async function loadAttempts() {
  const tableBody = document.getElementById('admin-attempts-body');
  if (!tableBody) return;

  tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">Loading attempt history...</td></tr>`;

  try {
    const res = await apiFetch('/admin/attempts');
    if (!res.success || !res.data || res.data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">No student attempts recorded yet.</td></tr>`;
      return;
    }

    tableBody.innerHTML = res.data.map(att => {
      const statusPill = att.passed
        ? `<span class="badge badge-easy">Passed</span>`
        : `<span class="badge badge-hard">Failed</span>`;

      const timeStr = typeof att.time_spent_seconds === 'number'
        ? `${Math.floor(att.time_spent_seconds / 60)}m ${att.time_spent_seconds % 60}s`
        : (att.total_questions ? `${att.total_questions} Questions` : 'Completed');
      const dateStr = att.created_at ? new Date(att.created_at).toLocaleString() : 'Recent';

      const pct = att.percentage !== undefined
        ? att.percentage
        : Math.round(((Number(att.score) || 0) / (Number(att.total_questions) || 1)) * 100);

      return `
        <tr>
          <td><strong>${escapeHtml(att.student_name)}</strong></td>
          <td>${escapeHtml(att.category_name)}</td>
          <td><strong style="font-size: 1.1rem; color: ${att.passed ? 'var(--accent-green)' : 'var(--accent-red)'};">${pct}%</strong> <span style="font-size: 0.8rem; color: var(--text-muted);">(${att.score}/${att.total_questions || 10})</span></td>
          <td>${statusPill}</td>
          <td style="font-size: 0.85rem; color: var(--text-muted);">${timeStr}</td>
          <td style="font-size: 0.85rem; color: var(--text-muted);">${dateStr}</td>
          <td>
            <a href="result.html?attemptId=${att.id}" target="_blank" class="btn btn-secondary btn-sm">
              Inspect
            </a>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tableBody.innerHTML = `<tr><td colspan="7" style="color: var(--accent-red); text-align: center;">Error loading attempts: ${err.message}</td></tr>`;
  }
}

function setupQuestionModal() {
  const modal = document.getElementById('question-modal');
  const addBtn = document.getElementById('btn-open-add-modal');
  const closeBtn = document.getElementById('btn-close-modal');
  const form = document.getElementById('question-form');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      editingQuestionId = null;
      document.getElementById('modal-title').textContent = 'Add New Question';
      form.reset();
      modal.classList.add('show');
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('show');
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const category_id = parseInt(document.getElementById('modal-cat-select').value, 10);
      const question_text = document.getElementById('modal-q-text').value.trim();
      const opt0 = document.getElementById('modal-opt-0').value.trim();
      const opt1 = document.getElementById('modal-opt-1').value.trim();
      const opt2 = document.getElementById('modal-opt-2').value.trim();
      const opt3 = document.getElementById('modal-opt-3').value.trim();

      const options = [opt0, opt1, opt2, opt3];
      const checkedRadio = form.querySelector('input[name="correct_option"]:checked');
      if (!checkedRadio) {
        showToast('Please select which option is correct.', 'error');
        return;
      }

      const selectedOptIdx = parseInt(checkedRadio.value, 10);
      const correct_option = options[selectedOptIdx];

      const payload = {
        category_id,
        question_text,
        options,
        correct_option
      };

      try {
        if (editingQuestionId) {
          await apiFetch(`/admin/questions/${editingQuestionId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
          showToast('Question updated successfully!', 'success');
        } else {
          await apiFetch('/admin/questions', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          showToast('Question added successfully to question bank!', 'success');
        }

        modal.classList.remove('show');
        form.reset();
        await loadQuestions(document.getElementById('admin-cat-filter')?.value || 'all');
        await loadAdminStats();
      } catch (err) {
        showToast(err.message || 'Failed to save question.', 'error');
      }
    });
  }
}

window.openEditModal = async function(id) {
  try {
    const res = await apiFetch(`/admin/questions`);
    const question = (res.data || []).find(q => Number(q.id) === Number(id));
    if (!question) {
      showToast('Question details not found.', 'error');
      return;
    }

    editingQuestionId = id;
    document.getElementById('modal-title').textContent = 'Edit Question #' + id;
    document.getElementById('modal-cat-select').value = question.category_id;
    document.getElementById('modal-q-text').value = question.question_text;
    document.getElementById('modal-opt-0').value = question.options[0] || '';
    document.getElementById('modal-opt-1').value = question.options[1] || '';
    document.getElementById('modal-opt-2').value = question.options[2] || '';
    document.getElementById('modal-opt-3').value = question.options[3] || '';

    const correctText = String(question.correct_option || '').trim().toLowerCase();
    const radios = document.querySelectorAll('input[name="correct_option"]');
    radios.forEach((r, idx) => {
      const optStr = String(question.options[idx] || '').trim().toLowerCase();
      r.checked = (optStr === correctText);
    });

    document.getElementById('question-modal').classList.add('show');
  } catch (err) {
    showToast('Failed to prepare edit modal: ' + err.message, 'error');
  }
};

window.deleteQuestion = async function(id) {
  if (!confirm('Are you sure you want to permanently delete this question from the question bank?')) {
    return;
  }

  try {
    await apiFetch(`/admin/questions/${id}`, { method: 'DELETE' });
    showToast('Question removed successfully.', 'success');
    await loadQuestions(document.getElementById('admin-cat-filter')?.value || 'all');
    await loadAdminStats();
  } catch (err) {
    showToast(err.message || 'Failed to delete question.', 'error');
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
