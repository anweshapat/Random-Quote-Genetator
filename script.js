const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const newQuoteBtn = document.getElementById('new-quote');
const copyQuoteBtn = document.getElementById('copy-quote');
const tweetQuoteBtn = document.getElementById('tweet-quote');
const favoriteQuoteBtn = document.getElementById('favorite-quote');
const statusMessage = document.getElementById('status-message');
const spinnerOverlay = document.getElementById('spinner-overlay');
const categorySelect = document.getElementById('category');
const favoriteList = document.getElementById('favorite-list');
const clearFavoritesBtn = document.getElementById('clear-favorites');
const quoteContent = document.getElementById('quote-content');

const localQuotes = [
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs', tags: ['inspirational', 'life'] },
  { text: 'Life is what happens when you’re busy making other plans.', author: 'John Lennon', tags: ['life'] },
  { text: 'Humor is mankind’s greatest blessing.', author: 'Mark Twain', tags: ['humor', 'wisdom'] },
  { text: 'The purpose of our lives is to be happy.', author: 'Dalai Lama', tags: ['inspirational', 'life'] },
  { text: 'A smile is a curve that sets everything straight.', author: 'Phyllis Diller', tags: ['humor'] },
  { text: 'Knowing yourself is the beginning of all wisdom.', author: 'Aristotle', tags: ['wisdom', 'inspirational'] },
  { text: 'Love all, trust a few, do wrong to none.', author: 'William Shakespeare', tags: ['love', 'wisdom'] },
];

let currentQuote = null;
let favorites = loadFavorites();

function loadFavorites() {
  const stored = localStorage.getItem('quoteFavorites');
  return stored ? JSON.parse(stored) : [];
}

function saveFavorites() {
  localStorage.setItem('quoteFavorites', JSON.stringify(favorites));
}

function setLoading(isLoading) {
  spinnerOverlay.classList.toggle('hidden', !isLoading);
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? '#dc2626' : '#4b5563';
}

function applyFadeAnimation() {
  quoteText.classList.add('fade');
  quoteAuthor.classList.add('fade');
  setTimeout(() => {
    quoteText.classList.remove('fade');
    quoteAuthor.classList.remove('fade');
  }, 350);
}

function getRandomColor() {
  const colors = ['#e2e8f0', '#fde68a', '#a5b4fc', '#fbcfe8', '#bae6fd', '#d9f99d'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function updateQuote(quote) {
  currentQuote = quote;
  applyFadeAnimation();
  quoteText.textContent = `“${quote.text}”`;
  quoteAuthor.textContent = quote.author ? `— ${quote.author}` : '— Unknown';
  document.documentElement.style.setProperty('--card-bg', `${getRandomColor()}cc`);
  setStatus('Quote loaded successfully.');
}

function getLocalQuote(category) {
  const candidates = category
    ? localQuotes.filter((quote) => quote.tags.includes(category))
    : localQuotes;
  if (!candidates.length) {
    return localQuotes[Math.floor(Math.random() * localQuotes.length)];
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

async function fetchQuote(category) {
  const endpoint = category
    ? `https://api.quotable.io/random?tags=${encodeURIComponent(category)}`
    : 'https://api.quotable.io/random';

  try {
    const response = await fetch(endpoint, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }
    const data = await response.json();
    return { text: data.content, author: data.author || 'Unknown' };
  } catch (error) {
    console.warn('API fetch failed, falling back to local quotes.', error);
    return getLocalQuote(category);
  }
}

async function loadQuote() {
  const category = categorySelect.value;
  setLoading(true);
  setStatus('Loading quote...');
  try {
    const quote = await fetchQuote(category);
    updateQuote(quote);
  } catch (error) {
    setStatus('Could not load a quote. Please try again.', true);
  } finally {
    setLoading(false);
  }
}

async function handleNewQuote() {
  await loadQuote();
}

async function handleCopyQuote() {
  if (!currentQuote) return;
  try {
    await navigator.clipboard.writeText(`${currentQuote.text} — ${currentQuote.author}`);
    setStatus('Quote copied to clipboard!');
  } catch (error) {
    setStatus('Copy failed. Try manually selecting the text.', true);
  }
}

function handleTweetQuote() {
  if (!currentQuote) return;
  const tweetText = encodeURIComponent(`${currentQuote.text} — ${currentQuote.author}`);
  const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;
  window.open(tweetUrl, '_blank');
}

function isFavorite(quote) {
  return favorites.some((item) => item.text === quote.text && item.author === quote.author);
}

function updateFavoriteButton() {
  favoriteQuoteBtn.textContent = currentQuote && isFavorite(currentQuote) ? 'Unfavorite' : 'Favorite';
}

function renderFavorites() {
  favoriteList.innerHTML = '';
  if (favorites.length === 0) {
    favoriteList.innerHTML = '<li class="empty-state">No favorites yet. Save quotes to revisit them.</li>';
    return;
  }

  favorites.forEach((quote) => {
    const item = document.createElement('li');
    item.className = 'favorite-item';
    item.innerHTML = `
      <p>“${quote.text}”</p>
      <small>— ${quote.author || 'Unknown'}</small>
    `;
    favoriteList.appendChild(item);
  });
}

function toggleFavorite() {
  if (!currentQuote) return;
  const alreadySaved = isFavorite(currentQuote);
  if (alreadySaved) {
    favorites = favorites.filter((item) => item.text !== currentQuote.text || item.author !== currentQuote.author);
    setStatus('Removed from favorites.');
  } else {
    favorites.push({ text: currentQuote.text, author: currentQuote.author });
    setStatus('Saved to favorites.');
  }
  saveFavorites();
  renderFavorites();
  updateFavoriteButton();
}

function clearFavorites() {
  favorites = [];
  saveFavorites();
  renderFavorites();
  setStatus('Favorites cleared.');
  updateFavoriteButton();
}

newQuoteBtn.addEventListener('click', handleNewQuote);
copyQuoteBtn.addEventListener('click', handleCopyQuote);
tweetQuoteBtn.addEventListener('click', handleTweetQuote);
favoriteQuoteBtn.addEventListener('click', toggleFavorite);
categorySelect.addEventListener('change', loadQuote);
clearFavoritesBtn.addEventListener('click', clearFavorites);

window.addEventListener('DOMContentLoaded', async () => {
  renderFavorites();
  await loadQuote();
  updateFavoriteButton();
});
