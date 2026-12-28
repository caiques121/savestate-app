export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Use GET ou POST.' });
  }

  const rawTitle =
    req.method === 'POST'
      ? (req.body && req.body.title) || ''
      : (req.query && req.query.title) || '';

  const title = String(rawTitle)
    .replace(/[®™©]/g, '')
    .replace(/\b(PS4|PS5|PlayStation®?5|Definitive Edition|Special Edition|Remastered)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!title) {
    return res.status(400).json({ error: 'Informe o nome do jogo.' });
  }

  const payload = {
    searchType: 'games',
    searchTerms: title.split(/\s+/).filter(Boolean),
    searchPage: 1,
    size: 10,
    searchOptions: {
      games: {
        userId: 0,
        platform: '',
        sortCategory: 'popular',
        rangeCategory: 'main',
        rangeTime: { min: null, max: null },
        gameplay: { perspective: '', flow: '', genre: '', difficulty: '' },
        rangeYear: { min: '', max: '' },
        modifier: ''
      },
      users: { sortCategory: 'postcount' },
      lists: { sortCategory: 'follows' },
      filter: '',
      sort: 0,
      randomizer: 0
    }
  };

  try {
    const resp = await fetch('https://howlongtobeat.com/api/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/plain, */*',
        'Origin': 'https://howlongtobeat.com',
        'Referer': 'https://howlongtobeat.com/',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
      },
      body: JSON.stringify(payload)
    });

    if (!resp.ok) {
      return res.status(502).json({
        error: 'HowLongToBeat bloqueou a consulta.',
        details: `HTTP ${resp.status}`
      });
    }

    const json = await resp.json();
    const list = Array.isArray(json.data) ? json.data : [];

    if (list.length === 0) {
      return res.status(404).json({ error: 'Jogo não encontrado no HowLongToBeat.', title });
    }

    const best = list.find((item) => item && item.comp_main > 0) || list[0];
    const hours =
      best && best.comp_main > 0 ? Math.round((best.comp_main / 3600) * 10) / 10 : null;

    if (hours === null) {
      return res.status(404).json({ error: 'Duração da campanha indisponível.', title });
    }

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      title: best.game_name || title,
      hours,
      source: 'howlongtobeat'
    });
  } catch (err) {
    return res.status(502).json({
      error: 'Falha ao consultar o HowLongToBeat.',
      details: err && err.message ? err.message : String(err)
    });
  }
}
