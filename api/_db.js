// Acesso ao Neon. Guarda só o resultado da análise, compactado (gzip), nas últimas versões.
import { neon } from '@neondatabase/serverless';
import { CONEXAO_NEON } from './_conexao.js';

export const TABELA = 'mb51_cji3_pacotes';
export const MANTER_VERSOES = 3;
let sql = null;
let pronto = null;

export function banco() {
  if (!sql) {
    const url = process.env.DATABASE_URL || CONEXAO_NEON;
    if (!url) throw new Error('Falta a string de conexão da Neon (api/_conexao.js ou variável DATABASE_URL).');
    sql = neon(url);
  }
  return sql;
}

// Só para teste local: permite usar outro banco com a mesma interface.
export function usarBanco(fn) { sql = fn; pronto = null; }

export function prepararBanco() {
  if (!pronto) {
    pronto = banco()`CREATE TABLE IF NOT EXISTS mb51_cji3_pacotes (
        id bigserial PRIMARY KEY,
        gerado_em timestamptz NOT NULL DEFAULT now(),
        referencia text,
        tamanho integer NOT NULL,
        dados bytea NOT NULL)`
      .catch(e => { pronto = null; throw e; });
  }
  return pronto;
}
