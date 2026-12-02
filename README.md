# Ponte Voluntária

Plataforma que conecta pessoas dispostas a se voluntariar a projetos sociais.
Primeiro projeto: GACCH – Grupo de Apoio às Crianças com Câncer e Hemopatias (Marília-SP).
Projeto Integrador Extensionista II · ADS.

Cadastro de voluntários, inscrição em atividades com horas semanais e login da coordenação.
Roda em ambiente local: frontend com Vite+, API com Node.js e Express, banco MariaDB (XAMPP) ou MySQL.

## Pré-requisitos

- Git
- Vite+ (comando `vp`), instalado conforme https://viteplus.dev/guide/ (ele traz o Node.js)
- XAMPP com MariaDB 10.11, ou MySQL 8, rodando na máquina (no XAMPP: botão Start do MySQL no
  Control Panel)

## Como rodar

1. Clone o repositório e entre na pasta:

   ```
   git clone https://github.com/edineievr/PonteVoluntaria.git
   cd PonteVoluntaria
   ```

2. Instale as dependências:

   ```
   vp install
   ```

3. Crie o banco e os dados de exemplo (o `schema.sql` apaga e recria o banco `pontevoluntaria`):

   ```
   C:\xampp\mysql\bin\mysql.exe -h 127.0.0.1 -u root --default-character-set=utf8mb4 -e "source database/schema.sql; source database/seed.sql;"
   ```

   Se o seu usuário `root` tem senha, acrescente `-p`. Também funciona abrindo os dois arquivos,
   nessa ordem, em um cliente como o HeidiSQL ou o DBeaver.

4. Copie `.env.example` para `.env`:

   ```
   Copy-Item .env.example .env
   ```

   No Linux ou macOS: `cp .env.example .env`. Depois, no `.env`, preencha a senha do banco (no
   XAMPP fica vazia) e troque o `JWT_SECRET` por um valor gerado com:

   ```
   node -e "console.log(crypto.randomBytes(32).toString('hex'))"
   ```

5. Em um terminal, inicie a API (http://localhost:3000):

   ```
   vp run api
   ```

6. Em outro terminal, inicie o frontend:

   ```
   vp dev
   ```

7. Abra http://localhost:5173 e entre com o usuário de demonstração.

## Usuário de demonstração

| E-mail                  | Senha              |
| ----------------------- | ------------------ |
| coordenacao@exemplo.com | pontevoluntaria123 |

Para trocar a senha, gere um novo hash com `node server/gerar-hash.js NOVA_SENHA`
e substitua o valor de `senha_hash` no `database/seed.sql`.

## Variáveis de ambiente

| Variável                 | Para que serve                                           |
| ------------------------ | -------------------------------------------------------- |
| `PORT`                   | Porta da API (padrão 3000)                               |
| `DB_HOST`, `DB_PORT`     | Endereço do banco. Use `127.0.0.1` em vez de `localhost` |
| `DB_USER`, `DB_PASSWORD` | Usuário e senha do banco                                 |
| `DB_NAME`                | Nome do banco (`pontevoluntaria`)                        |
| `JWT_SECRET`             | Segredo que assina os tokens de login                    |
| `JWT_EXPIRES_IN`         | Validade do token (padrão `8h`)                          |

## Rotas da API

| Método           | Rota                 | Token? |
| ---------------- | -------------------- | ------ |
| GET              | /api/health          | não    |
| POST             | /api/auth/login      | não    |
| GET, POST        | /api/voluntarios     | sim    |
| GET, PUT, DELETE | /api/voluntarios/:id | sim    |
| GET              | /api/atividades      | sim    |
| GET, POST        | /api/inscricoes      | sim    |

Testes manuais em `api.http` (extensão REST Client do VS Code): rode primeiro o "Login correto",
que guarda o token usado pelas demais requisições.

## Backup do banco

```
C:\xampp\mysql\bin\mysqldump.exe -h 127.0.0.1 -u root --default-character-set=utf8mb4 --result-file=backup.sql pontevoluntaria
```

Para restaurar em um banco vazio:

```
C:\xampp\mysql\bin\mysql.exe -h 127.0.0.1 -u root --default-character-set=utf8mb4 pontevoluntaria -e "source backup.sql"
```

O `--result-file` evita o `>` do PowerShell, que grava o arquivo em outra codificação. O backup tem
dados pessoais e não vai para o Git (`backup*.sql` está no `.gitignore`).

## Estrutura

```
database/   schema.sql e seed.sql
server/     API Express (index.js, db.js, auth.js, validacao.js, gerar-hash.js, routes/)
src/        frontend (main.js, api.js, ui.js, pages/, style.css)
api.http    testes manuais da API
```
