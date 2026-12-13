/**
 * AETHER REST API Service
 * Integrates external public REST APIs using ES6 async/await, fetch,
 * AbortController cancellation, and clean error handling.
 */

const DEFAULT_QUOTES_URL = 'https://dummyjson.com/quotes/random';
const DEFAULT_BOOKS_URL = 'https://openlibrary.org/search.json';

const getEnvVar = (key, fallback) => {
  try {
    return (import.meta.env && import.meta.env[key]) || fallback;
  } catch {
    return fallback;
  }
};

/**
 * Fetch an inspirational sage quote for the Hub Guild Chronicle.
 */
export const fetchDailyWisdom = async (signal) => {
  const url = getEnvVar('VITE_API_QUOTES_URL', DEFAULT_QUOTES_URL);

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Oracle server responded with status ${response.status}`);
  }

  const data = await response.json();
  if (!data || !data.quote) {
    throw new Error('Unexpected response format from the Guild Oracle.');
  }

  return {
    id: data.id || Date.now(),
    quote: data.quote,
    author: data.author || 'Ancient Sage'
  };
};

/**
 * Search study references & books from Open Library REST API with pagination.
 */
export const searchArcaneLibrary = async ({ query, page = 1, limit = 6, signal }) => {
  const cleanQuery = (query || '').trim();
  if (!cleanQuery) {
    return { docs: [], total: 0, page: 1, totalPages: 1 };
  }

  const baseUrl = getEnvVar('VITE_API_BOOKS_URL', DEFAULT_BOOKS_URL);
  const params = new URLSearchParams({
    q: cleanQuery,
    page: String(page),
    limit: String(limit)
  });

  const response = await fetch(`${baseUrl}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Arcane Library API error (${response.status}). Please retry.`);
  }

  const data = await response.json();
  const total = Number(data.numFound || 0);
  const totalPages = Math.max(1, Math.min(20, Math.ceil(total / limit)));

  const docs = (data.docs || []).map((book, idx) => ({
    key: book.key || `${cleanQuery}-${page}-${idx}`,
    title: book.title || 'Untitled Scroll',
    author: Array.isArray(book.author_name) && book.author_name.length > 0
      ? book.author_name.slice(0, 2).join(', ')
      : 'Unknown Scholar',
    firstPublishYear: book.first_publish_year || 'N/A',
    subjects: Array.isArray(book.subject) ? book.subject.slice(0, 4) : [],
    editionCount: book.edition_count || 1,
    coverUrl: book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : null
  }));

  return { docs, total, page, totalPages };
};
