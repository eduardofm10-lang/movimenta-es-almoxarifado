// GET  /api/painel          -> informações da última versão (id, data, tamanho)
// GET  /api/painel?id=N     -> pacote compactado (gzip) da versão N
// POST /api/painel          -> grava uma versão nova { dados: base64 do gzip, referencia }
import { banco, prepararBanco, MANTER_VERSOES } from './_db.js';

const LIMITE_BYTES = 4 * 1024 * 1024;

function corpoJSON(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8'));
  return null;
}

export default async function handler(req, res) {
  try {
    await prepararBanco();
    const sql = banco();

    if (req.method === 'GET') {
      const id = req.query && req.query.id;
      if (id) {
        if (!/^\d+$/.test(String(id))) return res.status(400).json({ erro: 'Versão inválida.' });
        const linhas = await sql`SELECT encode(dados, 'base64') AS b64 FROM mb51_cji3_pacotes WHERE id = ${String(id)}::bigint`;
        if (!linhas.length) return res.status(404).json({ erro: 'Versão não encontrada.' });
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
        return res.status(200).send(Buffer.from(linhas[0].b64, 'base64'));
      }
      const linhas = await sql`SELECT id::text AS id, gerado_em, referencia, tamanho FROM mb51_cji3_pacotes ORDER BY id DESC LIMIT 1`;
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
      return res.status(200).json(linhas.length ? linhas[0] : { vazio: true });
    }

    if (req.method === 'POST') {
      const chave = process.env.CHAVE_ENVIO;
      if (chave && req.headers['x-chave'] !== chave) return res.status(401).json({ erro: 'Chave de envio inválida.' });
      let corpo;
      try { corpo = corpoJSON(req); } catch (e) { return res.status(400).json({ erro: 'Corpo inválido.' }); }
      const b64 = corpo && corpo.dados;
      if (!b64 || typeof b64 !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(b64)) return res.status(400).json({ erro: 'Pacote vazio ou inválido.' });
      const tamanho = Buffer.byteLength(b64, 'base64');
      if (tamanho > LIMITE_BYTES) return res.status(413).json({ erro: 'Pacote maior que 4 MB.' });
      const referencia = String(corpo.referencia || '').slice(0, 300);
      const [novo] = await sql`INSERT INTO mb51_cji3_pacotes (referencia, tamanho, dados)
        VALUES (${referencia}, ${tamanho}, decode(${b64}, 'base64'))
        RETURNING id::text AS id, gerado_em, referencia, tamanho`;
      await sql`DELETE FROM mb51_cji3_pacotes WHERE id NOT IN (SELECT id FROM mb51_cji3_pacotes ORDER BY id DESC LIMIT ${MANTER_VERSOES})`;
      return res.status(200).json(novo);
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ erro: 'Método não permitido.' });
  } catch (e) {
    return res.status(500).json({ erro: 'Não consegui acessar o banco Neon: ' + ((e && e.message) || e) });
  }
}
