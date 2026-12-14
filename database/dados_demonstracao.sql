-- =====================================================
-- Dados de demonstração do UniSolidária
-- Rode logo DEPOIS do banco_apoio_estudantil.sql
-- (os ids abaixo contam com o banco recém-criado)
-- =====================================================

USE apoio_estudantil;

-- Alunos e um professor (ids 2 a 5; o id 1 é a coordenação)
INSERT INTO usuarios (nome, email, curso, periodo, tipo, escola_publica, possui_computador) VALUES
('Lucas Ferreira', 'lucas@email.com', 'Sistemas de Informação', 3, 'ALUNO', FALSE, TRUE),
('Juliana Rocha', 'juliana@email.com', 'Engenharia de Software', 2, 'ALUNO', TRUE, TRUE),
('Marcos Oliveira', 'marcos@email.com', 'Ciência da Computação', 4, 'ALUNO', FALSE, FALSE),
('Ricardo Lima', 'ricardo@email.com', NULL, NULL, 'PROFESSOR', FALSE, TRUE);

-- Mais horários de monitoria
INSERT INTO monitorias (area, monitor, dia_semana, horario, local, vagas) VALUES
('MATEMATICA_BASICA', 'Beatriz Santos', 'Quinta-feira', '14:00:00', 'Biblioteca - Sala 2', 12),
('PROGRAMACAO_BASICA', 'Rafael Martins', 'Sexta-feira', '16:00:00', 'Laboratório 1', 15);

-- Notebooks doados pelo professor
INSERT INTO laptops (modelo, estado_conservacao, observacao, status, doador_id) VALUES
('Dell Inspiron 15', 'Bom', 'Bateria dura cerca de 3 horas', 'DISPONIVEL', 5),
('Acer Aspire 5', 'Muito bom', 'Acompanha carregador', 'EM_ANALISE', 5);

-- Pedidos pendentes (feitos antes do pedido ao vivo na apresentação)
INSERT INTO emprestimos (usuario_id, motivo, status) VALUES
(2, 'Divido o computador de casa com meus irmãos e quase nunca consigo usar.', 'PENDENTE'),
(4, 'Meu notebook quebrou e não tenho como consertar agora.', 'PENDENTE');
