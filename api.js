const API_URL = 'https://open.er-api.com/v6/latest/RUB';

let cachedRates = null;
let lastFetchTime = 0;
const CACHE_TTL = 10 * 60 * 1000; // 10 минут — мера по сокращению запросов

export async function fetchRates() {
  const now = Date.now();
  if (cachedRates && now - lastFetchTime < CACHE_TTL) {
    return cachedRates;
  }

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (data.result !== 'success') {
      throw new Error('API вернул ошибку');
    }
    cachedRates = data.rates; // 1 RUB = X валюты
    lastFetchTime = now;
    return cachedRates;
  } catch (error) {
    console.error('Ошибка загрузки курсов:', error);
    throw error;
  }
}

// Конвертация: сумма в исходной валюте → рубли
export function convertToRub(amount, currency, rates) {
  if (currency === 'RUB') return amount;
  // rates[RUB] = 1, rates[USD] = 0.011 → 1 RUB = 0.011 USD → 1 USD = 1/0.011 RUB
  const rateToRub = 1 / rates[currency];
  return amount * rateToRub;
}