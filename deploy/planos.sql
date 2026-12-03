SET NAMES utf8mb4;
INSERT INTO planos (id, nome, descricao, valor_mensal, duracao_meses)
VALUES
    ('a24bfad8-64b9-4a92-9316-6b20278a2d31', 'Mensal',
        'Acesso completo à academia com a flexibilidade de treinar mês a mês.', 109.90, 1),
    ('44f9e2bf-ebc8-4367-801f-204f377f75cf', 'Trimestral',
        'Três meses de acesso completo para consolidar sua rotina de treino.', 89.90, 3),
    ('0ef9b68a-90d8-4b1d-894e-08742608c60a', 'Anual Black',
        'Doze meses de acesso completo com o menor valor mensal do catálogo inicial.', 69.90, 12)
ON DUPLICATE KEY UPDATE id = planos.id;

GRANT SELECT, INSERT ON gymflow.usuarios TO 'gymflow'@'%';
GRANT SELECT, INSERT, UPDATE ON gymflow.planos TO 'gymflow'@'%';
GRANT SELECT ON gymflow.assinaturas TO 'gymflow'@'%';
GRANT SELECT ON gymflow.checkins TO 'gymflow'@'%';
GRANT EXECUTE ON PROCEDURE gymflow.sp_contratar_plano TO 'gymflow'@'%';
GRANT EXECUTE ON PROCEDURE gymflow.sp_registrar_checkin TO 'gymflow'@'%';
REVOKE ALL PRIVILEGES ON gymflow.* FROM 'gymflow'@'%';
