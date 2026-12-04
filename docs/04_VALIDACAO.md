# Validação desta revisão

- 8 migrations: 001–005 preservadas, 006–008 adicionadas. 29 tabelas declaradas (25 públicas, 4 privadas), 98 nomes distintos de funções SQL. Contagens obtidas do código, não de banco executado.
- 8/8 testes Node de domínio passaram: telefone, centavos, maior resto, isenção, meia cota, categorias de consumo, fixo, estorno, grupos, excesso e WhatsApp.
- SQL: verificação estática de delimitadores/ordem e revisão dos contratos. **Não foi aplicado em PostgreSQL/Supabase local**, pois o ambiente não dispõe de PostgreSQL/Docker. Os dois arquivos pgTAP foram preparados, não executados. Aplicar e corrigir localmente antes de produção.
- Importador: referência Vercel HTTP 200, SHA-256 conferido via conector, 237083 bytes. O HTML completo não foi incluído diretamente devido a DNS/rede no container; importação exata no desktop.
- Starter Next.js: dependências não instaladas; typecheck e build reais ainda necessários. Interface definitiva precisa ser migrada. Nenhuma credencial real incluída, nenhum banco remoto ou repositório novo alterado nesta entrega.
