const axios = require('axios');

const meta = {
  name: 'Quiz',
  path: '/quiz',
  method: 'get',
  category: 'random'
};

// Décoder les entités HTML renvoyées par opentdb (&quot;, &#039;, &amp;, ...)
function decodeHtmlEntities(text) {
  if (!text) return text;
  const named = {
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
    '&apos;': "'", '&#039;': "'", '&nbsp;': ' ', '&ndash;': '–',
    '&mdash;': '—', '&hellip;': '…', '&rsquo;': '’', '&lsquo;': '‘',
  };
  let decoded = text.replace(/&(amp|lt|gt|quot|apos|nbsp|ndash|mdash|hellip|rsquo|lsquo|#039);/gi, (m) => named[m.toLowerCase()] || m);
  decoded = decoded.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)));
  decoded = decoded.replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
  return decoded;
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Récupérer une question : opentdb (avec retry/backoff contre le rate-limit 429),
// puis API de secours the-trivia-api.com si opentdb est indisponible.
async function fetchQuestion() {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await axios.get('https://opentdb.com/api.php?amount=1&type=multiple', {
        timeout: 15000,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; QuizAPI/1.0)' }
      });
      if (response.data && response.data.response_code === 0 && response.data.results && response.data.results[0]) {
        const q = response.data.results[0];
        return {
          question: decodeHtmlEntities(q.question),
          correct_answer: decodeHtmlEntities(q.correct_answer),
          options: [...(q.incorrect_answers || []).map(decodeHtmlEntities), decodeHtmlEntities(q.correct_answer)].sort(() => Math.random() - 0.5)
        };
      }
      console.error('opentdb rate-limité (response_code:', response.data.response_code + ')');
    } catch (error) {
      console.error('Erreur opentdb (tentative', attempt + 1, '):', error.message, error.response ? 'HTTP ' + error.response.status : '');
    }
    if (attempt < 2) await sleep(3000 + attempt * 2000); // 3s puis 5s
  }

  // API de secours (gratuite, sans clé)
  try {
    const r = await axios.get('https://the-trivia-api.com/v2/questions?limit=1', {
      timeout: 15000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; QuizAPI/1.0)' }
    });
    const q = r.data && r.data[0];
    if (q && q.question && q.question.text) {
      return {
        question: q.question.text,
        correct_answer: q.correctAnswer,
        options: [...(q.incorrectAnswers || []), q.correctAnswer].sort(() => Math.random() - 0.5)
      };
    }
  } catch (error) {
    console.error('Erreur API de secours quiz:', error.message);
  }

  return null;
}

async function onStart({ req, res }) {
  try {
    const quiz = await fetchQuestion();
    if (!quiz) {
      return res.status(500).json({ error: 'Failed to fetch quiz' });
    }
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
}

module.exports = { meta, onStart };
