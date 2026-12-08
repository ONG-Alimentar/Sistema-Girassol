package br.org.ongalimentar.girassol.documentos;

import java.nio.charset.StandardCharsets;
import java
        .time.LocalDate;

import static org.hamcrest
        .Matchers.containsString;
import org.junit.jupiter
        .api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import br.org.ongalimentar.girassol.TestcontainersConfiguration;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithMockUser(authorities = {
    "DOCUMENTACAO:READ",
    "DOCUMENTACAO:CREATE",
    "DOCUMENTACAO:UPDATE",
    "DOCUMENTACAO:DELETE"
})
class DocumentoCrudIntegrationTest {

    private static final String BASE_PATH = "/api/documentos";

    private static final byte[] CONTEUDO_ORIGINAL = {
        10, 20, 30, 40
    };

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private DocumentoRepository repository;

    private MockMvc mvc;

    @BeforeEach
    void setup() {
        repository.deleteAll();

        mvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    private MockMultipartFile dados(String json) {
        return new MockMultipartFile(
            "dados",
            "",
            MediaType.APPLICATION_JSON_VALUE,
            json.getBytes(StandardCharsets.UTF_8)
        );
    }

    private MockMultipartFile arquivo(
            String nome,
            String contentType,
            byte[] conteudo) {

        return new MockMultipartFile(
            "arquivo",
            nome,
            contentType,
            conteudo
        );
    }

    private MockMultipartFile arquivoOriginal() {
        return arquivo(
            "estatuto.pdf",
            MediaType.APPLICATION_PDF_VALUE,
            CONTEUDO_ORIGINAL
        );
    }

    private MockMultipartFile dadosValidos() {
        return dados("""
            {
                "nome": "Estatuto da ONG",
                "descricao": "Documento institucional"
            }
            """);
    }

    private Long criarRetornandoId() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
                .file(arquivoOriginal())
        ).andExpect(status().isCreated());

        return repository.findAll().getFirst().getId();
    }

    private Long persistirDocumento() {
        Documento documento = new Documento();

        documento.setNome("Estatuto da ONG");
        documento.setDescricao("Documento institucional");
        documento.setArquivo(CONTEUDO_ORIGINAL);
        documento.setNomeArquivo("estatuto.pdf");
        documento.setContentType("application/pdf");

        return repository.save(documento).getId();
    }

    @Test
    void criaEListaNoFormatoPaginado() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
                .file(arquivoOriginal())
        )
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isNumber())
            .andExpect(jsonPath("$.nome").value("Estatuto da ONG"))
            .andExpect(jsonPath("$.nomeArquivo").value("estatuto.pdf"))
            .andExpect(jsonPath("$.contentType").value("application/pdf"))
            .andExpect(jsonPath("$.dataUpload").value(LocalDate.now().toString()))
            .andExpect(jsonPath("$.arquivo").doesNotExist());

        mvc.perform(get(BASE_PATH))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.page").value(0))
            .andExpect(jsonPath("$.content[0].nome").value("Estatuto da ONG"))
            .andExpect(jsonPath("$.content[0].arquivo").doesNotExist());
    }

    @Test
    void buscaDocumentoPorId() throws Exception {
        Long id = criarRetornandoId();

        mvc.perform(get(BASE_PATH + "/" + id))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nome").value("Estatuto da ONG"))
            .andExpect(jsonPath("$.descricao").value("Documento institucional"))
            .andExpect(jsonPath("$.nomeArquivo").value("estatuto.pdf"))
            .andExpect(jsonPath("$.arquivo").doesNotExist());
    }

    @Test
    void filtraDocumentosPorNome() throws Exception {
        criarRetornandoId();

        mvc.perform(get(BASE_PATH).param("q", "ESTATUTO"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1));

        mvc.perform(get(BASE_PATH).param("q", "inexistente"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void baixaArquivoComConteudoOriginal() throws Exception {
        Long id = criarRetornandoId();

        mvc.perform(get(BASE_PATH + "/" + id + "/download"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_PDF))
            .andExpect(content().bytes(CONTEUDO_ORIGINAL))
            .andExpect(header().string(
                HttpHeaders.CONTENT_DISPOSITION,
                containsString("estatuto.pdf")
            ));
    }

    @Test
    void atualizaDocumentoSemSubstituirArquivo() throws Exception {
        Long id = criarRetornandoId();

        Documento original = repository.findById(id).orElseThrow();

        mvc.perform(
            multipart(HttpMethod.PUT, BASE_PATH + "/" + id)
                .file(dados("""
                    {
                        "nome": "Estatuto atualizado",
                        "descricao": "Nova descrição"
                    }
                    """))
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nome").value("Estatuto atualizado"))
            .andExpect(jsonPath("$.descricao").value("Nova descrição"))
            .andExpect(jsonPath("$.nomeArquivo").value("estatuto.pdf"))
            .andExpect(jsonPath("$.contentType").value("application/pdf"))
            .andExpect(jsonPath("$.dataUpload")
                .value(original.getDataUpload().toString()));

        mvc.perform(get(BASE_PATH + "/" + id + "/download"))
            .andExpect(status().isOk())
            .andExpect(content().bytes(CONTEUDO_ORIGINAL));
    }

    @Test
    void atualizaDocumentoSubstituindoArquivo() throws Exception {
        Long id = criarRetornandoId();

        // Usa uma data anterior para verificar se ela será atualizada.
        Documento original = repository.findById(id).orElseThrow();
        original.setDataUpload(LocalDate.now().minusDays(1));
        repository.save(original);

        byte[] novoConteudo = { 50, 60, 70 };

        mvc.perform(
            multipart(HttpMethod.PUT, BASE_PATH + "/" + id)
                .file(dadosValidos())
                .file(arquivo("novo.png", "image/png", novoConteudo))
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nomeArquivo").value("novo.png"))
            .andExpect(jsonPath("$.contentType").value("image/png"))
            .andExpect(jsonPath("$.dataUpload")
                .value(LocalDate.now().toString()));

        mvc.perform(get(BASE_PATH + "/" + id + "/download"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.IMAGE_PNG))
            .andExpect(content().bytes(novoConteudo));
    }

    @Test
    void permiteCadastroSemDescricao() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dados("""
                    {"nome": "Estatuto"}
                    """))
                .file(arquivoOriginal())
        ).andExpect(status().isCreated());
    }

    @Test
    void rejeitaCadastroSemNome() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dados("""
                    {"nome": ""}
                    """))
                .file(arquivoOriginal())
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400))
            .andExpect(jsonPath("$.fieldErrors[?(@.field=='nome')]").exists());
    }

    @Test
    void rejeitaCadastroSemArquivo() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[?(@.field=='arquivo')]").exists());
    }

    @Test
    void rejeitaArquivoVazio() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
                .file(arquivo(
                    "vazio.pdf",
                    "application/pdf",
                    new byte[0]
                ))
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[?(@.field=='arquivo')]").exists());
    }

    @Test
    void rejeitaFormatoNaoPermitido() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
                .file(arquivo(
                    "documento.txt",
                    "text/plain",
                    CONTEUDO_ORIGINAL
                ))
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[?(@.field=='arquivo')]").exists());
    }

    @Test
    void rejeitaArquivoMaiorQueLimite() throws Exception {
        byte[] conteudo = new byte[10 * 1024 * 1024 + 1];

        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
                .file(arquivo(
                    "grande.pdf",
                    "application/pdf",
                    conteudo
                ))
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[?(@.field=='arquivo')]").exists());
    }

    @Test
    void rejeitaRequisicaoSemParteDados() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(arquivoOriginal())
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[?(@.field=='dados')]").exists());
    }

    @Test
    void buscaInexistenteRetorna404() throws Exception {
        mvc.perform(get(BASE_PATH + "/999999"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.path")
                .value(BASE_PATH + "/999999"));
    }

    @Test
    void excluiDocumento() throws Exception {
        Long id = criarRetornandoId();

        mvc.perform(delete(BASE_PATH + "/" + id))
            .andExpect(status().isNoContent());

        mvc.perform(get(BASE_PATH + "/" + id))
            .andExpect(status().isNotFound());

        mvc.perform(get(BASE_PATH + "/" + id + "/download"))
            .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(authorities = "FAMILIA:READ")
    void semPermissaoDeLeituraRetorna403() throws Exception {
        Long id = persistirDocumento();

        mvc.perform(get(BASE_PATH))
            .andExpect(status().isForbidden());

        mvc.perform(get(BASE_PATH + "/" + id))
            .andExpect(status().isForbidden());

        mvc.perform(get(BASE_PATH + "/" + id + "/download"))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "DOCUMENTACAO:READ")
    void semPermissaoDeCriarRetorna403() throws Exception {
        mvc.perform(
            multipart(BASE_PATH)
                .file(dadosValidos())
                .file(arquivoOriginal())
        ).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "DOCUMENTACAO:READ")
    void semPermissaoDeAtualizarRetorna403() throws Exception {
        Long id = persistirDocumento();

        mvc.perform(
            multipart(HttpMethod.PUT, BASE_PATH + "/" + id)
                .file(dadosValidos())
        ).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "DOCUMENTACAO:READ")
    void semPermissaoDeExcluirRetorna403() throws Exception {
        Long id = persistirDocumento();

        mvc.perform(delete(BASE_PATH + "/" + id))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithAnonymousUser
    void semAutenticacaoRetorna401() throws Exception {
        mvc.perform(get(BASE_PATH))
            .andExpect(status().isUnauthorized());
    }
}