# Painel de conformidade MB51 × CJI3 (CENEGED)

Site de um arquivo só (`public/index.html`) com o painel das movimentações Depósito ⇄ Projeto.
Os dados ficam no Neon, compactados, e todo mundo que abre o link vê a mesma versão.

## Como funciona
- **Atualizar dados** (página do próprio site): escolha a pasta `arquivos_SAP_GPM`. O site lê
  `MB51 - Comercial`, `CJI3 - Projetos Comercial 2` e o `Cadastros_MB51_CJI3.xlsx` (procurado nas pastas de dentro),
  faz todos os cálculos no computador de quem está atualizando e grava no Neon só o resultado compactado (gzip, ~450 KB).
- **Ver**: quem abre o link baixa a última versão do Neon e vê o painel. Não precisa das pastas.
- O banco guarda só as 3 últimas atualizações. Ver e atualizar não pedem senha.
- A leitura das pastas funciona melhor no Chrome ou no Edge (o navegador lembra a pasta: botão "Ler a mesma pasta de novo").

## Arquivos
- `public/index.html` — o site inteiro (painel, leitura das pastas, regras e logo).
- `api/painel.js` — lê e grava as versões no Neon (`GET /api/painel`, `GET /api/painel?id=N`, `POST /api/painel`).
- `api/_db.js` — conexão e criação da tabela `mb51_cji3_pacotes` (criada sozinha no primeiro acesso).
- `api/_conexao.js` — string de conexão do Neon. Roda só no servidor da Vercel; deixe o repositório **privado**.

## Publicar
1. Crie um repositório **privado** no GitHub e suba esta pasta inteira.
2. Na Vercel: **Add New › Project**, importe o repositório e clique em **Deploy** (sem configurar nada).
3. Abra o link, vá em **Atualizar dados** e faça a primeira leitura das pastas.

Opcional na Vercel (Settings › Environment Variables): `DATABASE_URL` substitui a conexão do `_conexao.js`;
`CHAVE_ENVIO` passa a exigir uma chave para gravar.
