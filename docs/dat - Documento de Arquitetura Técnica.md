# Documento de Arquitetura Técnica (DAT)

**Projeto:** Personal Sound\
**Versão:** 1.0\
**Autor:** Guilherme Brogio\
**Data:** 19/05/2026

---

## Histórico de Alterações

| Versão | Data       | Autor             | Descrição                                                            |
| ------ | ---------- | ----------------- | -------------------------------------------------------------------- |
| 1.0    | 19/05/2026 | Guilherme Brogio  | Versão inicial da arquitetura técnica baseada no stack definido      |

---

## 1. Introdução

### 1.1 Propósito do Documento

Este Documento de Arquitetura Técnica (DAT) define a arquitetura do sistema Personal Sound para orientar desenvolvimento, integração, testes, operação e evolução do produto.

O documento traduz a visão e os requisitos do produto em decisões técnicas sobre stack, módulos, dados, segurança, processamento assíncrono, observabilidade e implantação.

---

### 1.2 Escopo do Documento

Este documento cobre:

- Estilo arquitetural da solução;
- Stack tecnológica oficial do projeto;
- Organização por módulos e componentes;
- Arquitetura de dados e processamento de áudio;
- Estratégias de segurança, observabilidade e deploy;
- Mapeamento dos requisitos não funcionais para decisões técnicas;
- Riscos técnicos e roadmap de evolução.

Este documento não cobre protótipos visuais de interface, cronograma detalhado de implementação, contratos comerciais ou orçamento financeiro.

---

### 1.3 Definições, Acrônimos e Abreviações

| Termo | Definição |
| ----- | --------- |
| **DAT** | Documento de Arquitetura Técnica |
| **DRP** | Documento de Requisitos do Produto |
| **DVP-E** | Documento de Visão do Produto e Escopo |
| **API** | Interface de comunicação entre sistemas |
| **SPA** | Single Page Application |
| **REST** | Estilo de API baseado em recursos e verbos HTTP |
| **JWT** | JSON Web Token |
| **SSE** | Server-Sent Events |
| **Worker** | Processo assíncrono responsável por tarefas fora do fluxo principal |
| **Object Storage** | Armazenamento de objetos para arquivos binários, como áudios e logos |
| **LUFS** | Loudness Units Full Scale |
| **BPM** | Batidas por minuto |
| **Key** | Tom musical da faixa |

---

### 1.4 Referências de Base

- DVP-E do projeto Personal Sound;
- DRP do projeto Personal Sound;
- Reuniões 1, 2 e 3 do projeto;
- Telas conceituais do dashboard, upload, playlists e planos.

---

### 1.5 Visão Geral do Documento

- **Seção 1** — Introdução
- **Seção 2** — Drivers arquiteturais e restrições
- **Seção 3** — Visão geral da arquitetura e stack
- **Seção 4** — Arquitetura lógica e módulos
- **Seção 5** — Arquitetura de dados
- **Seção 6** — Processamento de áudio e geração semanal
- **Seção 7** — Arquitetura de segurança
- **Seção 8** — Requisitos não funcionais e estratégias
- **Seção 9** — Infraestrutura, deploy e operação
- **Seção 10** — Observabilidade e suporte
- **Seção 11** — Riscos técnicos e mitigações
- **Seção 12** — Roadmap de evolução técnica
- **Seção 13** — Aprovação

---

## 2. Drivers Arquiteturais e Restrições

### 2.1 Drivers de Negócio

| ID | Driver | Origem |
| -- | ------ | ------ |
| DA1 | Centralizar catálogo, clientes, playlists e execução em uma única plataforma | DVP-E |
| DA2 | Suportar upload pesado de áudio sem travar a experiência administrativa | DVP-E / DRP |
| DA3 | Permitir curadoria assistida com revisão humana e automação progressiva | DVP-E / DRP |
| DA4 | Sustentar geração semanal de playlists e monitoramento em tempo real | Reuniões / DRP |
| DA5 | Entregar player simples para operação do cliente final | DVP-E / DRP |
| DA6 | Manter base técnica flexível para crescimento de catálogo e clientes | DVP-E / DAT |

---

### 2.2 Restrições Técnicas

| ID | Restrição |
| -- | --------- |
| RT1 | O frontend deve ser implementado em Angular |
| RT2 | O backend principal deve ser implementado em Node.js |
| RT3 | A solução deve operar como aplicação web responsiva |
| RT4 | Upload e análise de áudio devem ocorrer em fluxo assíncrono |
| RT5 | O player deve expor controles mínimos para preservar a lógica de rádio |
| RT6 | O sistema precisa armazenar e servir arquivos de áudio e imagens de clientes |
| RT7 | O produto deve suportar expansão modular sem reescrita do núcleo |

---

## 3. Visão Geral da Arquitetura

### 3.1 Estilo Arquitetural

A arquitetura adota o estilo **cliente-servidor com serviços especializados**, separando:

1. **Frontend Angular (SPA)** para experiência administrativa e player;
2. **API Node.js** para autenticação, domínio de negócio e exposição de recursos;
3. **Workers Node.js** para processamento assíncrono de áudio e tarefas agendadas;
4. **Banco relacional** para dados transacionais e relacionais;
5. **Fila de tarefas** para upload, análise, publicação e automações;
6. **Object storage** para arquivos de áudio, capas, logos e artefatos derivados.

Essa separação reduz acoplamento, preserva a responsividade da interface e permite escalar componentes críticos conforme o uso.

---

### 3.2 Stack Tecnológica Definida

| Camada | Stack escolhida | Justificativa técnica |
| ------ | --------------- | --------------------- |
| Frontend Web | Angular | Atende à diretriz do projeto, oferece organização modular, roteamento robusto e boa base para dashboards e painéis complexos |
| Backend API | Node.js | Atende à diretriz do projeto, favorece produtividade, integração com APIs web, filas e comunicação em tempo real |
| Banco de Dados | PostgreSQL | Banco relacional robusto para clientes, playlists, programação, rastreabilidade e integridade transacional |
| Fila / Cache | Redis | Baixa latência para filas, estados transitórios e coordenação de jobs |
| Orquestração de Filas | BullMQ ou equivalente em Node.js | Boa aderência ao ecossistema Node.js para processamento assíncrono e jobs recorrentes |
| Armazenamento de Arquivos | Object storage compatível com S3 | Adequado para grandes arquivos de áudio, logos e ativos estáticos |
| Análise e Tratamento de Áudio | FFmpeg e bibliotecas de análise integradas ao ecossistema Node.js | Permite normalização, transcodificação e extração de metadados em pipeline assíncrono |
| Comunicação em tempo real | SSE e/ou WebSocket | Atualização de dashboard, fila e estado do player sem polling excessivo |

---

### 3.3 Visão de Componentes

| Camada | Componente | Responsabilidade principal |
| ------ | ---------- | -------------------------- |
| Frontend | Portal Administrativo | Dashboard, clientes, catálogo, upload, playlists, planos e monitoramento |
| Frontend | Player Web | Reprodução controlada, visualização do que está tocando e ações mínimas |
| Backend | Serviço de Autenticação | Login, sessão, autorização e controle de acesso |
| Backend | Serviço de Clientes | Cadastro, briefing, horários, branding e contexto do cliente |
| Backend | Serviço de Catálogo Musical | Cadastro de músicas, tags, status de curadoria e disponibilidade |
| Backend | Serviço de Upload | Recepção de arquivos, validação inicial e criação de jobs |
| Backend | Serviço de Playlists | Montagem, edição, publicação e versionamento de playlists |
| Backend | Serviço de Programação | Geração semanal, agenda por horário e playlists extras |
| Backend | Serviço de Execução | Estado do player, música atual, transições e rastreabilidade |
| Backend | Serviço Comercial | Planos, cobranças e indicadores de receita quando habilitados |
| Worker | Processador de Áudio | Análise de arquivo, extração de metadados, transcodificação e atualização de status |
| Worker | Gerador Semanal | Criação e regeneração de programação por cliente |
| Dados | PostgreSQL | Persistência transacional |
| Dados | Redis | Filas, locks, cache e jobs |
| Dados | Object storage | Persistência de arquivos binários |

---

### 3.4 Fluxo Macro de Requisição

1. Usuário acessa o frontend Angular;
2. Frontend autentica na API Node.js;
3. API valida sessão e regras de acesso;
4. Em operações transacionais, a API grava ou consulta dados no PostgreSQL;
5. Em operações pesadas, a API cria jobs em fila no Redis/BullMQ;
6. Workers processam jobs e atualizam estados no banco;
7. Frontend recebe atualizações por SSE/WebSocket ou polling controlado;
8. Eventos críticos são registrados em logs e trilhas de atividade.

---

## 4. Arquitetura Lógica e Módulos

### 4.1 Módulos Funcionais do MVP

| Módulo | Requisitos DRP relacionados | Observações |
| ------ | --------------------------- | ----------- |
| Autenticação | RF001 | Base para acesso administrativo |
| Gestão de Clientes | RF002, RF003, RF004, RF032, RF035 | Inclui briefing, horários e branding |
| Upload de Áudio | RF005, RF006, RF007 | Porta de entrada da biblioteca musical |
| Curadoria Musical | RF008, RF009, RF010, RF036 | Complementa automação com validação humana |
| Catálogo Musical | RF011, RF012, RF013 | Biblioteca única e pesquisável |
| Gestão de Playlists | RF014, RF020, RF021, RF022, RF023 | Edição manual e publicação |
| Programação Semanal | RF015, RF016, RF017, RF018, RF019 | Orquestra horários, geração e regeneração |
| Dashboard Operacional | RF024, RF025, RF026 | Visão de operação e monitoramento |
| Player do Cliente | RF027, RF028, RF029, RF030, RF031 | Interface final de reprodução |
| Comercial | RF033, RF034 | Módulo habilitado conforme maturidade operacional |

---

### 4.2 Estrutura Lógica Recomendada do Backend Node.js

| Camada | Responsabilidade |
| ------ | ---------------- |
| Presentation | Endpoints REST, autenticação de entrada, serialização e contratos |
| Application | Casos de uso, orquestração, políticas de negócio e transações |
| Domain | Entidades, regras centrais, serviços de domínio e invariantes |
| Infrastructure | Persistência, filas, storage, integração com FFmpeg e serviços externos |

---

### 4.3 Estrutura Lógica Recomendada do Frontend Angular

| Área | Responsabilidade |
| ---- | ---------------- |
| Core | Serviços globais, autenticação, interceptors, guards e configuração |
| Shared | Componentes reutilizáveis, pipes, directives e tokens visuais |
| Features/Admin | Dashboard, clientes, upload, biblioteca, playlists, planos |
| Features/Player | Player do cliente final e telas de exibição |
| State | Store local por feature ou solução centralizada conforme complexidade |

---

### 4.4 Regras de Encapsulamento

- Regras críticas de negócio ficam no backend;
- Frontend valida experiência e consistência básica, mas não substitui validação server-side;
- Jobs assíncronos não devem depender do estado da sessão do usuário;
- Serviços devem ser desacoplados por domínio e integrados por contratos claros;
- Arquivos binários não devem ser persistidos no banco relacional.

---

## 5. Arquitetura de Dados

### 5.1 Modelo Conceitual de Entidades

| Entidade | Relacionamentos principais | Regras de integridade |
| -------- | -------------------------- | --------------------- |
| Usuário | 1:N com uploads, playlists e logs | Usuário ativo para autenticação |
| Cliente | 1:1 ou 1:N com perfil musical, 1:N com playlists e programações | Nome e contexto obrigatórios |
| Perfil Musical | N:1 com cliente | Deve refletir briefing válido |
| Música | N:N com tags, N:N com playlists | Só utilizável após confirmação |
| UploadProcess | N:1 com música e usuário | Mantém histórico de estados |
| Tag | N:N com músicas | Reutilizável e não dependente de pasta |
| Playlist | N:1 com cliente, N:N com músicas | Deve possuir versão e status |
| Programação Semanal | N:1 com cliente, 1:N com blocos/playlist slots | Semana e cliente obrigatórios |
| Execução | N:1 com cliente e música atual | Mantém estado atual do player |
| Plano / Cobrança | N:1 com cliente | Opcional conforme módulo comercial |
| Log de Atividade | N:1 com usuário e/ou cliente | Imutável para auditoria |

---

### 5.2 Estratégia de Persistência

| Tipo de dado | Tecnologia | Diretriz |
| ------------ | ---------- | -------- |
| Dados transacionais | PostgreSQL | Fonte principal de verdade |
| Estado transitório de jobs | Redis | Estados rápidos, locks e filas |
| Arquivos de áudio e imagens | Object storage | Armazenamento binário e distribuição |
| Logs estruturados | Banco + agregador de logs | Consultas operacionais e suporte técnico |

---

### 5.3 Política de Consistência e Transações

| Cenário | Estratégia técnica |
| ------- | ------------------ |
| Cadastro de cliente com briefing | Transação única para garantir dados mínimos consistentes |
| Registro de upload | Persistir metadados do arquivo antes de enfileirar job |
| Confirmação de música | Atualização transacional do estado da faixa e sua disponibilidade |
| Publicação de playlist | Versionar publicação para permitir auditoria e rollback lógico |
| Geração semanal | Criar nova versão antes de substituir semana ativa |

---

### 5.4 Retenção e Backup

| Item | Diretriz |
| ---- | -------- |
| Dados operacionais | Retenção integral no MVP para rastreabilidade |
| Arquivos de áudio | Retenção conforme política do produto e custo operacional |
| Backup do PostgreSQL | Rotina automática diária |
| RPO alvo | Até 24 horas |
| RTO alvo | Até 8 horas para recuperação inicial |

---

## 6. Processamento de Áudio e Geração Semanal

### 6.1 Pipeline de Upload e Processamento

1. Usuário envia o arquivo pela interface Angular;
2. API valida extensão, tamanho, usuário e cliente relacionado quando aplicável;
3. Arquivo é salvo em object storage;
4. Um job é criado na fila de processamento;
5. Worker baixa o arquivo e executa análise/transcodificação;
6. Sistema extrai metadados como BPM, Key, energia e LUFS quando possível;
7. Status da música é atualizado no PostgreSQL;
8. Música fica disponível para confirmação manual;
9. Após confirmação, passa ao catálogo utilizável.

---

### 6.2 Estados Recomendados para o Ciclo da Música

| Estado | Significado |
| ------ | ----------- |
| `uploaded` | Arquivo recebido e persistido |
| `queued` | Job criado e aguardando processamento |
| `processing` | Worker executando análise |
| `failed` | Processamento com erro identificado |
| `processed` | Metadados extraídos e item pronto para revisão |
| `confirmed` | Curadoria validada e música liberada para playlists |
| `archived` | Música retirada do uso ativo |

---

### 6.3 Estratégia de Geração Semanal

| Aspecto | Diretriz |
| ------- | -------- |
| Janela de execução | Madrugada, em horário de menor uso |
| Unidade de geração | Semana por cliente |
| Restrições mínimas | Não repetir a mesma música no mesmo dia; respeitar horário, tags e perfil |
| Intervenção manual | Curador pode editar antes da publicação |
| Versionamento | Cada geração deve ser armazenada como versão audível/auditável |

---

### 6.4 Estratégia de Execução do Player

| Aspecto | Diretriz |
| ------- | -------- |
| Fonte da programação | Semana publicada do cliente |
| Tipo de interface | Player web minimalista |
| Atualização de estado | SSE/WebSocket para agora tocando e eventos |
| Recuperação | Refresh simples, reidratação de estado e retomada da programação vigente |
| Limitação funcional | Sem edição da curadoria pela interface do cliente final |

---

## 7. Arquitetura de Segurança

### 7.1 Controles de Segurança do MVP

| Controle | Aplicação no Personal Sound |
| -------- | --------------------------- |
| Autenticação obrigatória | Área administrativa protegida por login |
| Armazenamento seguro de senha | Hash forte com salt |
| Sessão protegida | Tokens com expiração, renovação controlada e logout |
| Tráfego seguro | HTTPS obrigatório |
| Validação de entrada | Validação em backend para payload, parâmetros e uploads |
| Proteção de arquivos | URLs assinadas ou mediação backend para ativos sensíveis |
| Trilha de auditoria | Registro de logins, erros, publicações e mudanças críticas |

---

### 7.2 Controle de Acesso

No MVP, recomenda-se um modelo inicial com perfis administrativos e perfil restrito de player, mesmo que a granularidade interna amadureça ao longo do desenvolvimento.

Diretrizes:

- Rotas administrativas protegidas por autenticação;
- Permissões organizadas por módulo para facilitar evolução;
- Player do cliente desacoplado das permissões da área administrativa;
- Estrutura preparada para RBAC mais detalhado em fases futuras.

---

## 8. Requisitos Não Funcionais e Estratégias

| RNF do DRP | Meta | Estratégia arquitetural |
| ---------- | ---- | ----------------------- |
| RNF001 Usabilidade | Fluxos claros e diretos | Angular com design system consistente e feedback imediato |
| RNF002 Responsividade | Desktop e tablet prioritários | Layout adaptativo por módulos e player simplificado |
| RNF003 Performance de interface | Navegação fluida | Lazy loading, paginação e cache local controlado |
| RNF004 Processamento assíncrono | Interface não bloqueante | Filas com workers dedicados e atualização por eventos |
| RNF005 Observabilidade | Rastreamento de operações | Logs estruturados, IDs de correlação e trilhas de atividade |
| RNF006 Segurança | Acesso controlado | Autenticação, hashing e proteção de rotas |
| RNF007 Proteção de dados | Tráfego seguro | HTTPS, segregação de segredos e políticas de sessão |
| RNF008 Escalabilidade operacional | Crescimento sem reescrita | Separação entre API, workers, fila e storage |
| RNF009 Disponibilidade | Operação comercial estável | Ambientes separados, monitoramento e backup |
| RNF010 Compatibilidade | Navegadores modernos | Testes nos browsers-alvo da operação |
| RNF011 Identidade visual | Aderência à marca | Tema dark premium e branding configurável por cliente |
| RNF012 Rastreabilidade | Auditoria clara | Versionamento de playlists, estados de jobs e logs de reprodução |

---

## 9. Infraestrutura, Deploy e Operação

### 9.1 Ambientes

| Ambiente | Objetivo | Requisitos mínimos |
| -------- | -------- | ------------------ |
| Desenvolvimento | Construção e testes locais | PostgreSQL, Redis, storage local ou remoto e variáveis de ambiente |
| Homologação | Validação de fluxos com clientes-modelo | Base isolada, arquivos de teste e observabilidade habilitada |
| Produção | Operação real | HTTPS, backups, monitoramento, storage e workers dedicados |

---

### 9.2 Estratégia de Deploy

| Etapa | Diretriz |
| ----- | -------- |
| Build frontend | Geração de artefato Angular otimizado |
| Build backend | Empacotamento da API Node.js e workers |
| Migrações | Execução versionada antes da ativação da release |
| Publicação | Deploy coordenado entre API, workers e frontend |
| Validação pós-deploy | Smoke tests de login, upload, catálogo, geração e player |

---

### 9.3 Gestão de Configuração

- Configurações sensíveis via variáveis de ambiente;
- Chaves e segredos fora do repositório;
- URLs, buckets e credenciais separados por ambiente;
- Flags de funcionalidade para módulos em evolução, como comercial e onboarding conversacional.

---

## 10. Observabilidade e Suporte

### 10.1 Logs e Auditoria

| Evento | Nível | Finalidade |
| ------ | ----- | ---------- |
| Login com sucesso/falha | Segurança | Auditoria de acesso |
| Upload recebido | Operacional | Rastreabilidade do pipeline |
| Erro de processamento | Técnico/Negócio | Diagnóstico e suporte |
| Confirmação de música | Negócio | Governança de curadoria |
| Publicação de playlist | Negócio | Controle de versão operacional |
| Mudança no player / execução | Operacional | Ver o que está tocando e investigar incidentes |

---

### 10.2 Monitoramento Operacional

| Indicador | Objetivo |
| --------- | -------- |
| Tamanho da fila de processamento | Identificar gargalos de upload |
| Tempo médio de processamento por faixa | Medir eficiência do pipeline |
| Taxa de falha de upload/processamento | Identificar qualidade da entrada ou problemas técnicos |
| Tempo de resposta das APIs principais | Garantir experiência aceitável |
| Disponibilidade do player | Confirmar aderência operacional |
| Sucesso da geração semanal | Verificar automação e cobertura dos clientes |

---

## 11. Riscos Técnicos e Mitigações

| ID | Risco técnico | Probabilidade | Impacto | Mitigação |
| -- | ------------- | ------------- | ------- | --------- |
| RAT01 | Pipeline de áudio consumir recursos acima do previsto | Alta | Alto | Separar workers, limitar concorrência e medir custo por job |
| RAT02 | Consultas de catálogo e playlists degradarem com crescimento | Média | Alto | Índices, paginação, filtros eficientes e cache pontual |
| RAT03 | Inconsistência entre semana publicada e edição manual | Média | Alto | Versionamento explícito e regras claras de publicação |
| RAT04 | Falha no armazenamento de arquivos grandes | Média | Alto | Object storage confiável, retentativa e validação de checksum quando aplicável |
| RAT05 | Complexidade excessiva no player em ambiente web | Média | Médio | Escopo reduzido, reconexão simples e foco em poucos controles |
| RAT06 | Dependência alta de curadoria manual | Média | Médio/Alto | Ferramentas em lote, filtros e melhoria progressiva do pipeline |

---

## 12. Roadmap de Evolução Técnica

| Fase | Evolução arquitetural prevista | Ganho esperado |
| ---- | ------------------------------ | -------------- |
| Pós-MVP 1 | RBAC mais granular por módulo e cliente | Mais segurança e governança operacional |
| Pós-MVP 2 | Integração conversacional de onboarding e briefing | Melhor captura de perfil musical |
| Pós-MVP 3 | Motor de recomendação e alertas de contexto | Curadoria mais inteligente |
| Pós-MVP 4 | Integração financeira automatizada | Menor trabalho administrativo |
| Pós-MVP 5 | Aprimoramento de análise musical e escala de catálogo | Melhor qualidade de automação |

---

## 13. Aprovação do Documento

| Papel | Nome | Data | Assinatura |
| ----- | ---- | ---- | ---------- |
| Autor | Guilherme Brogio | 19/05/2026 | |
| Cliente / Produto | | | |
| Responsável Técnico | | | |
