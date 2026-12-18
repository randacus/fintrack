export const CATEGORIES = ['Еда', 'Транспорт', 'Развлечения', 'Учёба', 'Другое'];
export const CURRENCIES = ['RUB', 'USD', 'EUR', 'CNY'];

let nextId = 1;

export function createTransaction(title, amount, currency, category, amountRub) {
  return {
    id: nextId++,
    title,
    amount,
    currency,
    category,
    amountRub,
    date: new Date().toISOString()
  };
}

export function initNextId(transactions) {
  if (transactions.length > 0) {
    nextId = Math.max(...transactions.map(t => t.id)) + 1;
  }
}