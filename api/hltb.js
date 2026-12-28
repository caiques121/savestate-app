export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Use GET ou POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Configure a variável GEMINI_API_KEY na Vercel.'
    });
  }

  const cleanTitle = (t) =>
    String(t || '')
      .replace(/[®™©]/g, '')
      .replace(/\b(PS4|PS5|PlayStation®?5)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  // MODO LOTE: POST { titles: ["Jogo 1", "Jogo 2", ...] }
  if (req.method === 'POST' && Array.isArray(req.body?.titles)) {
    const rawList = req.body.titles
      .map((t) => String(t || '').trim())
      .filter(Boolean);

    if (rawList.length === 0) {
      return res.status(400).json({ error: 'Informe ao menos um jogo.' });
    }

    const prompt = `Informe a duração média apenas da campanha principal (Main Story, em horas) para cada um dos jogos abaixo. Considere médias conhecidas como HowLongToBeat. Se não souber ou não for um jogo com campanha, use null.
Responda SOMENTE com um objeto JSON onde cada CHAVE é exatamente o mesmo nome da lista que enviei e cada VALOR é o número de horas (ou null).

Lista de jogos:
${rawList.map((t) => `- ${t}`).join('\n')}`;

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!resp.ok) {
        const errText = await resp.text();
        return res.status(502).json({
          error: 'Erro ao consultar a Gemini API.',
          details: `HTTP ${resp.status}: ${errText}`
        });
      }

      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text) {
        return res.status(404).json({ error: 'Resposta vazia da Gemini API.' });
      }

      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        return res.status(502).json({
          error: 'Resposta inválida da Gemini API.',
          details: text
        });
      }

      const results = {};
      for (const [k, v] of Object.entries(parsed || {})) {
        const num = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'));
        if (!isNaN(num) && num > 0) {
          results[k] = Math.round(num * 10) / 10;
        }
      }

      return res.status(200).json({
        results,
        source: 'gemini-batch'
      });
    } catch (err) {
      return res.status(502).json({
        error: 'Falha ao consultar a Gemini API.',
        details: err && err.message ? err.message : String(err)
      });
    }
  }

  // MODO INDIVIDUAL: GET ?title=... ou POST { title: "..." }
  const rawTitle =
    req.method === 'POST'
      ? (req.body && req.body.title) || ''
      : (req.query && req.query.title) || '';

  const title = cleanTitle(rawTitle);
  if (!title) {
    return res.status(400).json({ error: 'Informe o nome do jogo.' });
  }

  const prompt = `Informe a duração média apenas da campanha principal (Main Story, em horas) do jogo "${title}". Considere médias conhecidas como HowLongToBeat. Se não souber ou não for um jogo com campanha, retorne null. Responda SOMENTE em JSON no formato: {"title": "nome oficial do jogo", "hours": numero_ou_null}`;

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return res.status(502).json({
        error: 'Erro ao consultar a Gemini API.',
        details: `HTTP ${resp.status}: ${errText}`
      });
    }

    const data = await resp.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) {
      return res.status(404).json({ error: 'Resposta vazia da Gemini API.', title });
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return res.status(502).json({
        error: 'Resposta inválida da Gemini API.',
        details: text
      });
    }

    const rawHours = parsed && parsed.hours;
    const hours =
      typeof rawHours === 'number' && !isNaN(rawHours) && rawHours > 0
        ? Math.round(rawHours * 10) / 10
        : null;

    if (hours === null) {
      return res.status(404).json({
        error: 'Duração da campanha indisponível para este título.',
        title
      });
    }

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      title: parsed.title || title,
      hours,
      source: 'gemini'
    });
  } catch (err) {
    return res.status(502).json({
      error: 'Falha ao consultar a Gemini API.',
      details: err && err.message ? err.message : String(err)
    });
  }
}
