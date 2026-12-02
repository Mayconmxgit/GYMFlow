
-- Execute no banco selecionado, com uma conta de provisionamento.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    nome_completo VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    senha_hash CHAR(60) CHARACTER SET ascii NOT NULL,
    papel ENUM('admin', 'aluno') NOT NULL DEFAULT 'aluno',
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX ix_usuarios_papel_ativo (papel, ativo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS planos (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(1000) NOT NULL,
    valor_mensal DECIMAL(10,2) NOT NULL CHECK (valor_mensal >= 0),
    duracao_meses INT NOT NULL CHECK (duracao_meses BETWEEN 1 AND 120),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX ix_planos_ativo_valor (ativo, valor_mensal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS assinaturas (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    usuario_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    plano_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    status ENUM('ativa', 'vencida', 'cancelada') NOT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_com_assinatura_ativa CHAR(36) CHARACTER SET ascii COLLATE ascii_bin
        GENERATED ALWAYS AS (CASE WHEN status = 'ativa' THEN usuario_id END) STORED,
    CONSTRAINT ck_assinaturas_periodo CHECK (data_fim >= data_inicio),
    UNIQUE KEY uq_assinatura_ativa (usuario_com_assinatura_ativa),
    UNIQUE KEY uq_assinatura_usuario (id, usuario_id),
    INDEX ix_assinaturas_usuario_status (usuario_id, status, data_fim),
    INDEX ix_assinaturas_status_data (status, data_fim),
    INDEX ix_assinaturas_criacao (criado_em DESC, id DESC),
    CONSTRAINT fk_assinaturas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    CONSTRAINT fk_assinaturas_plano FOREIGN KEY (plano_id) REFERENCES planos (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS checkins (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    usuario_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    assinatura_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    data_hora_entrada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_entrada DATE NOT NULL,
    UNIQUE KEY uq_checkins_usuario_dia (usuario_id, data_entrada),
    INDEX ix_checkins_dia (data_entrada),
    INDEX ix_checkins_horario (data_hora_entrada DESC, id DESC),
    CONSTRAINT fk_checkins_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    CONSTRAINT fk_checkins_assinatura_usuario FOREIGN KEY (assinatura_id, usuario_id)
        REFERENCES assinaturas (id, usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS logs_auditoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tabela_afetada VARCHAR(64) NOT NULL,
    registro_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    acao ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    dados_anteriores JSON,
    dados_novos JSON,
    data_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX ix_auditoria_registro (tabela_afetada, registro_id, data_evento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TRIGGER IF EXISTS trg_bloqueia_delete_usuario;
DROP TRIGGER IF EXISTS trg_valida_checkin_antes_inserir;
DROP TRIGGER IF EXISTS trg_auditoria_planos_update;
DROP PROCEDURE IF EXISTS sp_contratar_plano;
DROP PROCEDURE IF EXISTS sp_registrar_checkin;
DROP PROCEDURE IF EXISTS sp_gerar_uuid_v4;

DELIMITER $$

CREATE PROCEDURE sp_gerar_uuid_v4(OUT p_id CHAR(36))
BEGIN
    DECLARE v_hex CHAR(32);
    SET v_hex = LOWER(HEX(RANDOM_BYTES(16)));
    SET p_id = CONCAT(SUBSTRING(v_hex, 1, 8), '-', SUBSTRING(v_hex, 9, 4),
        '-4', SUBSTRING(v_hex, 14, 3), '-',
        LOWER(HEX(8 | (CONV(SUBSTRING(v_hex, 17, 1), 16, 10) & 3))),
        SUBSTRING(v_hex, 18, 3), '-', SUBSTRING(v_hex, 21, 12));
END$$

CREATE TRIGGER trg_bloqueia_delete_usuario
BEFORE DELETE ON usuarios FOR EACH ROW
BEGIN
    IF EXISTS (SELECT 1 FROM assinaturas WHERE usuario_id = OLD.id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'O usuário possui histórico de assinaturas.';
    END IF;
END$$

CREATE TRIGGER trg_valida_checkin_antes_inserir
BEFORE INSERT ON checkins FOR EACH ROW
BEGIN
    DECLARE v_assinatura CHAR(36) DEFAULT NULL;

    SELECT id FROM assinaturas
        WHERE id = NEW.assinatura_id AND usuario_id = NEW.usuario_id
            AND status = 'ativa' AND CURRENT_DATE() BETWEEN data_inicio AND data_fim
        FOR SHARE INTO v_assinatura;

    IF v_assinatura IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'É necessária uma assinatura ativa e vigente para fazer check-in.';
    END IF;
    SET NEW.data_hora_entrada = CURRENT_TIMESTAMP(), NEW.data_entrada = CURRENT_DATE();
END$$

CREATE TRIGGER trg_auditoria_planos_update
AFTER UPDATE ON planos FOR EACH ROW
BEGIN
    IF OLD.valor_mensal <> NEW.valor_mensal OR OLD.ativo <> NEW.ativo THEN
        INSERT INTO logs_auditoria (tabela_afetada, registro_id, acao, dados_anteriores, dados_novos)
        VALUES ('planos', NEW.id, 'UPDATE',
            JSON_OBJECT('valor_mensal', OLD.valor_mensal, 'ativo', OLD.ativo),
            JSON_OBJECT('valor_mensal', NEW.valor_mensal, 'ativo', NEW.ativo));
    END IF;
END$$

CREATE PROCEDURE sp_contratar_plano(IN p_usuario_id CHAR(36), IN p_plano_id CHAR(36))
BEGIN
    DECLARE v_usuario CHAR(36) DEFAULT NULL;
    DECLARE v_duracao INT DEFAULT NULL;
    DECLARE v_assinatura CHAR(36);
    DECLARE v_hoje DATE;
    DECLARE v_fim DATE;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    -- O bloqueio do aluno também serializa contratações com check-ins do mesmo usuário.
    SELECT id FROM usuarios
        WHERE id = p_usuario_id AND ativo = TRUE AND papel = 'aluno'
        FOR UPDATE INTO v_usuario;
    IF v_usuario IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MYSQL_ERRNO = 30003, MESSAGE_TEXT = 'Aluno indisponível para contratação.';
    END IF;
    SELECT duracao_meses FROM planos
        WHERE id = p_plano_id AND ativo = TRUE
        FOR SHARE INTO v_duracao;
    IF v_duracao IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'O plano selecionado está indisponível.';
    END IF;
    SET v_hoje = CURRENT_DATE(), v_fim = DATE_ADD(v_hoje, INTERVAL v_duracao MONTH);
    UPDATE assinaturas
        SET status = CASE WHEN data_fim < v_hoje THEN 'vencida' ELSE 'cancelada' END
        WHERE usuario_com_assinatura_ativa = p_usuario_id;
    CALL sp_gerar_uuid_v4(v_assinatura);
    INSERT INTO assinaturas (id, usuario_id, plano_id, data_inicio, data_fim, status)
        VALUES (v_assinatura, p_usuario_id, p_plano_id, v_hoje, v_fim, 'ativa');
    COMMIT;

    SELECT v_assinatura AS id, p_usuario_id AS usuario_id, p_plano_id AS plano_id,
        v_hoje AS data_inicio, v_fim AS data_fim, 'ativa' AS status;
END$$

CREATE PROCEDURE sp_registrar_checkin(IN p_usuario_id CHAR(36))
BEGIN
    DECLARE v_usuario CHAR(36) DEFAULT NULL;
    DECLARE v_assinatura CHAR(36) DEFAULT NULL;
    DECLARE v_checkin CHAR(36);
    DECLARE v_hoje DATE;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    SELECT id FROM usuarios
        WHERE id = p_usuario_id AND ativo = TRUE AND papel = 'aluno'
        FOR UPDATE INTO v_usuario;
    IF v_usuario IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MYSQL_ERRNO = 30003, MESSAGE_TEXT = 'Aluno indisponível para check-in.';
    END IF;
    SET v_hoje = CURRENT_DATE();
    SELECT id FROM assinaturas WHERE usuario_com_assinatura_ativa = p_usuario_id
        AND v_hoje BETWEEN data_inicio AND data_fim
        FOR SHARE INTO v_assinatura;
    IF v_assinatura IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MYSQL_ERRNO = 30003,
            MESSAGE_TEXT = 'É necessária uma assinatura ativa e vigente para fazer check-in.';
    END IF;
    IF EXISTS (SELECT 1 FROM checkins WHERE usuario_id = p_usuario_id AND data_entrada = v_hoje) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Você já registrou o check-in de hoje.';
    END IF;
    CALL sp_gerar_uuid_v4(v_checkin);
    INSERT INTO checkins (id, usuario_id, assinatura_id, data_entrada)
        VALUES (v_checkin, p_usuario_id, v_assinatura, v_hoje);
    COMMIT;

    SELECT id, usuario_id, assinatura_id, data_hora_entrada, data_entrada
        FROM checkins WHERE id = v_checkin;
END$$

DELIMITER ;
