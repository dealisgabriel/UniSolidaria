-- =====================================================
-- Banco de dados do projeto: Rede de Apoio Estudantil
-- ODS 4 (Educação de Qualidade) e ODS 10 (Redução das Desigualdades)
-- =====================================================

-- 1. Apaga o banco antigo (se existir), cria de novo e passa a usá-lo
-- ATENÇÃO: o DROP apaga todos os dados. Use só enquanto estiver desenvolvendo.
DROP DATABASE IF EXISTS apoio_estudantil;
CREATE DATABASE apoio_estudantil;
USE apoio_estudantil;

-- =====================================================
-- 2. Tabela de usuários (alunos, professores e coordenação)
-- =====================================================
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    curso VARCHAR(100),
    periodo INT,
    tipo ENUM('ALUNO', 'PROFESSOR', 'COORDENACAO') NOT NULL DEFAULT 'ALUNO',
    escola_publica BOOLEAN NOT NULL DEFAULT FALSE,
    possui_computador BOOLEAN NOT NULL DEFAULT FALSE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. Tabela de monitorias (CRUD 1)
-- Só existem duas áreas: Matemática Básica e Programação Básica
-- =====================================================
CREATE TABLE monitorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    area ENUM('MATEMATICA_BASICA', 'PROGRAMACAO_BASICA') NOT NULL,
    monitor VARCHAR(100) NOT NULL,
    dia_semana VARCHAR(20) NOT NULL,
    horario TIME NOT NULL,
    local VARCHAR(100) NOT NULL,
    vagas INT NOT NULL
);

-- =====================================================
-- 4. Tabela de inscrições (liga alunos às monitorias)
-- =====================================================
CREATE TABLE inscricoes_monitoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    monitoria_id INT NOT NULL,
    data_inscricao DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, monitoria_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (monitoria_id) REFERENCES monitorias(id) ON DELETE CASCADE
);

-- =====================================================
-- 5. Tabela de laptops doados ao projeto (CRUD 2)
-- =====================================================
CREATE TABLE laptops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modelo VARCHAR(100) NOT NULL,
    estado_conservacao VARCHAR(50) NOT NULL,
    observacao TEXT,
    status ENUM('EM_ANALISE', 'DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO') NOT NULL DEFAULT 'EM_ANALISE',
    doador_id INT,
    data_doacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (doador_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- =====================================================
-- 6. Tabela de empréstimos (CRUD 3)
-- =====================================================
CREATE TABLE emprestimos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    laptop_id INT,
    motivo TEXT NOT NULL,
    status ENUM('PENDENTE', 'ATIVO', 'DEVOLVIDO', 'RECUSADO') NOT NULL DEFAULT 'PENDENTE',
    data_solicitacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_inicio DATE,
    data_prevista_devolucao DATE,
    data_devolucao DATE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (laptop_id) REFERENCES laptops(id)
);

-- =====================================================
-- 7. Dados iniciais
-- =====================================================
INSERT INTO usuarios (nome, email, tipo) VALUES
('Coordenação do Projeto', 'coordenacao@projeto.com', 'COORDENACAO');

-- Monitorias de exemplo, para testar
INSERT INTO monitorias (area, monitor, dia_semana, horario, local, vagas) VALUES
('MATEMATICA_BASICA', 'Ana Souza', 'Segunda-feira', '18:00:00', 'Sala 101', 15),
('PROGRAMACAO_BASICA', 'Carlos Lima', 'Quarta-feira', '19:00:00', 'Laboratório 3', 20);
