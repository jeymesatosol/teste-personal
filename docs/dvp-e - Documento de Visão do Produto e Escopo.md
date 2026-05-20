# Documento de Visão do Produto e Escopo (DVP-E)

**Projeto:** Personal Sound\
**Versão:** 1.0\
**Autor:** Guilherme Brogio\
**Data:** 19/05/2026

---

## Histórico de Alterações

| Versão | Data       | Autor            | Descrição                                                 |
| ------ | ---------- | ---------------- | --------------------------------------------------------- |
| 1.0    | 19/05/2026 | Guilherme Brogio | Versão inicial do documento com base nas reuniões e telas |

---

## 1. Introdução

### 1.1 Propósito do Documento

Este Documento de Visão do Produto e Escopo (DVP-E) define a visão de negócio do sistema Personal Sound, os problemas que o produto precisa resolver, os perfis de usuário atendidos e os limites do escopo da primeira entrega.

O objetivo é alinhar produto, operação e desenvolvimento sobre o que será construído, por que será construído e quais resultados devem ser perseguidos no MVP.

---

### 1.2 Escopo do Documento

Este documento cobre:

- O contexto do negócio e os problemas operacionais identificados;
- A visão do produto e os objetivos estratégicos;
- Os stakeholders e perfis de usuário;
- O escopo funcional do produto com priorização;
- Premissas, restrições, critérios de sucesso e riscos do projeto.

Este documento não cobre decisões detalhadas de arquitetura técnica, contratos de API, modelagem física do banco ou especificações de infraestrutura, que serão tratadas no DAT e em artefatos técnicos complementares.

---

### 1.3 Definições, Acrônimos e Abreviações

| Termo                | Definição                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Personal Sound**   | Plataforma de curadoria, gestão e reprodução programada de áudio para estabelecimentos comerciais                  |
| **DVP-E**            | Documento de Visão do Produto e Escopo                                                                             |
| **DRP**              | Documento de Requisitos do Produto                                                                                 |
| **DAT**              | Documento de Arquitetura Técnica                                                                                   |
| **MVP**              | Minimum Viable Product — versão mínima viável do produto                                                           |
| **Catálogo musical** | Biblioteca central de faixas cadastradas e preparadas para uso nas playlists                                       |
| **Curadoria**        | Processo de seleção, validação, classificação e ajuste manual/assistido das faixas                                 |
| **Tag**              | Marcador aplicado à música para descrever contexto, estilo, uso ou característica                                  |
| **Tom emocional**    | Classificação subjetiva da faixa, definida manualmente, como alegre, relaxante ou melancólica                      |
| **LUFS**             | Loudness Units Full Scale — métrica usada para medição de volume percebido                                         |
| **BPM**              | Beats Per Minute — quantidade de batidas por minuto                                                                |
| **Key**              | Tom musical da faixa                                                                                               |
| **Rádio programada** | Modelo de reprodução em que o cliente apenas inicia a transmissão e o sistema respeita agenda e contexto definidos |
| **Playlist extra**   | Playlist excepcional, fora da rotina padrão, acionada para eventos específicos                                     |
| **Onboarding**       | Processo de coleta de briefing e definição do perfil musical do cliente                                            |

---

### 1.4 Visão Geral do Documento

- **Seção 1** — Introdução
- **Seção 2** — Descrição do problema
- **Seção 3** — Visão do produto
- **Seção 4** — Stakeholders e usuários
- **Seção 5** — Escopo do produto
- **Seção 6** — Premissas e restrições
- **Seção 7** — Critérios de sucesso
- **Seção 8** — Riscos do projeto

---

## 2. Descrição do Problema

### 2.1 Contexto do Negócio

O Personal Sound atende estabelecimentos como restaurantes, padarias, mercados e outros negócios com operação musical contínua, porém com horários de funcionamento definidos e necessidades específicas de ambientação sonora.

Hoje, parte relevante da operação musical é manual: arquivos são misturados em faixas longas, organizados em pastas pouco estruturadas e programados sem inteligência suficiente para evitar repetição, duplicação e inadequação ao horário de uso.

Além disso, o crescimento do serviço depende de uma operação de curadoria sustentável, com melhor rastreabilidade sobre o que foi enviado, processado, aprovado e tocado para cada cliente.

---

### 2.2 Problemas Identificados

| ID  | Problema                                         | Descrição                                                                                                                       |
| --- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| P1  | Mixagem manual com volumes inconsistentes        | A produção manual de faixas gera músicas com volumes percebidos diferentes, prejudicando a experiência do ambiente              |
| P2  | Organização por pastas com duplicidade           | O uso de pastas por contexto ou campanha favorece duplicação de músicas e dificulta a governança do catálogo                    |
| P3  | Upload síncrono inviável para áudio              | Extração de metadados, análise de áudio e compressão tornam o processamento pesado demais para um fluxo síncrono                |
| P4  | Curadoria e tagueamento pouco escaláveis         | Parte das classificações depende de revisão humana e não existe fluxo operacional padronizado para confirmar tudo com agilidade |
| P5  | Repetição de músicas e percepção de enjoo        | Colaboradores percebem repetição frequente das faixas, especialmente no mesmo dia ou janela de horário                          |
| P6  | Programação desalinhada ao horário do cliente    | Quando o estabelecimento deixa uma playlist rodando fora do horário ideal, o ambiente sonoro perde coerência                    |
| P7  | Falta de player simples para operação diária     | O usuário final do estabelecimento precisa de uma interface mínima, clara e confiável, sem controles que quebrem a curadoria    |
| P8  | Onboarding extenso e pouco fluido                | Formular perfis musicais de forma rígida tende a ser cansativo e reduz a qualidade do briefing do cliente                       |
| P9  | Baixa rastreabilidade operacional                | A equipe precisa visualizar em tempo real o que está tocando, o que está em fila, o que falhou e o que ainda exige confirmação  |
| P10 | Catálogo insuficiente para randomização saudável | Um catálogo pequeno reduz a capacidade de gerar playlists variadas e aumenta a chance de repetição percebida                    |

---

### 2.3 Impacto dos Problemas

| Problema | Impacto                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------- |
| P1       | Ambientes com transições abruptas de volume e percepção de baixa qualidade do serviço                 |
| P2       | Curadoria mais lenta, inconsistência entre playlists e aumento da chance de erro operacional          |
| P3       | Experiência ruim no upload, travamentos e espera excessiva para disponibilização da música            |
| P4       | Escalabilidade reduzida da operação de cadastro e maior dependência de intervenção manual             |
| P5       | Insatisfação interna do cliente e desgaste da experiência sonora do estabelecimento                   |
| P6       | Música inadequada ao contexto do horário, reduzindo aderência ao storytelling da marca do cliente     |
| P7       | Uso incorreto do player, quebra da lógica de rádio e aumento de suporte operacional                   |
| P8       | Dificuldade para captar corretamente o perfil do cliente e traduzir briefing em curadoria consistente |
| P9       | Menor capacidade de gestão do catálogo, playlists e incidentes de processamento                       |
| P10      | Limitação estrutural do produto para cumprir a promessa de variedade e inteligência musical           |

---

### 2.4 Solução Proposta

Desenvolver uma plataforma web de operação musical com foco em curadoria assistida, automação de playlists e reprodução programada, composta por:

- Banco de dados musical centralizado com tags, metadados técnicos e vínculo por contexto de uso;
- Upload assíncrono de faixas com fila de processamento, análise automática e status rastreável;
- Extração automática de atributos como BPM, Key, energia e LUFS para apoiar mixagem e normalização;
- Confirmação humana simplificada para tags complementares e tom emocional;
- Geração semanal de playlists por cliente com randomização controlada e respeito a horários definidos;
- Tela de gestão com monitoramento do que está tocando, estado do catálogo e indicadores operacionais;
- Player minimalista para o cliente final, aderente ao conceito de rádio programada;
- Fluxo de onboarding assistido, com ênfase em briefing e perfil musical em vez de formulários longos e rígidos.

---

## 3. Visão do Produto

### 3.1 Declaração de Visão

Para **equipes de curadoria musical e estabelecimentos que precisam de ambientação sonora consistente**, o **Personal Sound** é uma **plataforma web de gestão e reprodução musical programada** que centraliza catálogo, processamento de áudio, curadoria e execução em um único fluxo.

Diferente de operar com pastas, playlists manuais e faixas longas mixadas, o Personal Sound permite tratar músicas individualmente, gerar playlists com inteligência operacional e oferecer ao cliente final uma experiência simples, próxima de uma rádio personalizada.

---

### 3.2 Objetivos do Produto

- **Centralizar o catálogo musical:** substituir organização dispersa por um banco único de faixas com governança por tags e metadados;
- **Automatizar o processamento de áudio:** mover upload e análise para um fluxo assíncrono, rastreável e escalável;
- **Reduzir repetição percebida:** gerar playlists com randomização semanal e regras de não repetição no mesmo dia;
- **Melhorar consistência sonora:** usar dados como LUFS, BPM, Key e energia para apoiar normalização e mixagem;
- **Simplificar a operação do cliente final:** oferecer player mínimo, intuitivo e aderente ao conceito de rádio;
- **Apoiar a curadoria interna:** disponibilizar painéis de gestão, edição de playlists e monitoramento em tempo real;
- **Estruturar melhor o onboarding:** transformar briefing em perfil musical acionável para montagem inicial das playlists;
- **Preparar a base para expansão:** permitir evolução futura para sazonalidade, clima, campanhas e automações mais avançadas.

---

### 3.3 Benefícios Esperados

| Benefício                         | Descrição                                                                    | Problemas relacionados |
| --------------------------------- | ---------------------------------------------------------------------------- | ---------------------- |
| Qualidade sonora mais estável     | Redução de diferenças bruscas de volume percebido entre faixas               | P1                     |
| Catálogo mais governável          | Menos duplicidade e melhor reutilização do acervo musical                    | P2, P4                 |
| Upload com melhor experiência     | Processamento desacoplado da interação principal do usuário                  | P3                     |
| Curadoria mais produtiva          | Faixas chegam com metadados técnicos e etapas claras de confirmação          | P4, P9                 |
| Menor repetição percebida         | Playlists mais variadas e distribuídas ao longo da semana                    | P5, P10                |
| Programação coerente por contexto | Música adequada ao horário e ao estilo do estabelecimento                    | P6                     |
| Operação simples no ponto de uso  | Menos erros no player e menor necessidade de suporte                         | P7                     |
| Briefing mais útil                | Onboarding mais aderente ao discurso e ao storytelling do cliente            | P8                     |
| Visibilidade operacional          | Gestão consegue acompanhar uploads, catálogo, playlists e rádios em execução | P9                     |

---

## 4. Stakeholders e Usuários

### 4.1 Stakeholders

| Stakeholder                     | Interesse no projeto                                                          |
| ------------------------------- | ----------------------------------------------------------------------------- |
| Direção da Personal Sound       | Escalar a operação musical com menos trabalho manual e melhor previsibilidade |
| Curadores e operadores internos | Cadastrar músicas, revisar metadados, montar playlists e acompanhar execução  |
| Estabelecimentos clientes       | Receber experiência musical consistente e simples de operar                   |
| Equipe de desenvolvimento       | Construir plataforma aderente ao negócio, com base sustentável para evolução  |
| Equipe comercial/financeira     | Visualizar planos, cobranças, status de clientes e indicadores de receita     |

---

### 4.2 Perfis de Usuário

#### Administrador / Curador

| Aspecto                    | Descrição                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| Papel                      | Usuário interno responsável por catálogo, playlists, clientes e monitoramento operacional |
| Principais atividades      | Fazer upload, confirmar tags, editar playlists, acompanhar rádios e ajustar clientes      |
| Experiência com tecnologia | Intermediária                                                                             |
| Frequência de uso          | Diária                                                                                    |
| Nível de acesso            | Completo                                                                                  |

#### Operador Interno / Atendimento

| Aspecto                    | Descrição                                                                     |
| -------------------------- | ----------------------------------------------------------------------------- |
| Papel                      | Apoiar cadastro, onboarding, organização do catálogo e consultas operacionais |
| Principais atividades      | Cadastrar clientes, acompanhar filas, validar briefings e acionar suporte     |
| Experiência com tecnologia | Básica a intermediária                                                        |
| Frequência de uso          | Diária                                                                        |
| Nível de acesso            | Operacional, com permissões definidas pela administração                      |

#### Cliente Final do Estabelecimento

| Aspecto                    | Descrição                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Papel                      | Usuário do player no estabelecimento                                                                         |
| Principais atividades      | Iniciar reprodução, pausar/mutar quando necessário, visualizar o que está tocando e solicitar playlist extra |
| Experiência com tecnologia | Básica                                                                                                       |
| Frequência de uso          | Diária                                                                                                       |
| Nível de acesso            | Restrito ao player e ações essenciais                                                                        |

---

### 4.3 Responsabilidades por Perfil

| Responsabilidade                 | Administrador / Curador | Operador Interno | Cliente Final |
| -------------------------------- | ----------------------- | ---------------- | ------------- |
| Gerenciar clientes               | ✔                       | ✔                | —             |
| Fazer upload de músicas          | ✔                       | ✔                | —             |
| Confirmar tags e tom emocional   | ✔                       | ✔                | —             |
| Editar playlists                 | ✔                       | ✔                | —             |
| Regenerar semana                 | ✔                       | ✔                | —             |
| Monitorar execução em tempo real | ✔                       | ✔                | —             |
| Operar player do estabelecimento | —                       | —                | ✔             |
| Solicitar playlist extra         | —                       | —                | ✔             |

---

## 5. Escopo do Produto

### 5.1 Funcionalidades Principais (Priorizadas por MoSCoW)

#### Must Have (Essencial para o MVP)

| Funcionalidade                      | Descrição                                                                              |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| Autenticação de usuários internos   | Login seguro para acesso aos módulos administrativos                                   |
| Gestão de clientes                  | Cadastro, edição e consulta de clientes com dados operacionais e comerciais básicos    |
| Banco de dados musical centralizado | Biblioteca única de músicas, evitando dependência de organização por pastas            |
| Upload assíncrono de áudio          | Envio de arquivos com fila de processamento, status e tratamento de erros              |
| Processamento automático de áudio   | Extração de BPM, Key, energia, LUFS e demais informações viáveis no fluxo              |
| Confirmação de curadoria            | Revisão manual de tags complementares e tom emocional antes da música ficar disponível |
| Gestão de playlists                 | Montagem, edição e publicação de playlists por cliente e por janela de horário         |
| Randomização semanal                | Geração automatizada da semana com controle de repetição no mesmo dia                  |
| Player do cliente                   | Interface minimalista para reprodução, com foco em simplicidade operacional            |
| Agenda musical por horário          | Definição de perfis e faixas de operação como almoço, tarde, jantar e noite            |
| Playlist extra                      | Acionamento de playlist excepcional sem quebrar a programação principal                |
| Dashboard operacional               | Monitoramento do catálogo, uploads, rádios ativas e próximas execuções                 |

#### Should Have (Importante, mas não bloqueia o MVP)

| Funcionalidade                 | Descrição                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| Busca global de músicas        | Permitir localizar faixa por nome, artista, tag ou contexto                        |
| Edição em lote de tags         | Aplicar configurações globais para várias músicas ao mesmo tempo                   |
| Regeneração de blocos          | Recriar parcialmente trechos de playlists quando houver necessidade de ajuste fino |
| Branding do player por cliente | Exibir logo, informações e peças institucionais do estabelecimento                 |
| Painel de planos e pagamentos  | Acompanhar MRR, ticket médio, cobranças e métodos de pagamento                     |
| Rastreabilidade musical        | Mostrar em quais clientes, playlists e contextos determinada música está em uso    |

#### Could Have (Desejável para versões futuras)

| Funcionalidade                          | Descrição                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------------- |
| Integração com sazonalidade e clima     | Ajustar sugestões e playlists por estação, chuva, feriado ou contexto externo |
| Sugestões automáticas mais avançadas    | Recomendar playlists e combinações com base em histórico de uso               |
| Integração conversacional de onboarding | Automatizar briefing via WhatsApp com integração mais profunda ao sistema     |
| Alertas inteligentes de contexto        | Sinalizar música potencialmente fora do perfil do cliente antes da publicação |
| Controles comerciais avançados          | Cobrança automatizada, inadimplência e ações financeiras mais completas       |

#### Won't Have (Fora do escopo desta versão)

| Funcionalidade                                       | Justificativa                                                             |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Aplicativo nativo mobile                             | O produto será entregue inicialmente como plataforma web responsiva       |
| Streaming público estilo marketplace                 | A solução é fechada e orientada a operação dos clientes da Personal Sound |
| Upload síncrono com disponibilização imediata        | O processamento de áudio exige fluxo assíncrono                           |
| Curadoria 100% automática do tom emocional           | Essa classificação ainda depende de validação humana                      |
| Controle de volume do sistema operacional do cliente | Em plataforma web, o produto controla apenas o áudio dentro do player     |
| Liberação ampla de pular/voltar música no player     | O conceito do produto prioriza a lógica de rádio programada               |

---

### 5.2 Limites do Sistema

- O produto é uma plataforma web para operação interna e reprodução controlada, não uma rede pública de streaming.
- O processamento pesado de áudio ocorre fora da interação síncrona do usuário.
- O tom emocional da música não será inferido com precisão total no MVP e depende de confirmação humana.
- O player do cliente final terá controles mínimos para preservar a curadoria e a programação definida.
- A randomização não elimina a repetição entre dias diferentes; o foco inicial é evitar repetição no mesmo dia e reduzir repetição percebida na semana.
- O desempenho da randomização depende da qualidade do catálogo disponível; como referência operacional, o projeto considera pelo menos 250 músicas para funcionamento mais saudável.

---

## 6. Premissas e Restrições

### 6.1 Premissas

| ID  | Premissa                                                                                              |
| --- | ----------------------------------------------------------------------------------------------------- |
| A1  | O cliente disponibilizará acervo musical com qualidade mínima aceitável para processamento            |
| A2  | A equipe de curadoria participará das validações de fluxo e de negócio durante o desenvolvimento      |
| A3  | O uso principal da plataforma administrativa ocorrerá em desktop, com player responsivo para tablets  |
| A4  | O estabelecimento cliente terá conexão estável com a internet durante o uso do player                 |
| A5  | O onboarding do cliente contará com briefing suficientemente claro para orientar a primeira curadoria |
| A6  | A equipe aceita que parte da classificação musical continuará assistida manualmente no MVP            |

---

### 6.2 Restrições

| ID  | Restrição                                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------- |
| R1  | O frontend deve ser desenvolvido em Angular                                                               |
| R2  | O backend deve ser desenvolvido em Node.js                                                                |
| R3  | O sistema deve operar como aplicação web responsiva                                                       |
| R4  | O upload e a análise de áudio devem ser assíncronos                                                       |
| R5  | O player do cliente não deve expor controles que comprometam a lógica principal de rádio                  |
| R6  | O produto precisa comportar processamento de arquivos pesados como WAV e FLAC dentro do fluxo operacional |

---

## 7. Critérios de Sucesso

| ID  | Critério                         | Meta mensurável                                                                                               |
| --- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| S1  | Upload operacional               | 100% dos uploads válidos entram em fila, recebem status e chegam a uma conclusão rastreável                   |
| S2  | Processamento útil               | As músicas processadas devem disponibilizar pelo menos BPM, Key e LUFS quando tecnicamente possível           |
| S3  | Curadoria viável                 | A equipe consegue revisar e confirmar músicas em fluxo contínuo sem depender de organização manual por pastas |
| S4  | Programação funcional            | O sistema gera playlists semanais por cliente com distribuição coerente por horário                           |
| S5  | Simplicidade do player           | Usuário final consegue operar o player sem treinamento aprofundado                                            |
| S6  | Redução de repetição percebida   | O sistema evita repetição da mesma música no mesmo dia e reduz reclamações recorrentes de repetição           |
| S7  | Aderência ao contexto do cliente | As playlists respeitam briefing, horários e perfis musicais definidos                                         |
| S8  | Visibilidade operacional         | A equipe interna consegue identificar o que está tocando, o que está em fila e o que exige ação manual        |

---

## 8. Riscos do Projeto

### 8.1 Riscos Técnicos

| ID  | Risco                                                 | Probabilidade | Impacto    | Mitigação                                                              |
| --- | ----------------------------------------------------- | ------------- | ---------- | ---------------------------------------------------------------------- |
| RT1 | Processamento de áudio mais pesado que o previsto     | Alta          | Alto       | Arquitetura assíncrona, filas, workers dedicados e limitação por lote  |
| RT2 | Qualidade inconsistente dos arquivos enviados         | Alta          | Médio/Alto | Validação de formato, tratamento de erro e revisão manual              |
| RT3 | Dificuldade de extração confiável de alguns metadados | Média         | Alto       | Trabalhar com faixa de confiança, fallback manual e campos editáveis   |
| RT4 | Lentidão na geração de playlists em escala            | Média         | Médio/Alto | Agendamento em horários de baixa carga e otimização por lotes          |
| RT5 | Falhas de conectividade no player web                 | Média         | Médio      | Estratégias de reconexão, refresh simplificado e feedback visual claro |

---

### 8.2 Riscos Operacionais

| ID  | Risco                                            | Probabilidade | Impacto | Mitigação                                                                       |
| --- | ------------------------------------------------ | ------------- | ------- | ------------------------------------------------------------------------------- |
| RO1 | Catálogo insuficiente para boa randomização      | Alta          | Alto    | Definir mínimo operacional de acervo e acompanhar cobertura por cliente         |
| RO2 | Onboarding incompleto ou mal preenchido          | Média         | Alto    | Processo assistido, revisão interna e reforço de briefing                       |
| RO3 | Curadoria humana virar gargalo                   | Média         | Alto    | Edição em lote, confirmação em massa e priorização de backlog                   |
| RO4 | Uso incorreto do player pelo cliente final       | Média         | Médio   | Interface minimalista e restrição de controles                                  |
| RO5 | Ajustes manuais frequentes quebrarem a automação | Média         | Médio   | Registrar intervenções, manter regeneração controlada e governança de playlists |

---

### 8.3 Riscos de Negócio

| ID  | Risco                                                                | Probabilidade | Impacto | Mitigação                                                                   |
| --- | -------------------------------------------------------------------- | ------------- | ------- | --------------------------------------------------------------------------- |
| RN1 | Produto entregar menos inteligência musical do que o cliente imagina | Média         | Alto    | Alinhar expectativa de MVP e explicitar dependência de catálogo e curadoria |
| RN2 | Crescimento comercial sem maturidade operacional                     | Média         | Alto    | Validar fluxo com poucos clientes-modelo antes de expandir                  |
| RN3 | Dependência excessiva de processo manual no início                   | Alta          | Médio   | Priorizar módulos críticos de automação já no MVP                           |

---

## 9. Aprovação do Documento

| Papel               | Nome             | Data       | Assinatura |
| ------------------- | ---------------- | ---------- | ---------- |
| Autor               | Guilherme Brogio | 19/05/2026 |            |
| Cliente / Produto   |                  |            |            |
| Responsável Técnico |                  |            |            |
