import { fetchRates, convertToRub } from './api.js';
import { 
  loadTransactions, saveTransactions, 
  loadFilter, saveFilter,
  loadDraft, saveDraft, clearDraft 
} from './storage.js';
import { renderTransactions, updateSummary, toggleLoading, toggleEmpty, toggleNoResults, showError } from './ui.js';
import { createTransaction, initNextId } from './data.js';

// Состояние
let transactions = [];
let rates = null;
let filter = { category: 'all', sort: 'date-desc', search: '' };

// DOM
const form = document.getElementById('transaction-form');
const titleInput = document.getElementById('title');
const amountInput = document.getElementById('amount');
const currencySelect = document.getElementById('currency');
const categorySelect = document.getElementById('category');
const searchInput = document.getElementById('search');
const filterCategory = document.getElementById('filter-category');
const sortSelect = document.getElementById('sort');
const clearBtn = document.getElementById('clear-filters');
const listContainer = document.getElementById('transactions-list');

// Инициализация
async function init() {
  transactions = loadTransactions();
  initNextId(transactions);
  filter = loadFilter();
  
  // Восстановление черновика
  titleInput.value = loadDraft();
  
  // Восстановление фильтров
  searchInput.value = filter.search;
  filterCategory.value = filter.category;
  sortSelect.value = filter.sort;

  // Загрузка курсов
  toggleLoading(true);
  try {
    rates = await fetchRates();
    // Пересчёт сохранённых транзакций по актуальному курсу
    transactions.forEach(t => {
      t.amountRub = convertToRub(t.amount, t.currency, rates);
    });
  } catch (error) {
    showError('Не удалось загрузить курсы валют. Конвертация недоступна.');
    rates = { RUB: 1, USD: 0.011, EUR: 0.01, CNY: 0.08 }; // fallback
  } finally {
    toggleLoading(false);
  }

  refreshView();
}

// Обновление отображения
function refreshView() {
  let filtered = [...transactions];

  // Фильтр по категории
  if (filter.category !== 'all') {
    filtered = filtered.filter(t => t.category === filter.category);
  }

  // Поиск
  if (filter.search) {
    const query = filter.search.toLowerCase();
    filtered = filtered.filter(t => t.title.toLowerCase().includes(query));
  }

  // Сортировка
  filtered.sort((a, b) => {
    switch (filter.sort) {
      case 'date-desc': return new Date(b.date) - new Date(a.date);
      case 'date-asc': return new Date(a.date) - new Date(b.date);
      case 'amount-desc': return b.amountRub - a.amountRub;
      case 'amount-asc': return a.amountRub - b.amountRub;
    }
  });

  renderTransactions(filtered, listContainer);
  updateSummary(transactions); // сводка по ВСЕМ транзакциям

  toggleEmpty(transactions.length === 0);
  toggleNoResults(filtered.length === 0 && transactions.length > 0);
}

// Добавление транзакции
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const currency = currencySelect.value;
  const category = categorySelect.value;

  // Валидация
  if (!title) {
    showError('Введите название транзакции');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showError('Сумма должна быть больше 0');
    return;
  }

  const amountRub = rates ? convertToRub(amount, currency, rates) : amount;
  const transaction = createTransaction(title, amount, currency, category, amountRub);

  transactions.push(transaction);
  saveTransactions(transactions);
  clearDraft();
  titleInput.value = '';
  amountInput.value = '';
  
  refreshView();
});

// Удаление
document.addEventListener('delete-transaction', (e) => {
  const id = e.detail;
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions(transactions);
  refreshView();
});

// Поиск с debounce (мера по сокращению запросов/перерисовок)
let searchTimeout;
searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    filter.search = e.target.value.trim();
    saveFilter(filter);
    refreshView();
  }, 300);
});

// Фильтр категории
filterCategory.addEventListener('change', (e) => {
  filter.category = e.target.value;
  saveFilter(filter);
  refreshView();
});

// Сортировка
sortSelect.addEventListener('change', (e) => {
  filter.sort = e.target.value;
  saveFilter(filter);
  refreshView();
});

// Сброс фильтров
clearBtn.addEventListener('click', () => {
  filter = { category: 'all', sort: 'date-desc', search: '' };
  saveFilter(filter);
  searchInput.value = '';
  filterCategory.value = 'all';
  sortSelect.value = 'date-desc';
  refreshView();
});

// Черновик в sessionStorage
titleInput.addEventListener('input', (e) => {
  saveDraft(e.target.value);
});

// Запуск
init();