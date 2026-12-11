# Notas técnicas

Decisões e comportamentos não óbvios do código que não são derivados diretamente
pela leitura (nomes de classe/método, assinaturas, tipos). Consolidado aqui porque
o time decidiu não manter comentários no código-fonte (ver commit que removeu
todos os comentários restantes, inclusive os escritos por humanos).

## Backend

### CRUD genérico (`common/crud`)

- **`CrudService.atualizar`**: nunca chamar `repository.save()`/`merge()` numa
  entidade que já está managed na mesma persistence context (ela veio de
  `findById()` no mesmo método). O dirty checking do Hibernate já persiste as
  mudanças no flush; um `save()` redundante ali duplicava a inserção de filhos
  novos (`cascade=ALL`) adicionados a coleções `@OneToMany` dentro do `patch`.
  Isso só aparece quando o `patch` adiciona um item novo a uma coleção, não ao
  só alterar campos escalares — vale lembrar se outro módulo passar a fazer
  isso.

### `GlobalExceptionHandler`

- Estende `ResponseEntityExceptionHandler` para que exceções de roteamento/HTTP
  do próprio Spring (rota inexistente, método não suportado, media type não
  suportado, JSON malformado etc.) saiam formatadas como `ApiError` (4xx) em vez
  de caírem no catch-all genérico (500).
- Os `@Override` de `handleMaxUploadSizeExceededException` e
  `handleMissingServletRequestPart` (note o nome sem "Exception" no final)
  existem porque **não dá para registrar `@ExceptionHandler` solto para essas
  exceções**: `ResponseEntityExceptionHandler.handleException()` já as
  reivindica, e ter os dois ao mesmo tempo gera
  `IllegalStateException: Ambiguous @ExceptionHandler method` no boot — só
  aparece rodando os testes de integração, não no `mvn compile`. Se outro PR
  precisar tratar uma exceção de validação/multipart nova, checar antes a lista
  de exceções que `handleException` herdado já cobre.

### Autenticação e recuperação de senha (`auth`)

- **Login por token (JWT), não por cookie de sessão**: front (GitHub Pages) e
  back (Render) são domínios diferentes, então o cookie de sessão antigo
  (`SameSite=None; Secure`) era um cookie de terceiro do ponto de vista do
  navegador — bloqueado por padrão em boa parte dos navegadores mobile (Chrome
  Android incluso, no rollout gradual de bloqueio de cookies de terceiros),
  sem nenhum aviso visível pro usuário. Resultado: a sessão nunca era salva e
  qualquer ação após o login dava 401 e voltava pra tela de login. Trocado por
  `AuthController.login` devolvendo um JWT (`JwtService`, HS256, expira em
  `app.jwt.expiracao-horas`, default 24h) no corpo da resposta; o front guarda
  em `localStorage` (`api/client.ts`) e manda em `Authorization: Bearer ...`
  em cada chamada (`JwtAuthenticationFilter`, sem sessão/cookie no servidor —
  `SessionCreationPolicy.STATELESS`). Efeito colateral bom: como não há mais
  cookie, o CSRF que `SameSite=None` reabria (CSRF desabilitado no
  `SecurityConfig`) deixa de ser um problema — nada é enviado automaticamente
  pelo navegador.
- As autoridades/permissões vão embutidas como claims no próprio token
  (snapshot do momento do login, igual o comportamento antigo baseado em
  sessão) — não há consulta ao banco a cada requisição autenticada. Se um
  cargo perder uma permissão, só afeta usuários já logados no próximo login
  (token expira sozinho em 24h de qualquer forma).
- **`ConsoleEmailService`**: evita depender de um provedor SMTP real fora de
  produção, logando o código no console. É a implementação ativa também nos
  testes (sem profile), que a substituem por um mock quando precisam capturar
  o código gerado.
- **`RecuperacaoSenhaService.solicitar`**: a resposta é sempre genérica (ver
  controller) propositalmente — não dá para saber de fora se o email existe ou
  não, evitando enumeração de usuários.
- **`MethodSecurityTest`**: cobre autorização por método (defesa em
  profundidade), com foco no isolamento jurídico/psicológico por exigência de
  LGPD — quem tem a autoridade acessa; a assistente social, que não a possui, é
  barrada mesmo que outra camada falhe.
- **`AuthIntegrationTest`**: semeia seu próprio usuário porque o `DataSeeder`
  não roda no profile de teste padrão.
- **`RecuperacaoSenhaExpiracaoTest`**: roda num contexto Spring isolado com
  `expiracao-minutos=0` para que o código já nasça expirado — testa o caminho
  de expiração sem precisar manipular relógio.
- **`DataSeederTest`**: confirma que o seed cria o admin de dev
  (`admin@ong.org`) quando `app.seed.admin=true` (profile `dev`).

### RBAC (`rbac`)

- **`CargoController.apply`**: o vínculo com usuários (`usuarioIds`) só é
  sincronizável quando o cargo já existe — a tabela de junção `usuario_cargo`
  (lado dono é `Usuario.cargos`) exige um `cargo_id` já persistido.
- **`CargoService.garantirAdministradorRemanescente`**: editar um cargo pode
  remover a permissão de admin ou desvincular usuários; aplica a mesma proteção
  do último administrador usada em `UsuarioService`, para nunca deixar o
  sistema sem nenhum admin ativo.
- Nos testes de `Cargo`/`Usuario`, a ordem de `deleteAll()` no setup
  (`usuario` → `cargo` → `permissao`) respeita as FKs das tabelas de junção
  (`usuario_cargo`, `cargo_permissao`).

### Doação de roupa (`doacaoroupa`)

- **`DoacaoRoupaService.atualizar`**: não há cargo com `ROUPA:UPDATE` no seed
  atual (sem tela de edição na UI), mas o guard `@PreAuthorize` fica mesmo
  assim — sem ele, `atualizar()` herdaria o acesso irrestrito da classe-base e
  o endpoint PUT ficaria aberto a qualquer autenticado.

### Visitas (`visita`)

- **`VisitaController.apply`/`VisitaService.atualizar`**: lançam
  `IllegalStateException` dizendo que não é permitido editar visitas, mas isso
  é inalcançável em prática — `VisitaService.atualizar` já tem
  `@PreAuthorize("denyAll()")`, que é a barreira de segurança real e barra a
  chamada antes do método ser executado. O `throw` é só defesa em profundidade.

### Atendimento / documentos anexados (`atendimento`)

- **`AbstractDocumentoApresentado`**: campos compartilhados por
  `DocumentoApresentado` (Jurídico) e `DocumentoApresentadoPsicologico`. O
  conteúdo binário do arquivo **não** fica nessas entidades — mora em tabelas-
  sombra separadas (`DocumentoApresentadoConteudo` e equivalente para
  Psicológico), ligadas por `@MapsId` (mesma PK), para não serem carregadas na
  memória sempre que um atendimento é listado ou consultado. O conteúdo só é
  buscado diretamente no endpoint de download.
- **`ArmazenamentoDocumentoService`**: validação e extração de metadados de
  upload compartilhada entre os controllers de Atendimento Jurídico e
  Psicológico (limite de 5MB, allowlist pdf/jpg/png).

### Entidade `Familia` e relacionadas

- `nomeMae` (`Familia`), `dataCadastro` (`Familia`) e `cep` (`Endereco`) foram
  adicionados depois da modelagem original e **não aparecem nos diagramas de
  classe** do projeto — ficam registrados aqui para quem for conferir o
  diagrama contra o código.
- **Pergunta em aberto**: o campo `beneficio` (`SituacaoSocioeconomica`) veio
  de um requisito que dizia `String [0..1]` sem detalhar o que deveria
  armazenar — ficou como texto livre opcional por falta de especificação mais
  clara. Revisitar se surgir contexto melhor.
- **`allowsMultipleFamiliesWithoutCpfButRejectsDuplicateCpf`** (teste): famílias
  em situação de extrema pobreza podem não ter CPF. A constraint `UNIQUE` do
  Postgres trata `NULL` como distinto, então várias famílias com `cpf == null`
  convivem; só um CPF não-nulo repetido é barrado. O teste força o flush
  (`GenerationType.IDENTITY` já insere no `persist()`, mas o flush cobre
  estratégias com escrita adiada) para garantir que a violação apareça em
  qualquer uma delas.
- **`FamiliaResponseTest`**: roda isolado de JPA/Testcontainers, montando as
  entidades inteiramente em memória, porque testa justamente o mapeamento que
  evita o problema de lazy-loading (`open-in-view=false`, resolvido no
  `FamiliaService`).

### DTOs de Cesta/Roupa

- `CestaRequest`/`RoupaRequest`: o campo `data` é opcional — quando ausente, o
  backend usa a data atual (`@PrePersist` nas entidades).

### Testes de integração em geral

- **`TestcontainersConfiguration`**: sobe um Postgres real via Docker;
  `@ServiceConnection` liga o datasource da aplicação a esse container
  automaticamente, e o Hibernate gera o schema (`ddl-auto=update`) contra ele
  no startup do contexto. Importar com
  `@Import(TestcontainersConfiguration.class)` nos testes que precisam de
  banco.
- **`ExampleListSecurityIntegrationTest`**: o controller de exemplo é
  `@Profile("dev")`, então o teste ativa esse profile para o endpoint existir
  no contexto.

## Frontend

### `DetailLayout.DetailFieldRow`

Renderiza como `div` (não `p`) porque alguns valores passados são blocos
(listas, `Stack`s), que não podem ficar aninhados dentro de um parágrafo HTML.

### Rotas (`AppRoutes.tsx`)

As rotas de **listagem** de Famílias, Cestas, Roupas, Documentação, Jurídico,
Psicológico, Voluntários externos e os módulos de Admin (Usuários/Cargos/
Permissões) não aparecem como `<Route>` individuais no arquivo — vêm do
registro único `MODULES` (`navigation/modules.ts`), renderizado via `.map()`
mais abaixo, que já aplica o `PermissionGuard` por módulo. Só as rotas de
criação/edição/detalhe desses módulos aparecem explícitas ali.

### `AppLayout` — bottom navigation

A aba "Famílias" da barra inferior (mobile) só é renderizada quando
`can('FAMILIA:READ')` é verdadeiro. O drawer lateral e a home já filtram pelo
mesmo critério; sem esse filtro aqui também, a aba apareceria para qualquer
usuário autenticado e, ao tocar nela, levaria direto a `/403`.

### Módulos de Cesta e Roupa (`pages/cestas`, `pages/roupas`)

- **Listagens** (`CestasPage`, `RoupasPage`): quando abertas a partir do
  detalhe-hub de uma família (`?familia=:id`), restringem a lista àquela
  família e levam esse contexto adiante para a tela de criação.
- **`RoupaFormPage`**: só tem modo de criação — não existe `ROUPA:UPDATE` no
  RBAC atual (sem tela de edição). Aceita `?familia=:id` para pré-selecionar a
  família ao criar a partir do detalhe-hub (mesmo comportamento em
  `CestaFormPage`, que também suporta edição).
- **Detalhes** (`RoupaDetailPage`, `CestaDetailPage`): dados somente leitura,
  seguindo o padrão visual da tela de detalhes de Família; ações de
  Editar/Excluir aparecem conforme RBAC. `RoupaDetailPage` nunca mostra
  "Editar", pelo mesmo motivo do formulário.
