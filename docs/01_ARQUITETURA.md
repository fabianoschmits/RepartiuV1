> Atualização: `05_REGRAS_E_CONTRATOS_V2.md` prevalece nos contratos alterados.

# Arquitetura e decisões do Repartiu

## Objetivo
Aplicação web mobile-first para encontros entre amigos: organizadores autenticados, convidados sem conta, convite único público, confirmação individual segura, compras e rateio real, Pix direto ao recebedor, comprovação e conferência manual. Domínio planejado: `repartiu.com.br`. Next.js App Router, TypeScript, Motion, Lucide, Supabase Auth/Postgres/Storage e Vercel. O protótipo original é a fonte de verdade visual, não a implementação de segurança.

## Rotas definitivas
| Rota | Acesso | Função |
|---|---|---|
| `/` | público | Landing premium, apresentação, funcionalidades, tipos, tutorial em iPhone com 15 etapas |
| `/cadastro`, `/entrar`, `/recuperar-senha` | público | Conta do organizador, acesso, recuperação |
| `/app` | sessão Auth | Início, resumo, eventos e pendências |
| `/app/eventos`, `/app/eventos/novo`, `/app/eventos/[id]` | organizador autorizado | Criação, edição, pessoas, despesas, rateio, histórico |
| `/app/pagamentos`, `/app/perfil` | sessão Auth | Pendências próprias, perfil e configurações |
| `/e/[code]` | público com código | Convite, RSVP, mapa; sem nomes de terceiros/Pix |
| `/e/[code]/meu-acesso` | cookie de convidado | Própria presença e acompanhantes, cotas, Pix, comprovantes e status |
| `/acesso/[eventId]#token=...` | capacidade individual | Trocar token por cookie HttpOnly; remover fragmento imediatamente, sem logs |
| `/recebedor/[eventId]#token=...` | capacidade delegada | Aceitar função financeira, conferir comprovantes e recebimentos daquele evento |
| `/demo` | público isolado | Dados fictícios, sem escrever em Supabase |

## Papéis
- **Dono**: cria evento e delega coorganizador; lê/modifica via RPC seus eventos e revoga links. Coorganizador é opcional, usa uma conta de organizador já existente; não é necessário para convidados. Somente dono delega acesso de recebedor. Convite público não é credencial de gerenciamento.
- **Convidado**: sem Supabase Auth, sem senha e sem confirmação de e-mail. Após RSVP, recebe cookie individual seguro; pode gerenciar somente seu acesso e acompanhantes associados. Em outro dispositivo, solicita ao organizador link pessoal de recuperação, que invalida token anterior. Não autenticar pelo nome, mesmo que visualmente haja busca/seleção do nome. A lista financeira nominal é exclusiva dos gerenciadores/recebedor autorizado. Nenhuma enumeração de nomes por link comum. WhatsApp obrigatório para o responsável adulto, privado; recuperação manual por canal conhecido do organizador. Convidados homônimos podem existir.
- **Recebedor**: pode não ser dono nem participante; acesso por token distinto, com aceitação; consulta dados financeiros e confirma/rejeita após conferir extrato. Não muda evento, participantes, Pix, despesas ou permissões.

## Fluxo e estados
1. Criação em 3 etapas: nome/tipo/capa/data/hora/mapa; regras e prazo; recebedor e Pix. Rascunho permite dados incompletos. Convites só publicados em open/live. Data e hora com fuso IANA. Mapa com clique e marcador, texto de local independente do endereço; coordenadas têm prioridade; abrir Google Maps, Apple Maps ou Waze. Não usar local fictício como coordenada real. Sem pedir localização atual automaticamente.
2. Confirmações até prazo (quando não informado, UI inicializa fim/dia do evento conforme escolha e deixa explícito); prazo editável pelo organizador; capacidade e acompanhantes, meia cota e isenção. Após fechamento revisões por upsert_participant_v2 exigem motivo e novo snapshot, sem alterar histórico.
3. Gastos manuais: descrição, centavos, categoria inclusive Outros/custom, pagador, todos/selecionados, data e observação, documento opcional. Notas fiscais: documento privado, OCR/QR opcional, revisão de itens, seleção, quantidades/descontos, soma, deduplicação por documento/chave fiscal; nenhum lançamento sem revisão. A interface deve verificar total informado contra itens, permitir explicar diferença de desconto, e manter fallback manual. OCR não está contratado, manter modo desativado e demo rotulada.
4. Fechamento em transação: `close_rate` cria versão e linhas imutáveis. Cotas positivas, meia cota, isenção e splits específicos; maior resto determinístico em centavos. Quem adiantou recebe crédito, quem deve paga saldo líquido. Organizador lança repasses/devoluções, inclusive compensação contábil do próprio recebedor que adiantou dinheiro (não inventar Pix para si mesmo). Pagador externo precisa ser o recebedor ou participante isento. Extra ou estorno após fechamento requer justificativa e nova versão atômica, sem apagar pagamentos anteriores.
5. O mesmo link público muda a tela após fechamento; convidado com cookie acessa valor próprio. Pix é transferência direta, nenhum gateway de pagamento nem custódia; comprovante opcional, estado `submitted` até conferência. Não usar QR ilustrativo para dinheiro real: implementar BR Code válido se habilitado e validado, ou somente copiar chave. Confirmar parcial, rejeitar com motivo, lançar dinheiro/excedente manualmente com justificativa, devolver crédito, evitar duplicidade. Saldo líquido = cota - adiantado - pagamentos confirmados + repasses de crédito. Concluído só quando todos os saldos e pendências forem resolvidos. Cancelamento com despesas requer processo de acerto/estorno; a RPC de cancelamento simples bloqueia esse caso.
6. Histórico, filtros, lembretes WhatsApp iniciados pelo usuário (sem disparo automático), exportação/reporte privado. Extras de produto: duplicar evento, grupos recorrentes e lista de compras. `shopping_items` tem schema, CRUD/UX ficam para implementação adicional. Se criar novas tabelas, RLS/grants/testes obrigatórios. Nunca fingir que funcionalidades ainda não feitas estão prontas.

## Design e motion
- Preto `#100e10`, superfícies `#191619`, vinho `#87344e`, rosa `#d18b9e`, bege `#f0e8dc`, ouro `#c5a575`, verde `#9fc4aa`; fontes DM Sans e Playfair Display, logotipo original taças, ícones Lucide outline.
- Manter layout limpo e mobile-first. Reutilizar menu inferior cápsula animada e deslize, navegação desktop, textos compactos que ajustam largura sem quebrar, inputs com pelo menos 16px, modais iPhone com gesto de fechar **só no puxador**, scroll interno, safe areas e teclado visual viewport. Preservar zoom-control do protótipo onde compatível, considerar acessibilidade e permitir redução de movimento; não prometer bloquear zoom do sistema operacional.
- Adaptar componentes do `fabianoschmits/ui-patterns`: verificar código e licença; manter tema Repartiu. Upload de nota fiscal/comprovante com preview, progresso real quando disponível, substituir/remover, sem chamar o componente de PDF. Escolher calendário e roda de horário estilo iOS.
- Landing com demonstração de iPhone 13 cenas (~66s), legendas inferiores, digitação, toques, animação suave, pausa/avançar/reiniciar e reduced motion. Reusar componentes da app com provider de dados fake isolado (sem Auth/Storage/DB, sem dados pessoais). Pausar fora de viewport e abas ocultas. Evitar iframe recursivo; montar componentes compartilhados ou iframe de demo isolado. Não usar vídeo pronto nem mostrar dados falsos como reais.

## Implementação que acompanha o ZIP
- 8 migrations SQL preparadas, RLS e RPCs, schema de storage e teste pgTAP.
- Starter Next.js com helpers e endpoints do convidado/recebedor/upload. A página inicial do starter é temporária; migrar a referência original. `prototype/index.html` é baixado pelo script (o arquivo não está materializado neste ZIP).
- Sem credenciais, sem dependências instaladas, sem OCR contratado e sem execução em banco remoto. O código TypeScript de domínio foi testado. APIs, migrations e integração ainda precisam de testes reais, validação do Next e revisão do Antigravity antes de produção.
