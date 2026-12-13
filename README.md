# CrossFit Tracker — Projeto 3 (Computação em Nuvem)

## 1. Introdução

Este projeto consiste na evolução da infraestrutura desenvolvida no Projeto 1 do CrossFit Tracker, uma aplicação para registro de treinos (WODs), acompanhamento de exercícios e controle de recordes pessoais (PRs) em CrossFit.

Nesta etapa, a infraestrutura anteriormente baseada em máquinas virtuais foi adaptada para uma arquitetura de containers, utilizando Docker e Kubernetes por meio do Minikube. Também foi implementado um pipeline de CI/CD com GitHub Actions para a execução automatizada de testes.

## 2. Objetivo

Implementar uma infraestrutura baseada em Kubernetes, contemplando:

- Três Pods de Front-End com balanceamento de carga;
- Um Pod de App Server;
- Um Pod de Banco de Dados MySQL;
- Ingress Controller baseado em NGINX;
- Sete testes unitários;
- Três testes de integração;
- Dois testes End-to-End (E2E);
- Pipeline automatizado utilizando GitHub Actions.

## 3. Arquitetura da Solução

A arquitetura mantém a separação entre as camadas da aplicação desenvolvida no Projeto 1, substituindo as máquinas virtuais por containers gerenciados pelo Kubernetes.

| Componente | Quantidade de Pods | Tecnologia |
|---|---:|---|
| Front-End Gateway | 3 | Node.js / Express |
| App Server / API | 1 | Node.js / Express |
| Banco de Dados | 1 | MySQL |

As requisições são recebidas pelo NGINX Ingress Controller e distribuídas entre as três réplicas do Front-End Gateway. O gateway encaminha as requisições ao App Server, responsável pela lógica de negócio e pela comunicação com o banco de dados.

O MySQL utiliza um Persistent Volume Claim (PVC), garantindo a persistência dos dados independentemente da recriação do Pod, desde que o volume seja preservado.

**Fluxo da aplicação:**

Cliente → NGINX Ingress → Front-End Gateway → App Server → MySQL.

## 4. Funcionalidades da Aplicação

Foram mantidas as cinco funcionalidades principais do Projeto 1.

| # | Funcionalidade | Endpoint |
|---|---|---|
| 1 | Cadastro de usuário | POST /api/users |
| 2 | Login do usuário | POST /api/auth/login |
| 3 | Registro de treino | POST /api/wods |
| 4 | Registro de exercício e recorde pessoal | POST /api/exercise-entries |
| 5 | Consulta do histórico | GET /api/users/:id/history |

## 5. Testes Automatizados

### 5.1 Testes Unitários

Foram implementados sete testes unitários responsáveis por verificar as funções de validação da aplicação:

- Aceitação de texto válido;
- Rejeição de texto vazio ou inválido;
- Aceitação de e-mail válido;
- Rejeição de e-mail inválido;
- Aceitação de peso positivo;
- Rejeição de peso inválido;
- Validação do formato de data.

### 5.2 Testes de Integração

Foram implementados três testes de integração para verificar a comunicação entre a API e o banco de dados MySQL:

- Cadastro e persistência de usuário;
- Login e validação de credenciais;
- Registro de exercício e atualização do recorde pessoal.

### 5.3 Testes End-to-End (E2E)

Foram implementados dois testes E2E para validar os fluxos completos do backend:

- Cadastro, login, registro de treino e consulta de histórico;
- Registro de treino, exercícios, detecção de recordes pessoais e consulta de histórico.

As requisições dos testes E2E passam pelo Front-End Gateway, App Server e banco de dados.

## 6. Pipeline CI/CD

O pipeline foi desenvolvido utilizando GitHub Actions e está configurado no arquivo `.github/workflows/ci.yml`.

O workflow é acionado automaticamente a cada push na branch main e a cada Pull Request direcionado à main.

Os testes são executados em runners hospedados pelo GitHub, utilizando Node.js e Docker Compose para a inicialização do ambiente de testes.

O pipeline contempla:

- Configuração do ambiente;
- Execução dos testes unitários;
- Inicialização dos containers da aplicação;
- Execução dos testes de integração;
- Execução dos testes E2E;
- Remoção do ambiente de testes.

O deployment no Minikube é realizado manualmente, conforme permitido na especificação do projeto.

## 7. Tecnologias Utilizadas

- Docker;
- Docker Compose;
- Kubernetes;
- Minikube;
- NGINX Ingress Controller;
- Node.js e Express;
- MySQL;
- React Native e Expo;
- Node.js Test Runner;
- Git e GitHub;
- GitHub Actions.

## 8. Resultados Obtidos

A infraestrutura foi implantada e validada localmente utilizando o Minikube.

| Validação | Resultado |
|---|---|
| Pods da aplicação em execução | 5/5 |
| Testes unitários aprovados | 7/7 |
| Testes de integração aprovados | 3/3 |
| Testes E2E aprovados | 2/2 |
| Pipeline GitHub Actions | Sucesso |
| Cadastro de usuário através do Ingress | Sucesso |
| Balanceamento de carga | Sucesso |

Para validar o balanceamento de carga, foram realizadas 15 requisições através do NGINX Ingress. Cada uma das três réplicas do Front-End Gateway respondeu a cinco requisições, demonstrando uma distribuição uniforme e o comportamento Round Robin durante o teste.

Também foi realizado um cadastro de usuário através do Ingress, comprovando a comunicação entre as camadas da aplicação e o banco de dados.

## 9. Execução do Projeto

As instruções completas para construção das imagens, implantação no Minikube, configuração do Ingress e execução dos testes estão disponíveis no arquivo [README-PROJETO3.md](README-PROJETO3.md).

## 10. Equipe

- Luiza Lopes
- Maria Manzini
- Rafael Ramos
