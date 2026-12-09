# SPEC SHEET — Plataforma SaaS para empresas de limpeza de fossas

**Versão:** 1.0 — Especificação inicial  
**Data:** 09/12/2026  
**Status:** Requisitos consolidados — pronta para planejamento técnico  
**Produto:** Sistema de gestão operacional, agendamento e acompanhamento de serviços para empresas de limpeza de fossas.

---

# 1. Visão geral do produto

## 1.1. Objetivo

Desenvolver uma plataforma web para auxiliar empresas de limpeza de fossas na organização de suas operações, permitindo gerenciar clientes, funcionários, veículos, serviços, agendamentos, recorrências e notificações.

O sistema deverá centralizar as informações operacionais e facilitar a comunicação entre administradores e equipes de campo.

O produto será desenvolvido desde o início como um **SaaS multi-tenant**, permitindo que diversas empresas utilizem a mesma plataforma sem compartilhar dados entre si.

## 1.2. Público-alvo

Empresas prestadoras de serviços de limpeza de fossas, com operações que envolvam:

- Atendimento a clientes residenciais e empresariais.
- Agendamentos avulsos e recorrentes.
- Equipes com um ou vários funcionários.
- Utilização de caminhões e veículos operacionais.
- Controle de disponibilidade e deslocamento de equipes.
- Comunicação com clientes e funcionários.

## 1.3. Objetivos principais

1. Centralizar o cadastro de clientes e endereços.
2. Facilitar a criação e o gerenciamento de agendamentos.
3. Controlar a disponibilidade de funcionários e veículos.
4. Automatizar lembretes de atendimento.
5. Permitir o acompanhamento dos serviços em tempo real.
6. Preservar o histórico operacional.
7. Simplificar a comunicação entre funcionários e administradores.
8. Oferecer uma arquitetura preparada para comercialização como SaaS.

---

# 2. Modelo de negócio e arquitetura SaaS

## 2.1. Modelo comercial

A plataforma utilizará inicialmente um modelo de assinatura única:

- Uma mensalidade fixa por empresa.
- Sem diferenciação de funcionalidades.
- Sem limites comerciais por quantidade de funcionários ou veículos.
- MVP gratuito durante a fase de validação.
- Estrutura de cobrança preparada, mas desativada inicialmente.

O sistema deverá permitir ativar futuramente a cobrança sem exigir uma reestruturação da arquitetura.

## 2.2. Multi-tenancy

Cada empresa cadastrada será uma organização independente (*tenant*).

Todas as informações operacionais deverão estar vinculadas a um identificador interno da organização (`tenant_id`).

Requisitos:

- Isolamento lógico de dados entre organizações.
- Identificadores UUID para entidades internas.
- CNPJ único globalmente para organizações.
- CPF/CNPJ de clientes únicos dentro de cada organização, não globalmente.
- Verificação de permissões em todas as operações da API.
- Proteção adicional por políticas de segurança no banco de dados, como Row Level Security.
- Tokens de integração, configurações e preferências isolados por organização.

Nenhuma empresa poderá consultar ou modificar dados pertencentes a outra organização.

## 2.3. Cadastro de organizações

O cadastro será self-service.

O primeiro usuário que criar uma organização será automaticamente seu administrador inicial.

Dados obrigatórios:

- Razão social.
- Nome fantasia.
- CNPJ.
- E-mail corporativo.
- Telefone/WhatsApp.
- Endereço completo.
- Nome do administrador.
- E-mail do administrador.

Validações:

- CNPJ matematicamente válido.
- Verificação da existência/regularidade por fonte apropriada.
- CNPJ único na plataforma.
- Confirmação do e-mail do administrador.
- Senha armazenada utilizando algoritmo seguro de hash.

O acesso operacional será liberado após as verificações necessárias.

## 2.4. Encerramento de organizações

O encerramento deverá permitir:

1. Solicitação de encerramento pelo administrador.
2. Exportação dos dados da empresa.
3. Desativação da organização.
4. Revogação de tokens e credenciais de integração.
5. Aplicação da política de retenção e descarte de dados.

A exclusão deverá respeitar obrigações legais de conservação e requisitos da LGPD.

## 2.5. Superadministrador

Existirá um painel administrativo separado dos ambientes das empresas.

Funcionalidades:

- Listar e consultar organizações.
- Visualizar status das contas.
- Suspender e reativar organizações.
- Consultar indicadores de utilização.
- Gerenciar planos e assinaturas futuras.
- Acompanhar métricas operacionais.
- Gerenciar chamados de suporte.
- Realizar acesso temporário ao ambiente de uma organização para suporte.

O acesso de suporte deverá:

- Exigir autorização de um administrador da organização.
- Possuir prazo de validade.
- Ter escopo de acesso definido.
- Identificar o superadministrador responsável.
- Registrar as ações realizadas na auditoria.

O superadministrador não deverá possuir acesso irrestrito e silencioso aos dados das empresas.

## 2.6. Suspensão de organizações

O superadministrador poderá escolher entre:

**Bloqueio total**
- Impede o acesso dos usuários.
- Mantém os dados armazenados.

**Bloqueio operacional**
- Permite consultar os dados.
- Impede criar, editar ou excluir registros.

A reativação deverá restaurar as permissões normais da organização.

---

# 3. Usuários e permissões

## 3.1. Perfis

O sistema terá dois perfis internos:

### Administrador

Permissões:

- Gerenciar informações da empresa.
- Cadastrar e gerenciar funcionários.
- Cadastrar e gerenciar clientes.
- Cadastrar e gerenciar veículos.
- Criar e editar agendamentos.
- Aprovar solicitações de reagendamento e cancelamento.
- Consultar todos os serviços da organização.
- Gerenciar notificações e integrações.
- Consultar históricos e auditorias.
- Gerenciar configurações operacionais.

Uma organização poderá possuir vários administradores.

### Funcionário

Permissões:

- Visualizar os serviços aos quais foi atribuído.
- Consultar informações necessárias para executar os atendimentos.
- Abrir o endereço no aplicativo de mapas.
- Iniciar, pausar, retomar e concluir serviços.
- Registrar observações finais.
- Coletar assinatura do cliente.
- Solicitar reagendamento.
- Solicitar cancelamento.
- Participar da comunicação interna do atendimento.

Funcionários não poderão:

- Criar agendamentos.
- Consultar a agenda geral.
- Visualizar serviços de outros funcionários sem atribuição.
- Gerenciar clientes, veículos ou outros funcionários.
- Alterar serviços concluídos.

## 3.2. Cadastro de funcionários

Campos:

- Nome completo.
- Telefone.
- E-mail.
- Senha.
- Perfil.
- Status: ativo ou inativo.

Cada funcionário poderá ter um veículo padrão.

O cadastro e o gerenciamento de funcionários serão exclusivos dos administradores.

## 3.3. Desativação e exclusão

Funcionários poderão ser desativados ou excluídos.

Ao excluir:

- O histórico de serviços será preservado.
- O nome e a identificação histórica do funcionário permanecerão disponíveis nos registros.
- Serviços futuros deverão ser identificados para reatribuição.
- Credenciais e acessos serão revogados.

## 3.4. Autenticação

Requisitos:

- Autenticação por e-mail e senha.
- Recuperação de acesso por e-mail ou SMS.
- Tokens e códigos temporários de uso único.
- Expiração de sessões.
- Hash seguro de senhas.
- 2FA opcional por TOTP.
- Arquitetura preparada para tornar o 2FA obrigatório para administradores.

## 3.5. Permissões e segurança

Todas as permissões deverão ser verificadas no backend.

A interface poderá ocultar funcionalidades não autorizadas, mas isso não substituirá a validação de permissões na API.

---

# 4. Gestão de clientes

## 4.1. Cadastro

O cadastro deverá contemplar:

- Tipo de cliente: Pessoa Física ou Pessoa Jurídica.
- Nome completo ou razão social.
- CPF ou CNPJ, conforme o tipo.
- WhatsApp.
- Observações.
- Um ou vários endereços.

O CPF/CNPJ será obrigatório e validado matematicamente.

A identificação será única dentro da organização.

## 4.2. Endereços

Um cliente poderá possuir diversos endereços.

Cada endereço poderá receber uma identificação, como:

- Matriz.
- Filial.
- Garagem.
- Residência.
- Outro.

Dados do endereço:

- CEP.
- Logradouro.
- Número.
- Complemento.
- Bairro.
- Cidade.
- Estado.
- Identificação do endereço.
- Observações de localização.

Cada endereço deverá possuir uma ação para abrir diretamente um aplicativo de mapas ou GPS.

## 4.3. Preservação histórica

Ao criar um agendamento, o sistema deverá armazenar uma cópia dos dados relevantes do endereço selecionado.

Alterações posteriores no cadastro do cliente não deverão modificar retroativamente os endereços dos serviços antigos.

## 4.4. Duplicidade

Ao cadastrar um cliente com CPF/CNPJ já existente na organização:

- Informar que o cadastro já existe.
- Oferecer a possibilidade de utilizar o cadastro existente.
- Não criar duplicidade automaticamente.

## 4.5. Importação

Permitir importação de arquivos Excel e CSV.

Fluxo:

1. Seleção do arquivo.
2. Identificação das colunas.
3. Pré-visualização.
4. Validação dos dados.
5. Identificação de duplicidades.
6. Decisão individual sobre cada duplicidade.
7. Confirmação da importação.
8. Relatório de registros importados, ignorados e rejeitados.

Para duplicidades, o administrador poderá:

- Ignorar.
- Atualizar o cadastro existente.
- Cadastrar um novo registro quando não houver conflito de identificador.

Erros deverão ser apresentados de forma clara, permitindo correção antes da conclusão.

## 4.6. Desativação e exclusão

Clientes poderão ser desativados para impedir novos agendamentos.

A exclusão definitiva somente será permitida quando não houver vínculos históricos ou obrigações legais que exijam retenção.

---

# 5. Gestão de serviços e agendamentos

## 5.1. Tipos de serviço

O sistema terá um catálogo de serviços.

Cada serviço do catálogo deverá possuir:

- Nome.
- Descrição.
- Duração padrão.
- Status de disponibilidade.

O administrador poderá criar um serviço personalizado durante o agendamento.

Poderá optar por salvá-lo no catálogo para utilização futura.

## 5.2. Criação de agendamentos

Somente administradores poderão criar agendamentos.

Informações obrigatórias:

- Cliente.
- Endereço de atendimento.
- Tipo de serviço.
- Data.
- Horário de início.
- Duração.
- Funcionário responsável.

Informações opcionais:

- Funcionários participantes adicionais.
- Veículo.
- Observações.

A duração deverá ser preenchida automaticamente conforme o tipo de serviço, permitindo ajuste pelo administrador.

O horário previsto de término será calculado automaticamente.

## 5.3. Equipe do atendimento

Um serviço poderá possuir um ou vários funcionários.

Regras:

- Todo serviço terá um responsável principal.
- Poderá haver participantes adicionais.
- Um único funcionário poderá executar todo o atendimento.
- Todos os funcionários atribuídos poderão acessar o serviço.
- A verificação de disponibilidade considerará todos os funcionários envolvidos.

Para fins de alertas escalonados, o destinatário operacional será o responsável principal, além de todos os administradores.

## 5.4. Veículos

O veículo será opcional no agendamento.

Quando selecionado:

- Deverá estar ativo.
- Não poderá possuir conflito de utilização no mesmo período.
- Será associado ao histórico do atendimento.

O veículo padrão do funcionário poderá ser pré-selecionado.

O administrador poderá selecionar outro veículo.

## 5.5. Status

O sistema terá seis status principais:

1. Agendado.
2. Pendente de aprovação.
3. Confirmado.
4. Em andamento.
5. Concluído.
6. Cancelado.

A pausa será tratada como um estado operacional complementar de um serviço em andamento, não como um sétimo status principal.

## 5.6. Ciclo de execução

Fluxo principal:

**Agendado → Confirmado → Em andamento → Concluído**

Fluxos adicionais:

- Agendado → Cancelado.
- Confirmado → Cancelado.
- Confirmado → Pendente de aprovação, quando houver solicitação de reagendamento.
- Confirmado → Em andamento, quando iniciado pelo funcionário.

O sistema deverá controlar as transições válidas e impedir alterações incompatíveis.

## 5.7. Início e conclusão

Ao iniciar um atendimento:

- Atualizar status para Em andamento.
- Registrar data e horário reais.
- Identificar o funcionário responsável pela ação.

Ao concluir:

- Atualizar status para Concluído.
- Registrar data e horário reais.
- Permitir observações finais.
- Solicitar assinatura do cliente ou justificativa para sua ausência.

Horários previstos e reais deverão permanecer separados.

## 5.8. Pausa e retomada

Funcionários poderão pausar e retomar atendimentos.

O sistema registrará:

- Data e horário de cada pausa.
- Data e horário de cada retomada.
- Funcionário responsável pela ação.

Não será necessária justificativa para pausar.

O histórico permitirá calcular o tempo efetivo de execução, descontando as pausas.

## 5.9. Reagendamento

Funcionários poderão solicitar uma nova data.

O fluxo será:

1. Funcionário solicita alteração.
2. Serviço fica Pendente de aprovação.
3. Administradores recebem notificação.
4. Administrador aprova ou rejeita.
5. Em caso de aprovação, a nova data é efetivada.
6. Em caso de rejeição, a data original é mantida.

Registrar solicitante, responsável pela decisão, data e justificativa.

## 5.10. Cancelamento

Administradores poderão cancelar diretamente.

Funcionários poderão solicitar cancelamento.

A solicitação ficará pendente até decisão administrativa.

Registrar:

- Solicitante.
- Responsável pela aprovação ou rejeição.
- Data.
- Justificativa.

Quando efetivado, o cancelamento deverá invalidar alertas futuros, preservando o histórico do atendimento.

## 5.11. Edição após confirmação

Administradores poderão editar qualquer campo de um agendamento confirmado.

Inclui:

- Cliente.
- Endereço.
- Tipo de serviço.
- Data e horário.
- Duração.
- Funcionários.
- Veículo.
- Observações.

Toda alteração deverá ser registrada na auditoria, incluindo valores anteriores e novos.

Quando uma alteração afetar a programação, os conflitos e alertas deverão ser recalculados.

## 5.12. Edição após conclusão

Somente administradores poderão reabrir ou corrigir serviços concluídos.

A reabertura deverá preservar o histórico da conclusão anterior.

Funcionários não poderão alterar atendimentos concluídos.

## 5.13. Recorrência

O sistema permitirá configurar serviços recorrentes com intervalos definidos.

Ao concluir uma ocorrência:

1. Calcular a próxima data com base na data originalmente planejada.
2. Apresentar a sugestão ao administrador.
3. Permitir ajuste da data.
4. Aguardar confirmação administrativa.
5. Criar a nova ocorrência após confirmação.

A conclusão atrasada não deverá deslocar automaticamente toda a programação recorrente.

Alertas da próxima ocorrência somente serão criados após sua confirmação.

O administrador receberá aviso enquanto a próxima ocorrência aguarda confirmação.

---

# 6. Agenda e disponibilidade

## 6.1. Visualização administrativa

A agenda terá:

- Visualização mensal.
- Visualização semanal.
- Visualização diária.
- Lista cronológica.

Filtros:

- Período.
- Cliente.
- Funcionário.
- Status.
- Veículo.
- Tipo de serviço.

## 6.2. Visualização do funcionário

O funcionário visualizará somente os serviços nos quais estiver atribuído.

A tela inicial deverá priorizar:

- Serviços do dia.
- Cliente.
- Endereço.
- Horário.
- Duração.
- Status.
- Veículo, quando associado.
- Equipe.
- Ações de iniciar, pausar, retomar e concluir.

## 6.3. Conflitos de funcionários

O sistema verificará sobreposição entre início e término dos serviços.

Regras:

- Com mais de um funcionário na empresa, exibir avisos sobre conflitos de disponibilidade.
- Com apenas um funcionário, não exibir o alerta específico de conflito de funcionário.
- Conflitos deverão considerar todos os participantes do atendimento.
- O administrador poderá prosseguir excepcionalmente após receber o aviso.

## 6.4. Conflitos de veículos

A disponibilidade dos veículos será verificada independentemente da disponibilidade dos funcionários.

Não será permitido associar o mesmo veículo a dois serviços com horários sobrepostos, salvo se houver uma regra administrativa de exceção explicitamente definida no futuro.

## 6.5. Horário de funcionamento

A empresa poderá configurar:

- Dias de funcionamento.
- Horários de início e término.
- Intervalos.
- Folgas.
- Feriados.
- Exceções.

Agendamentos fora do expediente gerarão avisos.

O administrador poderá autorizar exceções.

## 6.6. Disponibilidade individual

Funcionários herdarão o expediente da empresa por padrão.

Administradores poderão registrar:

- Férias.
- Folgas.
- Afastamentos.
- Indisponibilidades pontuais.
- Indisponibilidades recorrentes, como folgas semanais.

O sistema deverá considerar esses períodos na verificação de conflitos.

O administrador poderá autorizar excepcionalmente um agendamento durante uma indisponibilidade, mediante aviso.

## 6.7. Fuso horário

O fuso horário será definido automaticamente com base na localização da empresa.

- Armazenamento interno em UTC.
- Apresentação no fuso da organização.
- Tratamento automático de horário de verão quando aplicável.

---

# 7. Gestão de veículos

## 7.1. Cadastro

Campos:

- Placa — obrigatória.
- Fabricante/modelo — obrigatório.
- Ano — obrigatório.
- Capacidade do tanque em litros — opcional.
- Status — obrigatório.
- Observações — opcionais.

Não haverá campo separado para nome ou código do caminhão.

## 7.2. Status

- Ativo.
- Em manutenção.
- Inativo.

A placa será o identificador principal dentro da organização.

## 7.3. Regras

- Funcionários poderão possuir um veículo padrão.
- O administrador poderá escolher outro veículo.
- Veículos poderão ser compartilhados entre funcionários, desde que não haja conflito.
- Veículos em manutenção ou inativos não poderão ser utilizados em novos agendamentos.
- Veículos poderão ser desativados sem perda do histórico.
- Exclusão definitiva somente será permitida quando não houver vínculos históricos ou obrigações de retenção.

---

# 8. Comprovante de execução

## 8.1. Registro de conclusão

Ao concluir um serviço, o funcionário poderá registrar:

- Observações finais.
- Assinatura do cliente diretamente na tela.
- Data e horário automáticos.
- Identificação do funcionário responsável.

Não haverá anexos fotográficos no MVP.

## 8.2. Assinatura

A assinatura será opcional.

Se o cliente não assinar, será obrigatório registrar uma justificativa.

O sistema deverá preservar:

- Registro da assinatura, quando coletada.
- Justificativa, quando ausente.
- Identificação do funcionário.
- Data e horário.
- Identificação do atendimento.

A assinatura deverá ser armazenada de forma privada e protegida.

A assinatura desenhada na tela deverá ser tratada como evidência eletrônica do atendimento, sem presumir que constitua, por si só, uma assinatura digital qualificada.

---

# 9. Comunicação interna

Cada atendimento terá uma área de comentários.

Funcionalidades:

- Enviar mensagens vinculadas ao atendimento.
- Identificar autor e horário.
- Preservar histórico.
- Notificar os participantes autorizados sobre novas mensagens.
- Permitir consulta pelo administrador.

O acesso será limitado aos administradores e funcionários atribuídos ao serviço.

Não haverá chat global independente de atendimento no MVP.

---

# 10. Notificações e alertas

## 10.1. Alertas escalonados

A empresa poderá configurar intervalos de antecedência para alertas.

Valores iniciais sugeridos:

- 7 dias.
- 3 dias.
- 1 dia.

Os intervalos serão configuráveis globalmente por organização e aplicados aos serviços elegíveis.

## 10.2. Destinatários

Os alertas serão enviados para:

- Funcionário responsável pelo serviço.
- Todos os administradores da organização.

Funcionários não envolvidos não receberão alertas daquele atendimento.

## 10.3. Canais

Canais configuráveis por organização:

- Web Push.
- WhatsApp.

A empresa poderá habilitar ou desabilitar cada canal.

Quando uma integração estiver desativada ou indisponível, o sistema deverá indicar sua condição.

## 10.4. Push

Implementação inicial por Web Push no PWA.

Requisitos:

- Permissão do navegador.
- Registro das inscrições por dispositivo.
- Possibilidade de múltiplos dispositivos por usuário.
- Revogação de inscrições inválidas.
- Preparação para futura integração com push nativo.

## 10.5. WhatsApp

Integração pela API oficial Meta Cloud API.

Cada empresa utilizará sua própria conta WhatsApp Business.

O administrador iniciará a conexão por fluxo oficial guiado.

Requisitos:

- Conexão e desconexão.
- Exibição do status.
- Tokens protegidos.
- Isolamento por organização.
- Uso de templates aprovados quando exigido.
- Registro dos resultados de envio.

Cada empresa será responsável pelo pagamento diretamente à Meta.

## 10.6. Falhas

Cada notificação terá até três tentativas, com intervalos progressivos.

Após a terceira falha:

- Marcar como não enviada.
- Registrar motivo.
- Registrar canal e tentativas.
- Informar os administradores.

Falha em um canal não deverá impedir o envio por outro.

O sistema deverá distinguir envio solicitado, aceitação pela API e entrega confirmada quando o provedor disponibilizar essa informação.

## 10.7. Notificações internas

Todos os seguintes eventos gerarão notificações internas:

- Novo agendamento.
- Solicitação de reagendamento.
- Solicitação de cancelamento.
- Serviço iniciado.
- Serviço concluído.
- Falha no envio de notificações.
- Funcionário cadastrado.
- Funcionário desativado ou excluído.
- Veículo colocado em manutenção.
- Veículo desativado.

Administradores poderão definir quais eventos também geram Push.

## 10.8. Preferências individuais

Modelo híbrido:

- Administradores definem categorias obrigatórias.
- Cada usuário personaliza categorias não obrigatórias.
- Preferências individuais não poderão substituir regras de destinatários dos alertas operacionais.

## 10.9. Processamento

Um worker independente será responsável por:

- Buscar notificações pendentes.
- Verificar horário de envio.
- Processar os canais habilitados.
- Executar tentativas.
- Atualizar status.
- Evitar envios duplicados.

Deverá utilizar mecanismos de idempotência.

---

# 11. Dashboard administrativo

A página inicial do administrador terá:

1. Serviços agendados para hoje.
2. Serviços em andamento.
3. Serviços concluídos no dia.
4. Próximos atendimentos.
5. Solicitações pendentes de aprovação.
6. Funcionários disponíveis, ocupados ou indisponíveis.
7. Alertas e notificações recentes.
8. Atalhos para clientes, funcionários, veículos e agendamentos.

Os indicadores deverão ser atualizados conforme as alterações operacionais.

Relatórios avançados e análises históricas detalhadas ficam fora do MVP.

# 12. Busca global

O sistema possuirá uma barra de pesquisa global com filtros avançados.

Deverá permitir localizar:

- Clientes por nome, CPF/CNPJ e telefone.
- Serviços por cliente, período, status e tipo.
- Funcionários por nome e status.
- Veículos por placa, modelo e status.

Os filtros deverão ser combináveis.

Os resultados deverão respeitar as permissões de cada perfil.

---

# 13. Onboarding interativo

O primeiro acesso de uma nova organização contará com um onboarding interativo.

O onboarding deverá conduzir o administrador pelas próprias páginas do sistema, apresentando as funcionalidades no contexto em que serão utilizadas.

Etapas sugeridas:

1. Configuração da empresa.
2. Cadastro de funcionários.
3. Cadastro de veículos.
4. Configuração de horários de funcionamento.
5. Cadastro de serviços.
6. Cadastro ou importação de clientes.
7. Configuração de notificações.
8. Criação do primeiro agendamento.

Requisitos:

- Indicador de progresso.
- Orientações contextuais.
- Possibilidade de pular etapas.
- Possibilidade de retomar posteriormente.
- Acesso normal ao sistema mesmo com onboarding incompleto.

---

# 14. Central de suporte

A plataforma terá uma central de suporte integrada.

Funcionalidades:

- Abrir chamados.
- Informar assunto.
- Descrever problema.
- Consultar status.
- Acompanhar respostas.
- Consultar histórico.

Cada chamado deverá identificar:

- Organização.
- Usuário solicitante.
- Data de abertura.
- Responsável pelo atendimento.
- Status.
- Histórico de interações.

Anexos não serão necessários no MVP.

---

# 15. LGPD, privacidade e auditoria

## 15.1. Privacidade

A plataforma deverá oferecer:

- Política de privacidade.
- Termos de uso.
- Gestão de consentimentos quando aplicável.
- Exportação de dados.
- Solicitações de exclusão.
- Políticas de retenção.
- Procedimentos para solicitações de titulares.

## 15.2. Auditoria

A trilha de auditoria será abrangente.

Deverá registrar:

- Criação, edição e exclusão de registros.
- Alterações em agendamentos.
- Alterações em clientes.
- Alterações em funcionários.
- Alterações em veículos.
- Alterações de permissões.
- Alterações de configurações.
- Alterações em integrações.
- Autenticações.
- Tentativas de acesso.
- Consultas a dados sensíveis.
- Ações do superadministrador.

Cada registro deverá conter, conforme aplicável:

- Usuário responsável.
- Organização.
- Data e horário.
- Operação realizada.
- Entidade afetada.
- Valores anteriores e novos, quando houver alteração.
- Resultado da operação.
- Origem técnica da ação, quando pertinente.

Os registros deverão ser protegidos contra alterações indevidas.

Não armazenar senhas, tokens ou outros segredos em logs.

---

# 16. Backups e recuperação

A infraestrutura deverá possuir:

- Backups automáticos frequentes.
- Retenção de cópias diárias e mensais.
- Armazenamento separado do banco principal.
- Controle de acesso aos backups.
- Procedimentos documentados de recuperação.
- Testes periódicos de restauração.

Durante o planejamento de infraestrutura, definir:

- RPO: perda máxima de dados aceitável.
- RTO: tempo máximo aceitável para recuperação.

A recuperação de uma organização específica deverá ser considerada na arquitetura, sem comprometer os dados das demais empresas.

---

# 17. Arquitetura técnica proposta

## 17.1. Frontend

**React + TypeScript**

Responsabilidades:

- Interface administrativa.
- Interface do funcionário.
- Agenda.
- Dashboard.
- Formulários.
- Onboarding.
- Notificações.
- PWA.

A interface deverá ser responsiva, priorizando o uso em computadores para administradores e dispositivos móveis para funcionários.

## 17.2. Backend

**Node.js + TypeScript + NestJS**

Responsabilidades:

- Autenticação.
- Autorização.
- Gestão de organizações.
- Regras de negócio.
- Agendamentos.
- Recorrências.
- Notificações.
- Integrações externas.
- Auditoria.
- API para frontend e futuro aplicativo mobile.

A arquitetura deverá separar módulos por domínio, evitando dependências excessivas entre funcionalidades.

## 17.3. Banco de dados

**PostgreSQL**

Entidades principais sugeridas:

- organizations
- users
- organization_members
- roles
- permissions
- customers
- customer_addresses
- employees
- vehicles
- service_types
- appointments
- appointment_employees
- appointment_events
- appointment_comments
- appointment_signatures
- recurrence_rules
- employee_unavailability
- business_hours
- notification_preferences
- notifications
- notification_attempts
- integrations
- audit_logs
- support_tickets
- support_ticket_messages
- subscriptions

Todas as entidades operacionais deverão possuir associação inequívoca com a organização correspondente.

## 17.4. Worker e filas

**Redis + BullMQ**, ou solução equivalente.

Responsabilidades:

- Processamento de alertas.
- Reenvio de notificações.
- Criação de ocorrências recorrentes após confirmação.
- Processamento de tarefas assíncronas.
- Operações periódicas.

O worker deverá ser executado separadamente da aplicação web.

Não depender exclusivamente de processos persistentes dentro de funções serverless para executar tarefas agendadas.

## 17.5. Infraestrutura sugerida

- Frontend: Vercel ou hospedagem equivalente.
- API: serviço de aplicação com execução confiável.
- Banco: PostgreSQL gerenciado, como Supabase.
- Filas: Redis gerenciado.
- Armazenamento privado: serviço de objetos para assinaturas e arquivos necessários.
- Monitoramento: logs centralizados e rastreamento de erros.

A escolha definitiva dos provedores deverá considerar custo, disponibilidade, limites operacionais e facilidade de expansão.

## 17.6. Segurança

Requisitos técnicos:

- HTTPS obrigatório.
- Hash de senhas com Argon2id ou equivalente.
- Proteção de tokens e segredos.
- Controle de acesso baseado em papéis.
- Isolamento por tenant.
- Validação de entradas.
- Proteção contra abuso de API.
- Rate limiting.
- Sessões e tokens com expiração.
- Políticas de backup e restauração.
- Auditoria de operações sensíveis.

## 17.7. Estratégia de conectividade

A aplicação será inicialmente online-first.

O PWA deverá permitir instalação e acesso rápido, mas operações que alterem agendamentos, assinaturas ou estados de serviços dependerão de conexão com o servidor.

O suporte a operações offline e sincronização será considerado em uma etapa futura.

---

# 18. Fora do escopo inicial

As seguintes funcionalidades não deverão atrasar o MVP:

- Aplicativo mobile nativo.
- Registro fotográfico de serviços.
- Controle de volume estimado de resíduos.
- Relatórios avançados.
- Integração com Google Calendar ou Outlook.
- Cobrança automática de assinaturas.
- Múltiplos planos comerciais.
- Central de suporte com anexos.
- Funcionamento operacional completo offline.
- Integrações adicionais com sistemas financeiros ou fiscais.

A arquitetura poderá ser preparada para futuras expansões sem implementar essas funcionalidades inicialmente.

---

# 19. Plano de implementação por etapas

A implementação deverá ser incremental. Cada etapa precisa entregar uma parte funcional e testável do produto.

## Etapa 0 — Fundação e planejamento técnico

**Objetivo:** preparar a estrutura do projeto e definir padrões técnicos.

Entregas:

- Repositório e estrutura inicial.
- Configuração de ambientes.
- Arquitetura frontend/backend.
- Banco de dados inicial.
- Estratégia multi-tenant.
- Padrões de autenticação.
- Padrões de auditoria.
- Pipeline de integração e entrega contínua.
- Estratégia de testes.
- Documentação da API.

**Critério de conclusão:** ambiente de desenvolvimento funcional, arquitetura documentada e isolamento de organizações validado em testes iniciais.

## Etapa 1 — SaaS, autenticação e organizações

**Objetivo:** permitir que empresas criem e administrem suas contas.

Entregas:

- Cadastro de organizações.
- Cadastro do administrador inicial.
- Validação de e-mail.
- Validação de CNPJ.
- Login e logout.
- Recuperação de senha.
- Gestão de sessão.
- 2FA opcional.
- Gestão de administradores e funcionários.
- Permissões básicas.
- Painel inicial administrativo.
- Estrutura de superadministrador.
- Suspensão de organizações.

**Critério de conclusão:** duas ou mais organizações conseguem utilizar a plataforma sem qualquer acesso cruzado aos respectivos dados.

## Etapa 2 — Cadastros operacionais

**Objetivo:** disponibilizar os cadastros necessários à operação.

Entregas:

- Cadastro de clientes.
- Cadastro de endereços.
- CPF/CNPJ e validações.
- Identificação de duplicidades.
- Desativação e exclusão controlada de clientes.
- Cadastro de veículos.
- Status dos veículos.
- Veículo padrão por funcionário.
- Cadastro de tipos de serviço.
- Configurações de horário de funcionamento.
- Cadastro de indisponibilidades de funcionários.
- Cadastro de indisponibilidades recorrentes.

**Critério de conclusão:** administradores conseguem cadastrar e organizar os recursos necessários à criação de serviços.

## Etapa 3 — Agenda e gestão de serviços

**Objetivo:** implementar o núcleo operacional do produto.

Entregas:

- Criação de agendamentos.
- Seleção de cliente e endereço.
- Seleção de tipo de serviço.
- Duração automática e editável.
- Seleção de responsável e participantes.
- Seleção opcional de veículo.
- Agenda mensal, semanal e diária.
- Lista cronológica.
- Filtros.
- Verificação de conflitos.
- Verificação de expediente.
- Verificação de indisponibilidade.
- Edição de agendamentos.
- Histórico de alterações.
- Cancelamento administrativo.
- Solicitações de cancelamento.
- Solicitações de reagendamento.
- Aprovação e rejeição de solicitações.

**Critério de conclusão:** o administrador consegue organizar integralmente a agenda e acompanhar os serviços atribuídos às equipes.

## Etapa 4 — Execução em campo

**Objetivo:** permitir que funcionários utilizem a plataforma durante os atendimentos.

Entregas:

- Painel simplificado do funcionário.
- Serviços do dia.
- Visualização de detalhes.
- Atalho para GPS.
- Iniciar serviço.
- Pausar serviço.
- Retomar serviço.
- Concluir serviço.
- Registro de horários reais.
- Observações finais.
- Assinatura do cliente.
- Justificativa de ausência da assinatura.
- Reabertura administrativa.
- Preservação do histórico de execução.

**Critério de conclusão:** um funcionário consegue acompanhar e finalizar um atendimento pelo celular, incluindo o registro de sua execução.

## Etapa 5 — Recorrência e notificações

**Objetivo:** automatizar a programação e a comunicação dos atendimentos.

Entregas:

- Regras de recorrência.
- Sugestão de próxima ocorrência.
- Confirmação administrativa.
- Cálculo pela data originalmente planejada.
- Configuração dos intervalos de alertas.
- Notificações internas.
- Preferências individuais.
- Web Push.
- Estrutura de integração WhatsApp.
- Worker de notificações.
- Retentativas.
- Idempotência.
- Registro de resultados de envio.
- Reagendamento com recálculo de alertas.

**Critério de conclusão:** alertas são gerados e processados de maneira confiável, sem duplicidade, respeitando destinatários e preferências.

## Etapa 6 — Dashboard, busca e comunicação

**Objetivo:** melhorar a visibilidade e a gestão cotidiana.

Entregas:

- Dashboard administrativo completo.
- Indicadores operacionais.
- Busca global.
- Filtros avançados.
- Notificações de eventos.
- Comentários por atendimento.
- Histórico de comunicação.
- Notificações de novas mensagens.
- Onboarding interativo pelas páginas do sistema.

**Critério de conclusão:** administradores conseguem acompanhar a operação por meio de uma visão centralizada e localizar rapidamente informações.

## Etapa 7 — Gestão SaaS e suporte

**Objetivo:** preparar a plataforma para operação comercial.

Entregas:

- Painel completo do superadministrador.
- Gestão de organizações.
- Suspensão configurável.
- Métricas de utilização.
- Gestão de planos.
- Estrutura de assinaturas.
- Acesso temporário para suporte.
- Central de chamados.
- Controle de autorização e auditoria de suporte.
- Preparação da estrutura de cobrança.

**Critério de conclusão:** o operador da plataforma consegue administrar organizações e atender solicitações sem comprometer o isolamento entre empresas.

## Etapa 8 — Segurança, estabilidade e lançamento

**Objetivo:** preparar a aplicação para utilização real por empresas participantes.

Entregas:

- Auditoria abrangente.
- Revisão de permissões.
- Testes de isolamento multi-tenant.
- Testes de segurança.
- Backups automáticos.
- Testes de restauração.
- Monitoramento de erros.
- Monitoramento dos workers.
- Otimização de consultas.
- Testes de carga.
- Testes de usabilidade mobile.
- Revisão de LGPD.
- Documentação de operação.
- Processo de suporte e recuperação.

**Critério de conclusão:** sistema validado em ambiente de produção, com mecanismos de segurança, monitoramento e recuperação testados.

---

# 20. Prioridade de desenvolvimento

A ordem de implementação recomendada é:

| Prioridade | Etapas | Resultado |
|---|---|---|
| P0 | 0 e 1 | Fundação SaaS e autenticação |
| P0 | 2 | Cadastros operacionais |
| P0 | 3 | Agenda e gestão de serviços |
| P0 | 4 | Execução dos atendimentos |
| P1 | 5 | Recorrência e notificações |
| P1 | 6 | Dashboard, busca e comunicação |
| P2 | 7 | Administração comercial do SaaS |
| P0 antes do lançamento | 8 | Segurança, estabilidade e lançamento |

P0 representa funcionalidades essenciais para o primeiro produto utilizável. P1 representa recursos importantes para completar a experiência. P2 representa evolução da operação comercial.

A segurança, o isolamento multi-tenant e os requisitos de privacidade não devem ser adiados: precisam ser implementados desde as primeiras etapas, ainda que sua validação completa ocorra na etapa final.

---

# 21. Critérios gerais de aceitação do produto

O produto será considerado apto para a primeira disponibilização quando:

1. Uma empresa puder criar sua própria organização.
2. Os dados de diferentes organizações permanecerem isolados.
3. Administradores puderem cadastrar funcionários, clientes e veículos.
4. Administradores puderem criar e gerenciar agendamentos.
5. O sistema verificar conflitos de funcionários e veículos.
6. Funcionários puderem visualizar somente os serviços atribuídos.
7. Funcionários puderem iniciar, pausar, retomar e concluir serviços.
8. A conclusão permitir observações e assinatura ou justificativa.
9. O histórico operacional for preservado.
10. Reagendamentos e cancelamentos respeitarem os fluxos de aprovação.
11. Recorrências dependerem de confirmação administrativa.
12. Notificações respeitarem destinatários, canais e preferências.
13. A plataforma possuir mecanismos de auditoria.
14. A plataforma possuir backups e procedimentos de recuperação testados.
15. O superadministrador conseguir gerenciar organizações sem acesso irrestrito e não auditado aos seus dados.

---

# 22. Diretriz final de desenvolvimento

O sistema deverá ser desenvolvido com foco em três pilares:

**1. Operação simples:** a interface precisa ser rápida e intuitiva, especialmente para funcionários que utilizam o sistema durante o trabalho em campo.

**2. Confiabilidade:** agendamentos, históricos, notificações e dados empresariais precisam ser preservados e consistentes.

**3. Escalabilidade SaaS:** a arquitetura deverá permitir a entrada de novas empresas sem comprometer isolamento, desempenho ou manutenção.

A prioridade não é construir todas as funcionalidades simultaneamente, mas entregar primeiro um núcleo operacional sólido: organizações, usuários, clientes, veículos, agendamentos e execução dos serviços.

As funcionalidades de automação, gestão comercial e expansão deverão ser construídas sobre essa fundação, evitando retrabalho arquitetural.