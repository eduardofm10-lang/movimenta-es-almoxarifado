// Conexão com o banco Neon do painel MB51 x CJI3.
// Este arquivo roda só no servidor da Vercel: quem abre o site não vê o conteúdo dele.
// Se a variável DATABASE_URL existir na Vercel, ela tem prioridade sobre o valor abaixo.
// Se trocar a senha do banco na Neon, troque aqui também (ou crie a DATABASE_URL na Vercel).
export const CONEXAO_NEON =
  'postgresql://neondb_owner:npg_OMHShpj8WE9a@ep-curly-pine-b6shaohu-pooler.c-2.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
