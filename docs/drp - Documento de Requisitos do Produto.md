# Documento de Requisitos do Produto (DRP)

**Projeto:** Personal Sound\
**Versão:** 1.0\
**Autor:** Guilherme Brogio\
**Data:** 19/05/2026

---

## Histórico de Alterações

| Versão | Data       | Autor            | Descrição                                                  |
| ------ | ---------- | ---------------- | ---------------------------------------------------------- |
| 1.0    | 19/05/2026 | Guilherme Brogio | Versão inicial baseada nas reuniões de produto e nas telas |

---

## 1. Introdução

### 1.1 Propósito do Documento

Este Documento de Requisitos do Produto (DRP) detalha os requisitos funcionais, não funcionais, regras de negócio, dados principais e critérios de aceite do sistema Personal Sound.

O objetivo é transformar a visão do produto em especificações objetivas para orientar desenvolvimento, homologação e evolução do MVP.

---

### 1.2 Escopo do Documento

Este documento cobre:

- Requisitos funcionais do MVP;
- Requisitos funcionais previstos para evolução;
- Regras de negócio operacionais;
- Requisitos não funcionais;
- Entidades e validações principais;
- Casos de uso resumidos e critérios de aceite.

Este documento não cobre decisões detalhadas de infraestrutura, desenho físico da solução, contratos técnicos completos ou especificação visual em alta fidelidade.

---

### 1.3 Definições, Acrônimos e Abreviações

| Termo                     | Definição                                                    |
| ------------------------- | ------------------------------------------------------------ |
| **DRP**                   | Documento de Requisitos do Produto                           |
| **DVP-E**                 | Documento de Visão do Produto e Escopo                       |
| **DAT**                   | Documento de Arquitetura Técnica                             |
| **RF**                    | Requisito Funcional                                          |
| **RNF**                   | Requisito Não Funcional                                      |
| **RN**                    | Regra de Negócio                                             |
| **MVP**                   | Minimum Viable Product                                       |
| **LUFS**                  | Métrica de loudness percebido                                |
| **BPM**                   | Batidas por minuto                                           |
| **Key**                   | Tom musical da faixa                                         |
| **Fila de processamento** | Lista assíncrona de tarefas de análise e tratamento de áudio |

---

### 1.4 Referências de Base

- Reunião 1 do projeto Personal Sound;
- Reunião 2 do projeto Personal Sound;
- Reunião 3 do projeto Personal Sound;
- Telas conceituais de dashboard, upload, playlists e planos;
- DVP-E do projeto Personal Sound.

---

## 2. Visão Geral do Produto

### 2.1 Contexto Operacional

O Personal Sound é uma plataforma de uso interno para a equipe de operação e curadoria da Personal Sound, com uma experiência controlada para o cliente final no player do estabelecimento.

O sistema organiza o catálogo musical, processa uploads de forma assíncrona, ajuda a montar playlists por contexto e reproduz uma rádio programada de acordo com horários e perfis definidos para cada cliente.

---

### 2.2 Perfis de Usuário

| Perfil                           | Objetivo principal                                                       | Nível de acesso esperado |
| -------------------------------- | ------------------------------------------------------------------------ | ------------------------ |
| Administrador / Curador          | Gerenciar catálogo, clientes, playlists, geração semanal e monitoramento | Completo                 |
| Operador Interno                 | Apoiar cadastro, upload, confirmação e rotinas operacionais              | Operacional              |
| Cliente Final do Estabelecimento | Reproduzir a programação e solicitar ações mínimas no player             | Restrito                 |

---

### 2.3 Objetivos Funcionais do MVP

- Centralizar catálogo e clientes em um único sistema;
- Permitir upload assíncrono com processamento rastreável;
- Extrair metadados técnicos úteis para mixagem e organização;
- Viabilizar confirmação humana de tags e tom emocional;
- Gerar playlists semanais por cliente e por horário;
- Oferecer painel de gestão com visão do que está tocando e do que está sendo processado;
- Entregar player simples, aderente ao conceito de rádio programada.

---

## 3. Requisitos Funcionais

### 3.1 Requisitos Funcionais do MVP

| ID    | Requisito                                                                                                                                     | Prioridade | Critério de Aceitação                                                               |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| RF001 | O sistema deve permitir autenticação de usuários internos com login e senha.                                                                  | Must       | Usuário válido acessa o sistema com sessão iniciada e usuário inválido é bloqueado. |
| RF002 | O sistema deve permitir cadastro e edição de clientes com dados de identificação, contato, horários de funcionamento e observações.           | Must       | Cliente salvo pode ser consultado e editado posteriormente.                         |
| RF003 | O sistema deve permitir cadastro de briefing musical do cliente com estilo, contexto de uso, restrições e notas de storytelling.              | Must       | Briefing fica associado ao cliente e disponível para curadoria.                     |
| RF004 | O sistema deve permitir cadastro de logo e informações institucionais do cliente para uso no player.                                          | Should     | Logo e dados salvos podem ser exibidos na interface do cliente.                     |
| RF005 | O sistema deve permitir upload de arquivos de áudio em formatos suportados.                                                                   | Must       | Arquivo válido entra em fila e gera registro de processamento.                      |
| RF006 | O sistema deve processar uploads de forma assíncrona, com fila e atualização de status por item.                                              | Must       | Arquivo enviado muda de estado ao longo do pipeline sem bloquear a interface.       |
| RF007 | O sistema deve registrar falhas de processamento por faixa e permitir nova tentativa.                                                         | Must       | Item com erro fica identificado e pode ser reenfileirado.                           |
| RF008 | O sistema deve extrair automaticamente metadados técnicos do áudio, incluindo ao menos BPM, Key, energia e LUFS quando tecnicamente possível. | Must       | Metadados extraídos ficam visíveis na tela de revisão da faixa.                     |
| RF009 | O sistema deve permitir confirmação manual de tags e tom emocional antes da música entrar no catálogo disponível.                             | Must       | Música só fica utilizável em playlist após confirmação.                             |
| RF010 | O sistema deve permitir edição em lote de tags ou propriedades comuns para múltiplas músicas.                                                 | Should     | Usuário seleciona várias faixas e aplica atualização compartilhada.                 |
| RF011 | O sistema deve manter um banco de dados musical centralizado, sem depender de organização física por pastas.                                  | Must       | Faixas podem ser localizadas e reutilizadas por tags e filtros.                     |
| RF012 | O sistema deve permitir busca de músicas por nome, artista, tag e status.                                                                     | Should     | Usuário encontra faixas por pelo menos um dos filtros disponíveis.                  |
| RF013 | O sistema deve permitir visualizar em qual cliente, playlist ou contexto uma música está sendo utilizada.                                     | Should     | Ao abrir detalhes da faixa, o sistema exibe vínculos relevantes.                    |
| RF014 | O sistema deve permitir cadastro e edição de playlists por cliente.                                                                           | Must       | Playlist criada pode receber faixas e ser salva para o cliente.                     |
| RF015 | O sistema deve permitir definir janelas de programação por horário, como almoço, tarde, jantar e noite.                                       | Must       | Cliente pode possuir blocos horários vinculados a perfis ou playlists.              |
| RF016 | O sistema deve gerar playlists semanais automaticamente com base no perfil do cliente, horários e catálogo disponível.                        | Must       | Geração produz playlists para os dias planejados da semana.                         |
| RF017 | O sistema deve evitar repetição da mesma música no mesmo dia durante a geração semanal.                                                       | Must       | Faixa não aparece duas vezes no mesmo dia dentro da programação gerada.             |
| RF018 | O sistema deve permitir regenerar a semana completa de um cliente sem perda do histórico anterior.                                            | Must       | Nova geração fica registrada e pode substituir a versão publicada.                  |
| RF019 | O sistema deve permitir regenerar blocos específicos ou trechos de playlists.                                                                 | Should     | Usuário consegue refazer parte da curadoria sem recriar tudo.                       |
| RF020 | O sistema deve permitir edição manual das playlists sugeridas automaticamente.                                                                | Must       | Curador adiciona ou remove músicas antes da publicação final.                       |
| RF021 | O sistema deve exibir métricas resumidas da playlist, incluindo duração total, distribuição de energia e indicadores relevantes.              | Must       | Tela da playlist mostra dados agregados úteis para revisão.                         |
| RF022 | O sistema deve permitir publicação da playlist ativa da semana para o cliente.                                                                | Must       | Playlist publicada passa a ser referência para reprodução.                          |
| RF023 | O sistema deve permitir criação de playlist extra para eventos ou exceções fora da rotina padrão.                                             | Must       | Cliente ou operador consegue acionar uma playlist separada da programação regular.  |
| RF024 | O sistema deve permitir monitorar, em dashboard, clientes ativos, músicas no catálogo, rádios tocando e próximas exibições.                   | Must       | Painel apresenta indicadores atualizados e navegáveis.                              |
| RF025 | O sistema deve exibir um log de atividade com eventos de upload, processamento, confirmação e falhas.                                         | Must       | Eventos ficam listados em ordem temporal para consulta operacional.                 |
| RF026 | O sistema deve permitir consulta do que está tocando em tempo real por cliente.                                                               | Must       | Usuário interno consegue identificar faixa atual e cliente associado.               |
| RF027 | O sistema deve disponibilizar player web para o cliente final com controles mínimos de reprodução.                                            | Must       | Cliente consegue iniciar a rádio e visualizar faixa atual.                          |
| RF028 | O sistema deve limitar o player do cliente final a ações compatíveis com a lógica de rádio programada.                                        | Must       | Cliente não consegue alterar livremente a curadoria principal por meio do player.   |
| RF029 | O sistema deve permitir pausar ou mutar a reprodução no player sem alterar a curadoria publicada.                                             | Must       | Ação local não modifica a programação salva do cliente.                             |
| RF030 | O sistema deve permitir ação de refresh ou recuperação simples do player em caso de falha de conexão ou travamento.                           | Should     | Usuário restabelece a tela sem fluxo complexo de suporte.                           |
| RF031 | O sistema deve permitir exibir logo, informações do cliente e espaços institucionais na tela do player.                                       | Should     | Área visual do player reflete a identidade do cliente.                              |
| RF032 | O sistema deve permitir registrar e exibir horários de funcionamento do estabelecimento para orientar a programação automática.               | Must       | Horários ficam salvos e são usados na geração semanal.                              |
| RF033 | O sistema deve permitir cadastro de planos, status de assinatura, próximas cobranças e indicadores comerciais básicos.                        | Should     | Painel exibe visão resumida financeira e de cobrança por cliente.                   |
| RF034 | O sistema deve permitir configurar métodos de pagamento e status de cobrança por integração ou controle administrativo.                       | Could      | Usuário visualiza forma de cobrança associada ao cliente.                           |
| RF035 | O sistema deve permitir registrar observações operacionais sobre clientes, playlists e músicas.                                               | Must       | Observações ficam acessíveis para a equipe interna.                                 |
| RF036 | O sistema deve permitir confirmar várias músicas de uma vez após uma pré-configuração comum.                                                  | Should     | Usuário consegue executar confirmação em massa quando apropriado.                   |

---

### 3.2 Requisitos Funcionais para Versões Futuras

| ID        | Requisito                                                                       | Origem           |
| --------- | ------------------------------------------------------------------------------- | ---------------- |
| RF-FUT001 | Ajustar sugestões de playlist por clima, sazonalidade e feriados.               | Reunião 1        |
| RF-FUT002 | Permitir controles mais avançados de energia e proporção musical pelo cliente.  | Reunião 1        |
| RF-FUT003 | Integrar onboarding conversacional completo via WhatsApp.                       | Reunião 3        |
| RF-FUT004 | Emitir alerta inteligente quando uma faixa parecer fora do contexto do cliente. | Reunião 3        |
| RF-FUT005 | Automatizar cobranças por integração financeira completa.                       | Telas / operação |

---

## 4. Regras de Negócio

| ID    | Regra de Negócio                                                                                                                                                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RN001 | O sistema é de uso interno da Personal Sound, com acesso restrito do cliente final apenas ao player e ações mínimas relacionadas.                                                              |
| RN002 | Toda música enviada deve passar por processamento assíncrono antes de ficar disponível para uso.                                                                                               |
| RN003 | Uma música só pode ser usada em playlists após atingir estado de processamento concluído e confirmação de curadoria.                                                                           |
| RN004 | Tags substituem a lógica de organização por pastas como mecanismo principal de classificação.                                                                                                  |
| RN005 | O tom emocional da música deve ser confirmado manualmente no MVP.                                                                                                                              |
| RN006 | A geração automática deve evitar repetição da mesma música no mesmo dia para o mesmo cliente.                                                                                                  |
| RN007 | Repetição em dias diferentes é permitida, desde que respeite critérios de distribuição definidos pela curadoria.                                                                               |
| RN008 | A randomização da semana deve ocorrer preferencialmente em janela de baixa operação, como madrugada.                                                                                           |
| RN009 | O cliente final não deve ter liberdade para pular ou voltar faixas da programação principal no MVP.                                                                                            |
| RN010 | Playlist extra deve funcionar como fluxo separado e, ao terminar, o sistema deve permitir retorno à programação normal.                                                                        |
| RN011 | O catálogo ideal para operação saudável considera volume mínimo de músicas suficiente para reduzir repetição percebida; a referência inicial é de ao menos 250 músicas por operação relevante. |
| RN012 | O sistema deve considerar horários de funcionamento do cliente como base da rádio programada.                                                                                                  |
| RN013 | Uploads inválidos, corrompidos ou não suportados devem ficar identificados com erro explícito.                                                                                                 |
| RN014 | Curadores podem ajustar manualmente playlists após a geração automática sem perder governança da versão publicada.                                                                             |
| RN015 | O controle de volume atua apenas dentro do player da aplicação web, não no volume global do dispositivo do cliente.                                                                            |

---

## 5. Requisitos Não Funcionais

| ID     | Requisito Não Funcional    | Meta / Critério                                                                                                  |
| ------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| RNF001 | Usabilidade                | Interfaces administrativas e player devem ser simples, legíveis e adequadas para uso frequente.                  |
| RNF002 | Responsividade             | Aplicação deve funcionar bem em desktop e ser adaptável a tablet no player do cliente.                           |
| RNF003 | Performance de interface   | Ações comuns de navegação e consulta devem responder de forma fluida em uso operacional.                         |
| RNF004 | Processamento assíncrono   | Upload não deve depender de conclusão imediata da análise para liberar a interface do usuário.                   |
| RNF005 | Observabilidade            | Eventos críticos de upload, erro, processamento, publicação e reprodução devem gerar logs consultáveis.          |
| RNF006 | Segurança                  | Acesso administrativo deve exigir autenticação e proteção de sessão.                                             |
| RNF007 | Proteção de dados          | Tráfego administrativo e do player deve ocorrer com HTTPS.                                                       |
| RNF008 | Escalabilidade operacional | Arquitetura deve suportar crescimento de catálogo, clientes e tarefas de processamento sem reescrita estrutural. |
| RNF009 | Disponibilidade            | Player e painéis críticos devem manter disponibilidade compatível com operação comercial.                        |
| RNF010 | Compatibilidade            | Plataforma deve operar em navegadores modernos amplamente utilizados em ambiente comercial.                      |
| RNF011 | Identidade visual          | Interface deve seguir estética dark premium com personalização por cliente onde aplicável.                       |
| RNF012 | Rastreabilidade            | O sistema deve permitir auditar status de música, processamento, publicação e reprodução.                        |

---

## 6. Requisitos de Dados e Validações

### 6.1 Entidades Principais

| Entidade                  | Finalidade                                                  |
| ------------------------- | ----------------------------------------------------------- |
| Usuário                   | Controlar acesso administrativo à plataforma                |
| Cliente                   | Representar estabelecimento atendido pela Personal Sound    |
| Perfil Musical            | Consolidar briefing, estilo e restrições do cliente         |
| Plano / Assinatura        | Representar vínculo comercial do cliente                    |
| Música                    | Guardar identidade da faixa e seus metadados principais     |
| Processamento de Upload   | Rastrear fila, status, falha e conclusão de análise         |
| Tag                       | Classificar músicas por contexto, gênero, campanha ou uso   |
| Playlist                  | Agrupar músicas por cliente, período e objetivo             |
| Programação Semanal       | Consolidar agenda de playlists publicadas por dia e horário |
| Execução / Player Session | Registrar o que está tocando e o estado de reprodução       |
| Log de Atividade          | Registrar eventos relevantes do sistema                     |

---

### 6.2 Campos e Restrições Relevantes

| Entidade            | Campo                          | Regra                                                                        |
| ------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| Cliente             | Nome fantasia                  | Obrigatório                                                                  |
| Cliente             | Segmento                       | Obrigatório                                                                  |
| Cliente             | Horários de funcionamento      | Obrigatório para clientes com rádio programada                               |
| Cliente             | Logo                           | Opcional no MVP, mas suportado                                               |
| Perfil Musical      | Descrição do briefing          | Obrigatório                                                                  |
| Perfil Musical      | Estilo / contexto / restrições | Obrigatórios para montagem inicial                                           |
| Música              | Título                         | Obrigatório                                                                  |
| Música              | Artista                        | Obrigatório quando disponível                                                |
| Música              | Arquivo original               | Obrigatório                                                                  |
| Música              | Formato                        | Deve ser um dos formatos suportados                                          |
| Música              | Status de processamento        | Deve suportar ao menos: aguardando, processando, concluído, erro, confirmado |
| Música              | BPM / Key / Energia / LUFS     | Extraídos quando tecnicamente possível; editáveis quando necessário          |
| Música              | Tom emocional                  | Obrigatório antes da disponibilização final                                  |
| Tag                 | Nome                           | Obrigatório e reutilizável                                                   |
| Playlist            | Cliente                        | Obrigatório                                                                  |
| Playlist            | Dia / janela horária           | Obrigatório quando aplicável                                                 |
| Playlist            | Status                         | Deve suportar ao menos: rascunho, gerada, publicada, arquivada               |
| Programação Semanal | Semana de referência           | Obrigatória                                                                  |
| Programação Semanal | Cliente                        | Obrigatório                                                                  |
| Execução            | Cliente                        | Obrigatório                                                                  |
| Execução            | Música atual                   | Obrigatório enquanto houver reprodução ativa                                 |
| Log de Atividade    | Tipo de evento                 | Obrigatório                                                                  |
| Log de Atividade    | Data / hora                    | Obrigatório                                                                  |

---

## 7. Fluxos Principais (Casos de Uso Resumidos)

| ID    | Caso de Uso                        | Atores                  | Resultado Esperado                                               |
| ----- | ---------------------------------- | ----------------------- | ---------------------------------------------------------------- |
| UC001 | Realizar login administrativo      | Administrador, Operador | Usuário autenticado acessa dashboard                             |
| UC002 | Cadastrar cliente e briefing       | Administrador, Operador | Cliente fica apto para curadoria inicial                         |
| UC003 | Enviar músicas para processamento  | Administrador, Operador | Arquivos entram na fila com status rastreável                    |
| UC004 | Confirmar faixas processadas       | Administrador, Operador | Músicas confirmadas entram no catálogo utilizável                |
| UC005 | Montar playlist de cliente         | Administrador, Operador | Playlist fica pronta para revisão ou publicação                  |
| UC006 | Gerar semana automaticamente       | Administrador, Operador | Programação semanal é criada com base em regras e horários       |
| UC007 | Editar manualmente playlist gerada | Administrador, Operador | Curadoria final é ajustada antes da publicação                   |
| UC008 | Publicar programação semanal       | Administrador, Operador | Cliente passa a receber a semana publicada                       |
| UC009 | Tocar rádio programada no player   | Cliente Final           | Reprodução inicia com a programação vigente                      |
| UC010 | Acionar playlist extra             | Cliente Final, Operador | Evento especial é reproduzido sem destruir a programação regular |
| UC011 | Consultar o que está tocando agora | Administrador, Operador | Sistema exibe cliente, faixa e contexto atual                    |
| UC012 | Reprocessar faixa com erro         | Administrador, Operador | Item volta para a fila e recebe nova tentativa                   |

---

## 8. Itens Fora do Escopo do MVP

| Item                                             | Justificativa                                           |
| ------------------------------------------------ | ------------------------------------------------------- |
| Aplicativo nativo mobile                         | Plataforma inicial será web responsiva                  |
| Curadoria totalmente autônoma sem revisão humana | O domínio ainda exige intervenção humana para qualidade |
| Controle de volume do sistema operacional        | Limitação técnica do ambiente web                       |
| Liberação de skip/back livre no player padrão    | Contraria a proposta de rádio programada                |
| Streaming aberto ao público                      | Produto é fechado e orientado aos clientes da operação  |

---

## 9. Matriz de Rastreabilidade (Problema x Requisitos)

| Problema de Negócio (DVP-E)                            | Requisitos Relacionados    |
| ------------------------------------------------------ | -------------------------- |
| P1 — Mixagem manual com volumes inconsistentes         | RF008, RF021, RF029        |
| P2 — Organização por pastas com duplicidade            | RF009, RF011, RF012, RF013 |
| P3 — Upload síncrono inviável                          | RF005, RF006, RF007        |
| P4 — Curadoria pouco escalável                         | RF009, RF010, RF036        |
| P5 — Repetição de músicas                              | RF016, RF017, RF018, RF019 |
| P6 — Programação desalinhada ao horário                | RF015, RF016, RF022, RF032 |
| P7 — Falta de player simples                           | RF027, RF028, RF029, RF030 |
| P8 — Onboarding pouco fluido                           | RF002, RF003               |
| P9 — Baixa rastreabilidade operacional                 | RF024, RF025, RF026        |
| P10 — Catálogo insuficiente para randomização saudável | RF011, RF016, RF017        |

---

## 10. Critérios de Aceite da Entrega do MVP

| ID    | Critério                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------- |
| CA001 | Todos os requisitos Must do MVP implementados e homologados                                                   |
| CA002 | Upload de arquivo válido entra em fila e percorre estados de processamento até conclusão ou erro identificado |
| CA003 | Música processada só entra no catálogo utilizável após confirmação de curadoria                               |
| CA004 | Geração semanal cria programação por cliente considerando horários definidos                                  |
| CA005 | A mesma música não é repetida no mesmo dia para o mesmo cliente na geração automática                         |
| CA006 | Curador consegue editar manualmente a playlist gerada antes da publicação                                     |
| CA007 | Dashboard exibe clientes ativos, músicas no catálogo, rádios tocando e próximas exibições                     |
| CA008 | Player do cliente reproduz a programação vigente com controles mínimos compatíveis com a proposta de rádio    |
| CA009 | Playlist extra pode ser acionada sem apagar a programação semanal vigente                                     |
| CA010 | Logs e status permitem identificar claramente item aguardando, processando, concluído, confirmado e com erro  |

---

## 11. Aprovação do Documento

| Papel               | Nome             | Data       | Assinatura |
| ------------------- | ---------------- | ---------- | ---------- |
| Autor               | Guilherme Brogio | 19/05/2026 |            |
| Cliente / Produto   |                  |            |            |
| Responsável Técnico |                  |            |            |
