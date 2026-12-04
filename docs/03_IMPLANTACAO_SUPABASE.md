# Implantação (somente quando o usuário entregar as credenciais)

## Fase sem credenciais
1. Extraia o ZIP em `C:\MeusProjetos\Repartiu` ou no diretório escolhido. Abra no Antigravity. Node.js 22+, Git e Docker Desktop (para Supabase local).
2. `node scripts/import-prototype.mjs` — baixe a referência e valide o SHA-256. Não substitua versão divergente. Se houver proteção Vercel, obtenha o HTML autenticado e rode `node scripts/import-prototype.mjs caminho\arquivo.html`.
3. `npm install` (confira versões e lockfile), `npm run test:unit`; `npx supabase start`; `npx supabase db reset --local`; `npx supabase test db`; `npm run db:types`; `npm run typecheck`; `npm run build`. Em Windows, se o redirecionamento gerar UTF-16, grave os types como UTF-8. Migrations: não alterar timestamps de migrations já aplicadas. Corrija erros em nova migration se já aplicada; antes da primeira aplicação local pode ajustar com revisão. Use chaves locais do `supabase status` para testar. Não confundir chaves locais com produção.
4. Configure `.env.local` apenas localmente. O ZIP contém `.env` e `.env.example` vazios de segredos. Gere dois segredos independentes com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Não use o PAT para requisições do app.
5. Confirme `git check-ignore .env .env.local` e que `.env.example` é o único template versionado. Git inicial, commit, GitHub `fabianoschmits/repartiu` (se inexistente, privado por padrão, confirmar se nome estiver ocupado), push `main`. Nunca force push, nem mexa em outros repositórios. Não publicar o starter incompleto.

## Fase com Supabase remoto
Solicite de forma segura: `SUPABASE_PROJECT_REF` ou URL `https://<ref>.supabase.co`, `SUPABASE_ACCESS_TOKEN` (PAT com escopos mínimos adequados), senha do banco se necessária, chave publishable e secret (ou anon/service_role legadas). PAT e URL sozinhos nem sempre bastam para o `db push`: conforme a configuração, é necessária a senha do banco ou acesso por token habilitado no Postgres. O PAT é credencial administrativa, mantenha apenas no terminal/gerenciador de segredos, jamais no browser, GitHub ou variável NEXT_PUBLIC. O token e chaves devem ser fornecidos diretamente no ambiente local, não em mensagens ou logs. As chaves do app são diferentes do PAT.

PowerShell (após carregar os valores no ambiente com cuidado, não digite tokens em comandos salvos no histórico):

```powershell
# Valores preenchidos no ambiente, sem eco:
# $env:SUPABASE_ACCESS_TOKEN, $env:SUPABASE_PROJECT_REF, $env:SUPABASE_DB_PASSWORD
npx supabase projects list
npx supabase link --project-ref $env:SUPABASE_PROJECT_REF
npx supabase migration list
npx supabase db push --dry-run
# Somente após verificar o projeto e revisar o plano:
npx supabase db push
npx supabase migration list
npx supabase gen types typescript --linked | Set-Content -Encoding utf8 src/lib/supabase/database.types.ts
```

Se a CLI da versão instalada exigir `--remote` ou outras flags, use `npx supabase db push --help` e docs oficiais. Prefira projeto vazio; se já contiver dados, faça backup, compare tabelas e grants, e pare diante de colisão. Não usar `db reset --linked` nem `migration repair` sem revisão. Se token de Management API permitir SQL administrativo, ainda use migrations registradas e verifique o histórico; não aplique SQL avulso sem rastreabilidade.

## Configuração Auth/Storage/Vercel
- No Auth, habilitar Email/password e signup, desabilitar Confirm email; mínimo 6 e sem requisitos extras de complexidade (indicador apenas informativo). O `supabase/config.toml` documenta ambiente local; não pressupor que `db push` altera Auth hospedado. Aplicar configurações por Dashboard ou Management API suportada e conferir efetivamente; configurar Site URL `https://repartiu.com.br` quando domínio ativo, localhost e preview explícitos em redirects. Sem anonymous sign-ins. Configurar SMTP para recuperação de senha, proteção antiabuso e limites.
- Storage: conferir `repartiu-private` privado, limite e políticas restritivas. Não criar bucket público para comprovantes.
- Vercel: criar projeto novo do repo definitivo `repartiu`; não substituir projeto `repartiu-prototipo` até validar. Variáveis runtime: APP_URL, SUPABASE_URL, publishable/anon, secret/service_role, dois segredos de convidado, IP header confiável. PAT/DB password não são runtime e não entram na Vercel. Separar preview/prod; preview com banco de teste quando possível. Domínio `repartiu.com.br` somente após validação/autorizar DNS.
- Rodar smoke direcionado: cadastro/login imediato, perfil, criação, RSVP em outro navegador sem conta, mapa, upload, rateio, prova privada, confirmação parcial, extra pós-fechamento, encerramento, testes negativos. Validar iPhone e desktop. Conferir logs sem segredos. Se algo falhar, pare e reporte, não declare sucesso.
