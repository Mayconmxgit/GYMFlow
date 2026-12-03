
# GymFlow

Sistema de gestão de uma academia. O aluno cadastra sua conta, contrata um plano e acompanha suas entradas. A administração mantém o catálogo e consulta assinaturas, frequência e indicadores operacionais.

## Arquitetura

```text
Navegador
  └─ frontend/  React + Vite + JavaScript
       └─ HTTPS / JSON com Authorization: Bearer
            └─ backend/  Express
                 ├─ Autenticação JWT e controle por perfil
                 ├─ Controllers, serviços e repositórios
                 └─ MySQL 8  Tabelas, índices, triggers e procedures
```

- **Frontend** com Tailwind CSS, React Router, TanStack Query, Axios, React Hook Form, Zod, Lucide e Sonner.
- **Backend** com Express 5, bcrypt, JWT, mysql2, Zod, Helmet, CORS e limitação de tentativas de acesso.
- **Banco** com InnoDB, UUID v4 para as entidades, relacionamentos e histórico de alterações de preço ou status dos planos.

A contratação encerra a assinatura vigente e inicia uma nova com o prazo do plano. Um check-in exige assinatura vigente e é limitado a um por aluno e dia no fuso da academia. A inativação de um plano afeta o catálogo e as novas contratações. As assinaturas emitidas mantêm suas datas.

## Executar localmente

Instale Node.js 22.12 ou superior, npm e MySQL 8.4 LTS. Os exemplos abaixo usam PowerShell e pressupõem que o cliente `mysql` esteja no PATH.

### 1. Banco de dados

Na raiz do repositório, crie um banco exclusivo para o projeto e carregue o schema.

```powershell
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS gymflow CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
mysql -u root -p gymflow -e "source backend/database/schema.sql"
mysql -u root -p gymflow -e "source backend/database/migrations/001_fichas.sql"
mysql -u root -p gymflow -e "source backend/database/seed.sql"
```

Execute o seed em uma base de demonstração. O schema pode ser reaplicado e recria as procedures e triggers. Ao reaplicá-lo em uma base que atende usuários, use uma janela de manutenção e reaplique as permissões de execução das procedures. Reaplicar o seed preserva os registros de demonstração existentes.

Com a conta de provisionamento, crie a conta da API. Ajuste o host da conta ao endereço pelo qual a API acessa o MySQL e escolha uma senha forte.

```sql
CREATE USER IF NOT EXISTS 'gymflow_app'@'localhost' IDENTIFIED BY 'SUBSTITUA_POR_UMA_SENHA_FORTE';
GRANT SELECT, INSERT ON gymflow.usuarios TO 'gymflow_app'@'localhost';
GRANT UPDATE (senha_hash, ativo, convite_hash, convite_expira_em)
  ON gymflow.usuarios TO 'gymflow_app'@'localhost';
GRANT SELECT, INSERT, UPDATE ON gymflow.fichas_treino TO 'gymflow_app'@'localhost';
GRANT SELECT, INSERT, UPDATE ON gymflow.planos TO 'gymflow_app'@'localhost';
GRANT SELECT ON gymflow.assinaturas TO 'gymflow_app'@'localhost';
GRANT SELECT ON gymflow.checkins TO 'gymflow_app'@'localhost';
GRANT EXECUTE ON PROCEDURE gymflow.sp_contratar_plano TO 'gymflow_app'@'localhost';
GRANT EXECUTE ON PROCEDURE gymflow.sp_registrar_checkin TO 'gymflow_app'@'localhost';
```

### 2. Backend

```powershell
cd backend
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Preencha o `.env` com as credenciais do usuário do MySQL e o segredo JWT gerado.

```powershell
npm.cmd ci
npm.cmd run dev
```

A API local usa `http://127.0.0.1:3017/api`. O endpoint `GET /api/health` verifica a conexão com o banco.

| Variável | Uso |
| --- | --- |
| `HOST`, `PORT` | Endereço e porta da API. |
| `DB_HOST`, `DB_PORT`, `DB_USUARIO`, `DB_SENHA`, `DB_NOME` | Conexão MySQL. |
| `DB_FUSO` | Fuso fixo da academia para vigência e check-ins. Padrão `-03:00`. |
| `DB_POOL_MAX` | Máximo de conexões MySQL por instância da API. |
| `DB_TLS`, `DB_TLS_CA` | TLS de banco com validação do certificado e da identidade. Informe o caminho do PEM da CA para certificados privados. |
| `DB_CHAVE_PUBLICA` | Caminho do PEM público RSA do MySQL para autenticação `caching_sha2_password` em conexões locais sem TLS. Obtenha o arquivo por um canal confiável. |
| `JWT_SEGREDO` | Segredo de assinatura de pelo menos 32 caracteres. |
| `FRONTEND_ORIGENS` | Origens permitidas pelo CORS, separadas por vírgulas e sem barra final. |
| `PROXY_SALTOS` | Quantidade de proxies confiáveis entre o cliente e a API. Padrão `0`. |

Os caminhos de PEM podem ser absolutos ou relativos a `backend/`. Em instalações MySQL locais com TLS desabilitado, use o arquivo `public_key.pem` do servidor quando o driver pedir a chave RSA.

### 3. Frontend

Abra outro terminal na raiz do projeto e inicie o frontend.

```powershell
cd frontend
Copy-Item .env.example .env
npm.cmd ci
npm.cmd run dev
```

Abra [http://localhost:5173](http://localhost:5173). O Vite encaminha `/api` para a API local. Se a porta da API mudar, ajuste `VITE_API_PROXY_TARGET`.

### Contas de demonstração

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@gymflow.com` | `Admin@123` |
| Aluno | `aluno@gymflow.com` | `Aluno@123` |

## Fichas de treino

Administradores cadastram instrutores em **Instrutores** e compartilham o link de convite pelo canal da academia. O convite expira em 24 horas e pode ser renovado pelo administrador enquanto a conta estiver pendente. Cada instrutor define a própria senha ao abrir o link.

Administradores e instrutores selecionam um aluno em **Fichas de treino** e montam as divisões, os exercícios, as séries e as repetições. Salvar altera a ficha ativa do aluno. O aluno consulta a ficha em **Meu treino**.

Para atualizar um banco existente, faça backup e aplique `backend/database/migrations/001_fichas.sql` uma vez antes de subir a nova API. Conceda à conta da API as permissões indicadas para `usuarios` e `fichas_treino`, ajustando nome e host da conta. Use HTTPS para acesso público e compartilhamento dos convites.

## API REST

| Método e rota | Acesso |
| --- | --- |
| `GET /api/health` | Público |
| `POST /api/auth/cadastro`, `POST /api/auth/login` | Público |
| `GET /api/planos` | Público e aluno recebem planos ativos. O administrador autenticado recebe todos. |
| `POST /api/planos`, `PUT /api/planos/:id`, `PATCH /api/planos/:id/status` | Administrador |
| `POST /api/assinaturas/contratar`, `GET /api/assinaturas/minha` | Aluno |
| `GET /api/assinaturas` | Administrador |
| `POST /api/checkins`, `GET /api/checkins/meus` | Aluno |
| `GET /api/checkins`, `GET /api/admin/dashboard` | Administrador |
| `GET /api/usuarios/me` | Autenticado |
| `POST /api/treinos/ativar-instrutor` | Público, com convite válido |
| `POST /api/treinos/instrutores`, `POST /api/treinos/instrutores/renovar` | Administrador |
| `GET /api/treinos/alunos`, `GET /api/treinos/alunos/:id`, `PUT /api/treinos/alunos/:id` | Administrador ou instrutor |
| `GET /api/treinos/meu` | Aluno |

Chamadas protegidas usam `Authorization: Bearer <token>`. O JWT expira em duas horas. Históricos e relatórios aceitam `pagina` e `limite` com 20 registros por padrão.

A listagem de alunos aceita `busca` e `pagina`, com até 20 registros por página. As consultas de ficha retornam `null` quando ainda não há ficha.

## Verificação

Execute as verificações na raiz do repositório.

```powershell
npm.cmd --prefix backend run check
npm.cmd --prefix backend test
npm.cmd --prefix frontend run build
```

Para exercitar a integração, aponte o backend para um banco de testes com schema, migração `001_fichas.sql`, seed e permissões de leitura e limpeza dos registros temporários. Os testes cobrem autenticação, autorização, contratação, check-ins concorrentes, auditoria, convites de instrutor e fichas de treino.

```powershell
$env:GYMFLOW_TESTE_INTEGRACAO = '1'
npm.cmd --prefix backend test
Remove-Item Env:GYMFLOW_TESTE_INTEGRACAO
```

## Deploy

### VPS com Docker Compose

Execute os comandos na raiz do repositório em um servidor Linux com Docker e o plugin Docker Compose. O Compose publica o Nginx em `127.0.0.1:3187`. A API e o MySQL ficam na rede privada do projeto. Configure um proxy reverso HTTPS para encaminhar o domínio ao Nginx.

1. Crie um `.env` na raiz com `DB_SENHA`, `MYSQL_ROOT_PASSWORD`, `JWT_SEGREDO` e `FRONTEND_ORIGENS`. Para uma instalação nova, use valores diferentes gerados com `openssl rand -hex 32` para cada senha e para o segredo JWT. Informe a origem HTTPS do site em `FRONTEND_ORIGENS`, sem barra final. Em uma instalação existente, preserve o `.env` em uso.

2. Inicie o MySQL e copie sua chave **pública** RSA para o caminho usado pela API.

   ```bash
   docker compose -f compose.vps.yaml up -d --wait banco
   docker compose -f compose.vps.yaml cp banco:/var/lib/mysql/public_key.pem deploy/mysql-public.pem
   chmod 0644 deploy/mysql-public.pem
   ```

3. Em uma base nova, aplique a migração de fichas e conceda as permissões à API. Em uma base existente, faça backup e aplique a migração apenas se ela ainda estiver pendente.

   ```bash
   docker compose -f compose.vps.yaml exec -T banco sh -c \
     'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot gymflow' \
     < backend/database/migrations/001_fichas.sql

   docker compose -f compose.vps.yaml exec -T banco sh -c \
     'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot gymflow' <<'SQL'
   GRANT UPDATE (senha_hash, ativo, convite_hash, convite_expira_em)
     ON gymflow.usuarios TO 'gymflow'@'%';
   GRANT SELECT, INSERT, UPDATE ON gymflow.fichas_treino TO 'gymflow'@'%';
   SQL
   ```

4. Suba a API e o frontend. Confira o estado dos serviços e a conexão com o banco pela rota de saúde.

   ```bash
   docker compose -f compose.vps.yaml up -d --build api web
   docker compose -f compose.vps.yaml ps
   curl -fsS --retry 10 --retry-connrefused http://127.0.0.1:3187/api/health
   ```

O volume `dados` armazena o MySQL. Na primeira instalação, o Compose carrega o schema e os planos iniciais. Siga o procedimento de [primeiro acesso](#primeiro-acesso-e-verificação) para criar o administrador.

O arquivo `compose.public.yaml` adiciona uma porta HTTP no IP informado por `GYMFLOW_PUBLIC_IP`. Ele é opcional para teste direto pelo IP. Defina um endereço atribuído ao servidor e inclua os dois arquivos nos comandos de gerenciamento desse ambiente, na ordem `-f compose.vps.yaml -f compose.public.yaml`.

### Provedores gerenciados

1. **MySQL**. Provisione uma instância MySQL 8 com rede privada e backups. Importe `schema.sql` e aplique `001_fichas.sql` como operador com acesso a triggers e procedures. Crie a conta restrita da API. Use TLS verificado quando a conexão atravessar a rede.
2. **Backend**. No Railway ou Render, selecione `backend/` como diretório raiz, configure `npm ci` e `npm start` e use `/api/health` para verificar a implantação. Defina `NODE_ENV=production`, `HOST=0.0.0.0`, o `PORT` fornecido pela plataforma, as variáveis de banco e JWT e a origem HTTPS do frontend. No Railway, conecte-se ao MySQL pela rede privada do projeto. No Render, use uma instância MySQL compatível e alcançável pelo serviço. Em VPS, supervisione a API com systemd ou Docker e publique-a por um proxy reverso HTTPS. Configure `PROXY_SALTOS` de acordo com a topologia real do ambiente.
3. **Frontend**. Na Vercel, selecione `frontend/` como diretório raiz, escolha o preset Vite e configure `VITE_API_URL` com o endereço HTTPS da API incluindo `/api`. O arquivo `vercel.json` encaminha rotas da SPA para o HTML inicial.

[Guia Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [MySQL no Railway](https://docs.railway.com/databases/mysql)

### Primeiro acesso e verificação

Cadastre a conta administrativa com uma senha forte pela interface e promova o usuário diretamente no banco, com uma conta de provisionamento, usando `UPDATE usuarios SET papel = 'admin' WHERE email = 'email-validado@exemplo.com';`. Saia e entre novamente para emitir um JWT com o perfil atualizado. Reserve o seed para testes.

Abra o catálogo publicado, confirme a resposta de `/api/health` e valide a sessão de administrador, aluno e instrutor. Se usar várias réplicas da API, dimensione o pool em conjunto e configure a limitação de tentativas em um componente compartilhado entre as réplicas.
