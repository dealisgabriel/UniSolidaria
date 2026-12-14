# UniSolidária

> Rede de apoio estudantil: monitorias gratuitas de matemática e programação e empréstimo de notebooks doados pela comunidade universitária.

Projeto final do **Programa Transforma Futuros**, desenvolvido com **MySQL**, **Java (Spring Boot)** e **ReactJS**.

---

## O problema

Muitos estudantes de cursos de tecnologia que vêm do ensino público chegam à graduação com uma base fraca em matemática. Disciplinas como Cálculo e Álgebra Linear têm altos índices de reprovação, o que leva ao atraso no curso e à evasão.

Além disso, nesses cursos o computador é essencial para estudar e programar. Quem não tem um próprio depende dos laboratórios, com horários limitados, e fica em desvantagem em relação aos colegas.

## A solução

O UniSolidária reúne duas frentes de apoio em uma única plataforma:

- **Monitorias:** horários de *Matemática Básica* e *Programação Básica* para apoiar as disciplinas com mais reprovação. O estudante se inscreve pelo site, e o sistema controla as vagas.
- **Notebooks solidários:** alunos e professores doam notebooks que estão parados. A coordenação avalia cada equipamento e empresta para estudantes que precisam, **priorizando quem cursou o ensino médio em escola pública e não tem computador próprio**.

## Objetivos de Desenvolvimento Sustentável (ONU)

| ODS | Como o projeto contribui |
|---|---|
| **ODS 4 — Educação de Qualidade** | As monitorias ajudam os estudantes a superar dificuldades de base e a permanecer no curso. |
| **ODS 10 — Redução das Desigualdades** | O empréstimo de notebooks, com prioridade para quem mais precisa, diminui a diferença de oportunidades entre os estudantes. |

## Público-alvo

Universitários **maiores de 18 anos** de cursos da área de tecnologia, especialmente quem cursou o ensino médio em escola pública e quem não tem computador próprio. Também alunos e professores que desejam doar um equipamento.

## Impacto esperado

- Redução da reprovação e da evasão nas disciplinas de matemática e programação
- Acesso a um computador para estudar e programar
- Reaproveitamento de notebooks parados
- Fortalecimento de uma rede de solidariedade dentro da universidade

---

## Funcionalidades

### Estudantes
- Cadastro e acesso pelo e-mail
- Visualização das monitorias por área, com vagas disponíveis
- Inscrição e cancelamento de inscrição nas monitorias
- Doação de notebooks ao projeto
- Pedido de empréstimo de notebook e acompanhamento do status
- Área pessoal com perfil (editar e excluir conta), monitorias e histórico de pedidos

### Coordenação
- Gerenciamento das monitorias (criar, listar, editar e excluir)
- Avaliação das doações e gerenciamento dos notebooks, com filtro por status
- Análise dos pedidos de empréstimo, **ordenados por prioridade**
- Aprovação (com escolha do notebook e do prazo), recusa e registro de devolução
- Aviso de devoluções atrasadas

### Regras de negócio
- Uma monitoria não aceita inscrições além do número de vagas
- O mesmo aluno não pode se inscrever duas vezes na mesma monitoria
- Cada aluno pode ter apenas um pedido pendente ou um empréstimo ativo por vez
- Todo notebook doado começa como **Em análise** até ser avaliado pela coordenação
- Ao aprovar um empréstimo, o notebook passa para **Emprestado**; ao registrar a devolução, volta para **Disponível** (operações transacionais)
- Notebooks com histórico de empréstimos não podem ser excluídos, apenas colocados em manutenção

---

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Banco de dados | MySQL 8 |
| Backend | Java 21, Spring Boot 4, Spring Web, Spring Data JPA, Maven |
| Frontend | React, Vite, React Router |

## Estrutura do projeto

```
UniSolidaria/
├── backend/                  # API REST em Java (Spring Boot)
│   └── src/main/java/com/projeto/UniSolidaria/
│       ├── controller/       # Rotas da API
│       ├── model/            # Entidades (tabelas) e enums
│       └── repository/       # Acesso ao banco de dados
├── frontend/                 # Interface em React
│   └── src/
│       ├── components/       # Componentes reutilizáveis
│       ├── contexts/         # Usuário logado (Context API)
│       ├── pages/            # Páginas do site
│       ├── services/         # Comunicação com a API
│       └── utils/            # Funções auxiliares
└── database/                 # Script de criação do banco
```

## Banco de dados

| Tabela | Descrição |
|---|---|
| `usuarios` | Alunos, professores e coordenação |
| `monitorias` | Horários de monitoria (área, dia, horário, local e vagas) |
| `inscricoes_monitoria` | Relaciona usuários e monitorias (N:N) |
| `laptops` | Notebooks doados ao projeto e seu status |
| `emprestimos` | Pedidos e empréstimos de notebooks |

## Rotas da API

<details>
<summary>Ver todas as rotas</summary>

### Usuários — `/usuarios`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/usuarios` | Lista os usuários |
| GET | `/usuarios/{id}` | Busca um usuário |
| GET | `/usuarios/buscar?email=` | Busca pelo e-mail (acesso ao sistema) |
| POST | `/usuarios` | Cadastra um usuário |
| PUT | `/usuarios/{id}` | Atualiza o perfil |
| DELETE | `/usuarios/{id}` | Exclui a conta |

### Monitorias — `/monitorias`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/monitorias` | Lista as monitorias |
| GET | `/monitorias/{id}` | Busca uma monitoria |
| POST | `/monitorias` | Cria uma monitoria |
| PUT | `/monitorias/{id}` | Atualiza uma monitoria |
| DELETE | `/monitorias/{id}` | Exclui uma monitoria |

### Inscrições — `/inscricoes`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/inscricoes` | Lista todas as inscrições |
| GET | `/inscricoes/usuario/{id}` | Inscrições de um usuário |
| GET | `/inscricoes/monitoria/{id}` | Inscritos de uma monitoria |
| POST | `/inscricoes` | Inscreve um usuário |
| DELETE | `/inscricoes/{id}` | Cancela uma inscrição |

### Laptops — `/laptops`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/laptops` | Lista os notebooks |
| GET | `/laptops/{id}` | Busca um notebook |
| POST | `/laptops` | Registra uma doação |
| PUT | `/laptops/{id}` | Atualiza dados e status |
| DELETE | `/laptops/{id}` | Exclui um notebook |

### Empréstimos — `/emprestimos`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/emprestimos` | Lista os empréstimos |
| GET | `/emprestimos/{id}` | Busca um empréstimo |
| GET | `/emprestimos/usuario/{id}` | Empréstimos de um usuário |
| POST | `/emprestimos` | Faz um pedido |
| PUT | `/emprestimos/{id}` | Edita o motivo de um pedido pendente |
| PUT | `/emprestimos/{id}/aprovar` | Aprova e vincula um notebook |
| PUT | `/emprestimos/{id}/recusar` | Recusa o pedido |
| PUT | `/emprestimos/{id}/devolver` | Registra a devolução |
| DELETE | `/emprestimos/{id}` | Cancela ou remove um registro |

</details>

---

## Como executar

### Pré-requisitos
- [MySQL 8](https://dev.mysql.com/downloads/installer/)
- [Java 21 (JDK)](https://adoptium.net/)
- [Node.js](https://nodejs.org/) e [pnpm](https://pnpm.io/)

### 1. Banco de dados
Execute o script `database/banco_apoio_estudantil.sql` no MySQL (por exemplo, pelo MySQL Workbench). Ele cria o banco `apoio_estudantil`, as tabelas, o usuário da coordenação e duas monitorias de exemplo.

### 2. Backend
Dentro da pasta `backend`, crie um arquivo chamado `secrets.properties` (use o `secrets.properties.example` como modelo) com o usuário e a senha do seu MySQL:

```properties
spring.datasource.username=root
spring.datasource.password=sua_senha
```

Depois, rode:

```bash
cd backend
./mvnw spring-boot:run
```

No Windows (PowerShell), use `.\mvnw spring-boot:run`. A API fica disponível em `http://localhost:8080`.

### 3. Frontend
```bash
cd frontend
pnpm install
pnpm dev
```

O site fica disponível em `http://localhost:5173`.

### Acesso da coordenação
Entre com o e-mail **`coordenacao@projeto.com`**, criado pelo script do banco.

---

## Melhorias futuras
- Autenticação com senha e controle de permissões no backend (Spring Security)
- Notificações por e-mail sobre o status dos pedidos e prazos de devolução
- Controle de presença nas monitorias
- Relatórios para a coordenação (empréstimos por período, ocupação das monitorias)

---

Desenvolvido por Gabriel Lucas Dealis Bilhéo — Programa Transforma Futuros
