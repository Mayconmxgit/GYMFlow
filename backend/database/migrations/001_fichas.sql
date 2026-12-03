-- Executar uma vez com a conta de provisionamento após o schema.sql.
ALTER TABLE usuarios
  MODIFY papel ENUM('admin', 'aluno', 'instrutor') NOT NULL DEFAULT 'aluno',
  ADD COLUMN convite_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
  ADD COLUMN convite_expira_em TIMESTAMP NULL,
  ADD UNIQUE KEY ix_usuarios_convite (convite_hash);

CREATE TABLE fichas_treino (
  aluno_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  autor_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  titulo VARCHAR(100) NOT NULL,
  divisoes JSON NOT NULL,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (aluno_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (autor_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
