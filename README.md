# Repartiu — pacote de desenvolvimento para Antigravity

Base técnica preparada em 04/12/2026 para migrar o protótipo publicado para Next.js + Supabase. Domínio planejado: `repartiu.com.br`.

## Comece aqui
1. Extraia a pasta `Repartiu` no desktop (ex.: `C:\MeusProjetos\Repartiu`).
2. Leia `docs/05_REGRAS_E_CONTRATOS_V2.md` e abra a pasta no Antigravity; envie o conteúdo de `PROMPT_ANTIGRAVITY.md` ou peça que ele o leia e execute integralmente.
3. Importe a referência original: `node scripts/import-prototype.mjs`. O ambiente que gerou este ZIP não conseguiu transferir o HTML de 237.083 bytes para o filesystem, embora o conector Vercel tenha confirmado a versão e o SHA-256. O script baixa a versão exata no seu PC e verifica a integridade; não é um novo design. Veja `prototype/README.md` se a Vercel exigir autenticação.
4. O Antigravity deve migrar a interface real para o starter Next.js, testar Supabase local e só então criar/push GitHub. Não publique a página temporária `src/app/page.tsx`.
5. No final, coloque as credenciais no ambiente local, sem compartilhar em mensagens, conforme `docs/03_IMPLANTACAO_SUPABASE.md`. `.env` e `.env.example` são templates vazios de segredos. `.env` não deve ser commitado.

## Conteúdo
- `PROMPT_ANTIGRAVITY.md`: instruções completas e critérios de aceite.
- `prototype/`: instrução para importar referência original verificada (HTML não embutido).
- `scripts/import-prototype.mjs`: importador com SHA-256 fixo e fallback por arquivo local.
- `src/`: starter organizado, layout/tokens base, helpers de domínio, clientes Supabase, rotas server-side de convidados, recebedor e upload privado. Interface definitiva a construir com Antigravity; não é um app final.
- `supabase/migrations/`: oito migrations em ordem, 25 tabelas públicas + 4 privadas, políticas RLS, funções e bucket privado.
- `supabase/tests/`: dois arquivos de teste pgTAP de permissões, convidado, rateio e versão de ajuste. A executar localmente.
- `tests/domain.test.ts`: oito testes de domínio executados e aprovados.
- `docs/`: arquitetura, matriz de permissões, segurança e implantação.

## Status de validação
- Node.js: testes de telefone/centavos, arredondamento e meia cota/isento/estorno aprovados.
- HTML original: conferido pela Vercel (HTTP 200), SHA-256 `e40f1de519fb2c9a7ed9a1ada8792ffe1563a9bc81f7c6cff23b582e4f4b77a7`; não está incluído diretamente, será importado no computador.
- SQL: escrito e revisado estaticamente; nenhum PostgreSQL/Supabase local disponível neste ambiente. É necessário rodar migrations e pgTAP antes de aplicar remotamente.
- Next.js: estrutura e código starter preparados, sem `npm install`, build ou typecheck completo neste ambiente. Antigravity deve instalar dependências, concluir UI e validar.
- Nenhum GitHub novo criado, nenhum deploy definitivo, nenhuma migration remota aplicada, nenhuma credencial usada. OCR real, suporte seguro a PDF/HEIC, recuperação automatizada e interface definitiva ainda precisam de implementação/validação. Regras e contratos novos estão em `docs/05_REGRAS_E_CONTRATOS_V2.md`.
