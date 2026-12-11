# Sistema Girassol

Sistema de gestão interna para a ONG Alimentar (Pelotas/RS), desenvolvido como trabalho final da disciplina de Desenvolvimento de Software (UFPel).

## Contexto

Hoje grande parte dos registros da ONG (cadastro de famílias, doações, atendimentos jurídicos, fichas de visita) é feita em papel. O sistema centraliza esses dados, permitindo consulta rápida do histórico de cada família e acesso remoto pela equipe.

Usuária principal: assistente social da ONG. Voluntários podem ter acesso a funcionalidades específicas (ex.: registro de doação de roupas).

## Status

✅ **Sistema completo e em produção.** Todos os módulos de CRUD (famílias, atendimentos
jurídico/psicológico, visitas, voluntários externos, documentação, doação de cestas e
de roupas), RBAC com permissões granulares e recuperação de senha estão implementados.
A milestone ["Demo final"](../../milestone/6) (entrega 11/12) foi concluída sem
pendências. Há algumas [issues abertas](../../issues) de ajuste/bugfix pós-demo, não
bloqueantes; ver também [`docs/notas-tecnicas.md`](docs/notas-tecnicas.md).

Histórico de entregas: [Demo parcial](../../milestone/5) (18/11) e [Entrega dos
módulos](../../milestone/7) (29/11), ambas concluídas.

## Acesso (HML)

Escaneie o QR Code para abrir o sistema no celular:

<img src="docs/assets/qrcode-hml.svg" alt="QR Code de acesso ao ambiente de HML" width="180">

<https://ong-alimentar.github.io/Sistema-Girassol/>

## Documentação

- [`docs/`](docs/) — documentação de design (docs-as-code), organizada por entrega/milestone: ver [índice completo](docs/README.md)
- [`docs/casos-de-uso/`](docs/casos-de-uso/) — modelo de casos de uso (entrega 16/09)
- [`docs/seguranca/`](docs/seguranca/): controle de acesso (RBAC)
- [`docs/deploy/`](docs/deploy/): pipeline de deploy (GitHub Actions, Render, Neon)

## Stack

- **Backend:** Java 21 + Spring Boot (Spring Web MVC, Actuator) — build com Maven Wrapper
- **Frontend:** React 19 + Vite + TypeScript
- **Banco de dados:** PostgreSQL (Neon, serverless)
- **Deploy:** GitHub Actions → GitHub Pages (frontend) + Render (backend). Ver [`docs/deploy/`](docs/deploy/).

## Equipe

| [<img src="https://github.com/Carpedim.png" width="90"><br><sub><b>Victor Reiznautt</b></sub>](https://github.com/Carpedim) | [<img src="https://github.com/charllynson.png" width="90"><br><sub><b>Charllynson C. Caxias</b></sub>](https://github.com/charllynson) | [<img src="https://github.com/duhdah.png" width="90"><br><sub><b>Eduarda Medeiros</b></sub>](https://github.com/duhdah) | [<img src="https://github.com/gckneip.png" width="90"><br><sub><b>Gustavo Cunha</b></sub>](https://github.com/gckneip) | [<img src="https://github.com/jvlago.png" width="90"><br><sub><b>João Vitor M. Lago</b></sub>](https://github.com/jvlago) |
|:---:|:---:|:---:|:---:|:---:|

## Como rodar

O projeto tem duas partes independentes: `backend/` (API Spring Boot) e
`frontend/` (React + Vite). Dá para rodar cada uma sozinha.

### Pré-requisitos

| Ferramenta | Versão | Para quê |
|---|---|---|
| **JDK** | 21 | backend (o Maven vem junto, via `./mvnw` — não precisa instalar o Maven) |
| **Docker** | — | backend: Postgres local e testes (Testcontainers sobe um Postgres em container) |
| **Node.js** | 26 (ver `frontend/.nvmrc`) | frontend — com `nvm`: `cd frontend && nvm install && nvm use` |

> No clone você só precisa do que for mexer: dá pra rodar só o front, só o back, ou os dois.

> **Windows:** os comandos abaixo estão no formato Unix (bash). No **PowerShell/CMD**,
> troque `./mvnw` por `.\mvnw.cmd` (o wrapper já vem com as duas versões). Alternativa
> sem ajustes: rodar tudo pelo **Git Bash** ou **WSL**, onde os comandos funcionam como estão.
> O Docker no Windows exige o **Docker Desktop** (backend WSL2).

### Backend (API — `backend/`)

O backend usa JPA + Postgres, então precisa de um banco rodando. Suba um
Postgres local com Docker:

```bash
docker run --name girassol-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=girassol -p 5432:5432 -d postgres:18
```

E rode a API com o profile `dev` (aponta para esse Postgres local por padrão):

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Sobe em <http://localhost:8080>. Teste rápido:

```bash
curl http://localhost:8080/
# {"message":"Hello World","service":"girassol-api"}
```

Health check (usado pelo Render): <http://localhost:8080/actuator/health>.

Outros comandos úteis:

```bash
./mvnw test       # roda os testes (sobem um Postgres via Testcontainers — requer Docker)
./mvnw verify     # build completo + testes (igual ao CI)
```

> **Banco de dados:** o schema é gerado pelo **Hibernate** a partir das
> entidades JPA (`spring.jpa.hibernate.ddl-auto=update`) — adequado ao protótipo
> da disciplina, sem migrations à mão. Atenção: `update` só acrescenta (não
> remove nem renomeia colunas); para mudança destrutiva em dev, recrie o
> container do Postgres. O profile `dev` usa um Postgres local; em produção as
> credenciais do Neon vão nas vars `SPRING_DATASOURCE_*` (modelo em `.env.local`,
> fora do repositório). Detalhes em [`docs/deploy/`](docs/deploy/).

### Frontend (React — `frontend/`)

```bash
cd frontend
npm install        # só na primeira vez (ou quando o package.json mudar)
npm run dev
```

O Vite imprime a URL no terminal (padrão <http://localhost:5173>).

Outros comandos:

```bash
npm run build      # checa tipos (tsc) + build de produção -> frontend/dist
npm run preview    # serve o build localmente
npm run lint       # oxlint
npm run typecheck  # só a checagem de tipos (tsc), sem buildar
```

> **TypeScript:** o frontend é em TS (arquivos `.ts`/`.tsx`). O `npm run dev`
> transpila na hora (sem passo extra); o `npm run build` roda `tsc` antes do
> Vite, então um erro de tipo quebra o build (e o deploy).

> **URL da API:** o frontend lê a base da API de `import.meta.env.VITE_API_URL`.
> Para desenvolvimento local apontando no backend local, crie um
> `frontend/.env.local` com:
> ```
> VITE_API_URL=http://localhost:8080
> ```
> (em produção essa variável é definida no GitHub Actions — ver [`docs/deploy/`](docs/deploy/)).

### Rodando os dois juntos

Abra dois terminais: um com `./mvnw spring-boot:run` em `backend/` e outro com
`npm run dev` em `frontend/`. O front em `:5173` chama a API em `:8080`.
