export function renderTransactions(list, container) {
  container.innerHTML = ''; // очищаем
  
  if (list.length === 0) return;

  list.forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.dataset.id = t.id;

    const titleSpan = document.createElement('span');
    titleSpan.className = 'title';
    titleSpan.textContent = t.title; // БЕЗОПАСНОСТЬ: textContent, не innerHTML

    const infoSpan = document.createElement('span');
    infoSpan.className = 'info';
    infoSpan.textContent = `${t.amount.toFixed(2)} ${t.currency} ≈ ${t.amountRub.toFixed(2)} ₽ • ${t.category}`;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('delete-transaction', { detail: t.id }));
    });

    li.appendChild(titleSpan);
    li.appendChild(infoSpan);
    li.appendChild(deleteBtn);
    container.appendChild(li);
  });
}

export function updateSummary(transactions) {
  const count = transactions.length;
  const total = transactions.reduce((sum, t) => sum + t.amountRub, 0);

  document.getElementById('total-count').textContent = count;
  document.getElementById('total-sum').textContent = total.toFixed(2);

  // Сводка по категориям
  const byCategory = {};
  transactions.forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amountRub;
  });

  const breakdown = document.getElementById('category-breakdown');
  breakdown.innerHTML = '';
  Object.entries(byCategory).forEach(([cat, sum]) => {
    const div = document.createElement('div');
    div.className = 'category-row';
    const name = document.createElement('span');
    name.textContent = cat;
    const value = document.createElement('span');
    value.textContent = `${sum.toFixed(2)} ₽`;
    div.appendChild(name);
    div.appendChild(value);
    breakdown.appendChild(div);
  });
}

export function toggleLoading(show) {
  document.getElementById('loading').hidden = !show;
}

export function toggleEmpty(show) {
  document.getElementById('empty').hidden = !show;
}

export function toggleNoResults(show) {
  document.getElementById('no-results').hidden = !show;
}

export function showError(message) {
  const el = document.getElementById('form-error');
  el.textContent = message;
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 3000);
}