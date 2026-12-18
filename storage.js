const STORAGE_KEY = 'fintrack_transactions';
const FILTER_KEY = 'fintrack_filter';
const DRAFT_KEY = 'fintrack_draft_title';

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn('Повреждённые данные: не массив');
      return [];
    }
    // Валидация структуры
    return parsed.filter(t => 
      t && typeof t.id === 'number' && 
      typeof t.title === 'string' && 
      typeof t.amount === 'number' &&
      typeof t.currency === 'string' &&
      typeof t.category === 'string'
    );
  } catch (error) {
    console.error('Ошибка чтения localStorage:', error);
    alert('Данные повреждены. Начинаем с чистого списка.');
    return [];
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Ошибка записи:', error);
    alert('Не удалось сохранить данные. Они останутся только в памяти.');
  }
}

export function loadFilter() {
  try {
    return JSON.parse(localStorage.getItem(FILTER_KEY)) || { category: 'all', sort: 'date-desc', search: '' };
  } catch {
    return { category: 'all', sort: 'date-desc', search: '' };
  }
}

export function saveFilter(filter) {
  try {
    localStorage.setItem(FILTER_KEY, JSON.stringify(filter));
  } catch (error) {
    console.error('Ошибка сохранения фильтра:', error);
  }
}

export function loadDraft() {
  return sessionStorage.getItem(DRAFT_KEY) || '';
}

export function saveDraft(title) {
  sessionStorage.setItem(DRAFT_KEY, title);
}

export function clearDraft() {
  sessionStorage.removeItem(DRAFT_KEY);
}