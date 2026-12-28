export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST.' });
  }

  const { npsso } = req.body || {};
  const cleanNpsso = String(npsso || '').trim();
  if (!cleanNpsso || cleanNpsso.length < 32) {
    return res.status(400).json({ error: 'Token NPSSO invalido.' });
  }

  try {
    // 1. Troca o NPSSO pelo codigo de autorizacao OAuth da Sony
    const authUrl = new URL('https://ca.account.sony.com/api/authz/v3/oauth/authorize');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('client_id', '09515159-7237-4370-9b40-3806e67c0891');
    authUrl.searchParams.set('redirect_uri', 'com.scee.psxandroid.scecompcall://redirect');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'psn:mobile.v2.core psn:clientapp');

    const authResp = await fetch(authUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      headers: { Cookie: `npsso=${cleanNpsso}` }
    });

    const location = authResp.headers.get('location') || '';
    const codeMatch = location.match(/[?&]code=([^&]+)/);
    if (!codeMatch) {
      return res.status(401).json({
        error: 'NPSSO expirado ou invalido. Gere um novo em store.playstation.com + ssocookie.'
      });
    }
    const authCode = codeMatch[1];

    // 2. Troca o codigo pelo access_token
    const tokenResp = await fetch('https://ca.account.sony.com/api/authz/v3/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization:
          'Basic MDk1MTUxNTktNzIzNy00MzcwLTliNDAtMzgwNmU2N2MwODkxOnVjUGprYTV0bnRCMktxc1A='
      },
      body: new URLSearchParams({
        code: authCode,
        redirect_uri: 'com.scee.psxandroid.scecompcall://redirect',
        grant_type: 'authorization_code',
        token_format: 'jwt'
      })
    });

    if (!tokenResp.ok) {
      return res.status(401).json({ error: 'Falha ao obter access_token da Sony.' });
    }
    const tokenData = await tokenResp.json();
    const accessToken = tokenData.access_token;

    // 3. Busca jogos jogados (tempo de jogo e ultima data)
    const playedResp = await fetch(
      'https://m.np.playstation.com/api/gamelist/v2/users/me/titles?limit=200&offset=0',
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!playedResp.ok) {
      return res.status(502).json({ error: 'Erro ao consultar lista de jogos na PSN.' });
    }
    const playedData = await playedResp.json();
    const titles = Array.isArray(playedData.titles) ? playedData.titles : [];

    // 4. Converte duracao ISO 8601 (suporta dias, horas, minutos e segundos)
    function parseIsoDurationHours(iso) {
      if (!iso || typeof iso !== 'string') return null;
      const m = iso.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?/i);
      if (!m) return null;
      const d = parseInt(m[1] || '0', 10);
      const h = parseInt(m[2] || '0', 10);
      const min = parseInt(m[3] || '0', 10);
      const s = parseInt(m[4] || '0', 10);
      return Math.round((d * 24 + h + min / 60 + s / 3600) * 10) / 10;
    }

    function normalizeKey(str) {
      return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '');
    }

    // 5. Agrupa duplicatas pelo nome para evitar que um registro com 0h sobrescreva o real
    const merged = new Map();
    for (const t of titles) {
      const title = t.name || t.titleName || 'Sem titulo';
      const key = normalizeKey(title);
      const hours = parseIsoDurationHours(t.playDuration);
      const lastPlayed = t.lastPlayedDateTime || null;
      const cover = t.imageUrl || null;
      const platform = t.category || null;

      if (!merged.has(key)) {
        merged.set(key, {
          title,
          cover,
          hours,
          lastPlayed,
          platform,
          rawPlayDuration: t.playDuration || null
        });
      } else {
        const existing = merged.get(key);
        // Mantem sempre o maior valor de horas encontrado
        if (hours != null && (existing.hours == null || hours > existing.hours)) {
          existing.hours = hours;
          existing.rawPlayDuration = t.playDuration || existing.rawPlayDuration;
        }
        // Mantem a data mais recente
        if (lastPlayed && (!existing.lastPlayed || new Date(lastPlayed) > new Date(existing.lastPlayed))) {
          existing.lastPlayed = lastPlayed;
        }
        if (!existing.cover && cover) existing.cover = cover;
      }
    }

    const games = Array.from(merged.values());
    return res.status(200).json({ count: games.length, games });
  } catch (err) {
    return res.status(500).json({ error: 'Erro interno ao conectar com a PSN.' });
  }
}
