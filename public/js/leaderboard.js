// ============================================================================
// QUIZMASTER - LEADERBOARD CONTROLLER (leaderboard.html)
// Podium Top 3, Filterable category rankings, Student Statistics
// ============================================================================

let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', async () => {
  setupFilterTabs();
  await loadLeaderboardData('all');
});

function setupFilterTabs() {
  const tabs = document.querySelectorAll('.leaderboard-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.getAttribute('data-category') || 'all';
      loadLeaderboardData(currentFilter);
    });
  });
}

async function loadLeaderboardData(category) {
  const podiumEl = document.getElementById('podium-section');
  const tableBody = document.getElementById('leaderboard-table-body');
  const emptyEl = document.getElementById('leaderboard-empty');
  const loadingEl = document.getElementById('leaderboard-loading');

  if (loadingEl) loadingEl.style.display = 'block';
  if (podiumEl) podiumEl.style.display = 'none';
  if (tableBody) tableBody.innerHTML = '';
  if (emptyEl) emptyEl.style.display = 'none';

  try {
    const response = await apiFetch(`/leaderboard?category=${category}`);
    if (!response.success || !response.data) {
      throw new Error('Failed to retrieve leaderboard data.');
    }

    const leaderboard = response.data;
    if (loadingEl) loadingEl.style.display = 'none';

    if (leaderboard.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }

    // Render Podium (Top 3)
    renderPodium(leaderboard.slice(0, 3));

    // Render Full Table (All participants)
    renderTable(leaderboard);
  } catch (err) {
    if (loadingEl) loadingEl.style.display = 'none';
    showToast(err.message || 'Error loading leaderboard.', 'error');
  }
}

function renderPodium(top3) {
  const podiumEl = document.getElementById('podium-section');
  if (!podiumEl || top3.length === 0) return;

  podiumEl.style.display = 'grid';

  const rank1 = top3[0];
  const rank2 = top3[1];
  const rank3 = top3[2];

  let html = '';

  // Rank 2 (Left)
  if (rank2) {
    html += `
      <div class="glass-card podium-card rank-2">
        <div class="podium-crown">🥈</div>
        <div class="podium-avatar">${rank2.full_name ? rank2.full_name.charAt(0).toUpperCase() : '2'}</div>
        <div class="podium-name">${escapeHtml(rank2.full_name)}</div>
        <div class="podium-score">${rank2.highest_score}%</div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">${rank2.quizzes_taken} Quizzes</div>
      </div>
    `;
  } else {
    html += `<div></div>`;
  }

  // Rank 1 (Center)
  if (rank1) {
    html += `
      <div class="glass-card podium-card rank-1">
        <div class="podium-crown">👑</div>
        <div class="podium-avatar">${rank1.full_name ? rank1.full_name.charAt(0).toUpperCase() : '1'}</div>
        <div class="podium-name">${escapeHtml(rank1.full_name)}</div>
        <div class="podium-score">${rank1.highest_score}%</div>
        <div style="font-size: 0.8rem; color: #fef08a;">${rank1.quizzes_taken} Quizzes • Champion</div>
      </div>
    `;
  }

  // Rank 3 (Right)
  if (rank3) {
    html += `
      <div class="glass-card podium-card rank-3">
        <div class="podium-crown">🥉</div>
        <div class="podium-avatar">${rank3.full_name ? rank3.full_name.charAt(0).toUpperCase() : '3'}</div>
        <div class="podium-name">${escapeHtml(rank3.full_name)}</div>
        <div class="podium-score">${rank3.highest_score}%</div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">${rank3.quizzes_taken} Quizzes</div>
      </div>
    `;
  }

  podiumEl.innerHTML = html;
}

function renderTable(list) {
  const tableBody = document.getElementById('leaderboard-table-body');
  if (!tableBody) return;

  const currentU = getCurrentUser();

  tableBody.innerHTML = list.map(item => {
    const isMe = currentU && currentU.id === item.user_id;
    let rankBadge = `#${item.rank}`;
    if (item.rank === 1) rankBadge = '🥇 #1';
    else if (item.rank === 2) rankBadge = '🥈 #2';
    else if (item.rank === 3) rankBadge = '🥉 #3';

    const lastActive = item.last_active ? new Date(item.last_active).toLocaleDateString() : 'Recent';

    const subtitle = item.email ? escapeHtml(item.email) : escapeHtml(item.role ? item.role.charAt(0).toUpperCase() + item.role.slice(1) : 'Student');
    const totalPoints = item.correct_answers !== undefined ? item.correct_answers : (item.total_score ?? 0);

    return `
      <tr style="${isMe ? 'background: rgba(139, 92, 246, 0.2); border: 1px solid var(--accent-purple);' : ''}">
        <td><strong style="color: ${item.rank <= 3 ? '#fef08a' : 'var(--text-main)'}">${rankBadge}</strong></td>
        <td>
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="user-avatar" style="width: 32px; height: 32px; font-size: 0.8rem;">
              ${item.full_name ? item.full_name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div>
              <div style="font-weight: 600;">${escapeHtml(item.full_name)} ${isMe ? '<span class="badge badge-easy" style="font-size: 0.65rem;">You</span>' : ''}</div>
              <div style="font-size: 0.75rem; color: var(--text-dim);">${subtitle}</div>
            </div>
          </div>
        </td>
        <td><strong>${item.quizzes_taken}</strong></td>
        <td><span style="color: var(--accent-green); font-weight: 700;">${item.highest_score}%</span></td>
        <td><span>${item.average_score}%</span></td>
        <td><strong>${totalPoints}</strong></td>
        <td style="color: var(--text-muted); font-size: 0.85rem;">${lastActive}</td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
