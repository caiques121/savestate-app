import { HowLongToBeatService } from 'howlongtobeat';

const hltbService = new HowLongToBeatService();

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

  try {
    const results = await hltbService.search(title);

    if (!Array.isArray(results) || results.length === 0) {
      return res.status(404).json({ error: 'Jogo não encontrado no HowLongToBeat.', title });
    }

    // Ordena pelo maior similarity (ou primeiro resultado válido com horas > 0)
    const best =
      results
        .filter((r) => r && r.gameplayMain > 0)
        .sort((a, b) => (b.similarity || 0) - (a.similarity || 0))[0] || results[0];

    const hours =
      best && best.gameplayMain > 0 ? Math.round(best.gameplayMain * 10) / 10 : null;

    if (hours === null) {
      return res.status(404).json({ error: 'Duração da campanha indisponível para este título.', title });
    }

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      title: best.name || title,
      hours,
      source: 'howlongtobeat'
    });
  } catch (err) {
    return res.status(502).json({
      error: 'HowLongToBeat indisponível ou bloqueou a consulta temporariamente.',
      details: err && err.message ? err.message : String(err)
    });
  }
}
