
import mysql from 'mysql2/promise';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ambiente } from './ambiente.js';

function lerCertificado(caminho) {
  if (caminho) return readFileSync(resolve(fileURLToPath(new URL('../../', import.meta.url)), caminho), 'utf8');
}

export const banco = mysql.createPool({
  host: ambiente.DB_HOST,
  port: ambiente.DB_PORT,
  user: ambiente.DB_USUARIO,
  password: ambiente.DB_SENHA,
  database: ambiente.DB_NOME,
  timezone: ambiente.DB_FUSO,
  dateStrings: ['DATE'],
  connectionLimit: ambiente.DB_POOL_MAX,
  queueLimit: 100,
  connectTimeout: 5000,
  ssl: ambiente.DB_TLS ? {
    ca: lerCertificado(ambiente.DB_TLS_CA), rejectUnauthorized: true, verifyIdentity: true,
  } : undefined,
  serverPublicKey: lerCertificado(ambiente.DB_CHAVE_PUBLICA),
});

banco.on('connection', (conexao) => {
  conexao.query('SET SESSION time_zone = ?', [ambiente.DB_FUSO], (erro) => {
    if (erro) {
      console.error('Falha ao configurar o fuso da conexão MySQL.', erro.code);
      conexao.destroy();
    }
  });
});
