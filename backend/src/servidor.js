
import { app } from './app.js';
import { ambiente } from './config/ambiente.js';
import { banco } from './config/database.js';

const servidor = app.listen(ambiente.PORT, ambiente.HOST, () => {
  console.info(`GymFlow API escutando em ${ambiente.HOST}:${ambiente.PORT}.`);
});
servidor.on('error', (erro) => {
  console.error('Não foi possível iniciar a API.', erro.code);
  process.exitCode = 1;
});

function encerrar() {
  servidor.close(async (erro) => {
    try {
      await banco.end();
    } catch (erroBanco) {
      console.error('Falha no encerramento do MySQL.', erroBanco.code);
      process.exitCode = 1;
    }
    if (erro) process.exitCode = 1;
  });
}
process.once('SIGINT', encerrar);
process.once('SIGTERM', encerrar);
