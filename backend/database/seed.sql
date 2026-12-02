
-- Credenciais públicas para testes locais. Execute somente em ambiente de demonstração.
SET NAMES utf8mb4;

INSERT INTO usuarios (id, nome_completo, email, senha_hash, papel)
VALUES
    ('b899fa84-08f3-4d23-9aec-9cf90da32960', 'Administrador GymFlow', 'admin@gymflow.com',
        '$2b$12$y3Yx1gb8R90xDiINNF1TxOlLir/OIGPneIfLuqvnhZQJUcT.oAQhG', 'admin'),
    ('a2374134-9746-42a8-802e-6e61be04cc0f', 'Aluno GymFlow', 'aluno@gymflow.com',
        '$2b$12$TcPNHDh7wW8duvObtJa8iuhIl.k908DoVlah412D6dL/g0JkFGYtG', 'aluno')
ON DUPLICATE KEY UPDATE id = usuarios.id;

INSERT INTO planos (id, nome, descricao, valor_mensal, duracao_meses)
VALUES
    ('a24bfad8-64b9-4a92-9316-6b20278a2d31', 'Mensal',
        'Acesso completo à academia com a flexibilidade de treinar mês a mês.', 109.90, 1),
    ('44f9e2bf-ebc8-4367-801f-204f377f75cf', 'Trimestral',
        'Três meses de acesso completo para consolidar sua rotina de treino.', 89.90, 3),
    ('0ef9b68a-90d8-4b1d-894e-08742608c60a', 'Anual Black',
        'Doze meses de acesso completo com o menor valor mensal do catálogo inicial.', 69.90, 12)
ON DUPLICATE KEY UPDATE id = planos.id;
