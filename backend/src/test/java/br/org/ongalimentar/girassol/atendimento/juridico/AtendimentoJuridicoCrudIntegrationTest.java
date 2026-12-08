package br.org.ongalimentar.girassol.atendimento.juridico;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import br.org.ongalimentar.girassol.TestcontainersConfiguration;
import br.org.ongalimentar.girassol.atendimento.AtendimentoJuridicoRepository;
import br.org.ongalimentar.girassol.familia.Dependente;
import br.org.ongalimentar.girassol.familia.Familia;
import br.org.ongalimentar.girassol.familia.FamiliaRepository;
import br.org.ongalimentar.girassol.rbac.Usuario;
import br.org.ongalimentar.girassol.rbac.UsuarioRepository;

/**
 * Valida o CRUD de {@code /api/atendimentos-juridicos}: ciclo completo,
 * anexo e remoção de documentos via sub-recurso, filtros de listagem,
 * validação (400), não-encontrado (404) e barreira RBAC (403).
 */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithMockUser(authorities = {
        "JURIDICO:READ",
        "JURIDICO:CREATE",
        "JURIDICO:UPDATE",
        "JURIDICO:DELETE"
})
class AtendimentoJuridicoCrudIntegrationTest {

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private AtendimentoJuridicoRepository repository;
    @Autowired
    private FamiliaRepository familiaRepository;
    @Autowired
    private UsuarioRepository usuarioRepository;

    private MockMvc mvc;
    private Long familiaId;
    private Long dependenteId;
    private Long profissionalId;

    @BeforeEach
    void setup() {
        repository.deleteAll();
        familiaRepository.deleteAll();
        usuarioRepository.deleteAll();

        Familia familia = new Familia();
        familia.setNome("Família Silva");
        Dependente dependente = new Dependente("Lucas Silva", null, "Filho", null);
        familia.addDependente(dependente);
        Familia salva = familiaRepository.save(familia);
        familiaId = salva.getId();
        dependenteId = salva.getDependentes().get(0).getId();

        Usuario advogado = new Usuario("Dra. Ana", "ana@example.org", "hash");
        profissionalId = usuarioRepository.save(advogado).getId();

        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    private String umAtendimentoJuridico() {
        return """
				{
					"familiaId": %d,
					"profissionalId": %d,
					"dependenteId": %d,
					"dataHora": "2026-03-10T14:00:00",
					"dataHoraRetorno": "2026-04-10T14:00:00",
					"modalidade": "PRESENCIAL",
					"descricaoDoCaso": "Relato inicial",
					"bens": "Imóvel residencial",
					"partesEnvolvidas": "Parte contrária X",
					"orientacaoJuridica": "Orientação sobre guarda",
					"encaminhamento": "Defensoria Pública"
				}
				""".formatted(familiaId, profissionalId, dependenteId);
    }

    @Test
    void criaEListaNoFormatoPaginadoComRelacionamentosResolvidos() throws Exception {
        mvc.perform(post("/api/atendimentos-juridicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(umAtendimentoJuridico()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.familiaId").value(familiaId))
                .andExpect(jsonPath("$.familiaNome").value("Família Silva"))
                .andExpect(jsonPath("$.profissionalNome").value("Dra. Ana"))
                .andExpect(jsonPath("$.dependenteNome").value("Lucas Silva"))
                .andExpect(jsonPath("$.modalidade").value("PRESENCIAL"))
                .andExpect(jsonPath("$.documentos.length()").value(0));

        mvc.perform(get("/api/atendimentos-juridicos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].familiaNome").value("Família Silva"))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.page").value(0));
    }

    @Test
    void buscaAtualizaEExclui() throws Exception {
        Long id = criarRetornandoId();

        mvc.perform(get("/api/atendimentos-juridicos/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bens").value("Imóvel residencial"));

        mvc.perform(put("/api/atendimentos-juridicos/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
								{
									"familiaId": %d,
									"profissionalId": %d,
									"dependenteId": null,
									"dataHora": "2026-03-10T15:00:00",
									"modalidade": null,
									"orientacaoJuridica": "Nova orientação"
								}
								""".formatted(familiaId, profissionalId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dependenteId").doesNotExist())
                .andExpect(jsonPath("$.modalidade").doesNotExist())
                .andExpect(jsonPath("$.orientacaoJuridica").value("Nova orientação"));

        mvc.perform(delete("/api/atendimentos-juridicos/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/atendimentos-juridicos/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void anexaBaixaERemoveDocumentosPreservandoDadosDoAtendimento() throws Exception {
        Long id = criarRetornandoId();

        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo", "rg_lucas.pdf", "application/pdf", "conteudo-fake-do-rg".getBytes());

        String responseJson = mvc.perform(multipart("/api/atendimentos-juridicos/" + id + "/documentos")
                        .file(arquivo)
                        .param("tipoDocumento", "RG"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.documentos.length()").value(1))
                .andExpect(jsonPath("$.documentos[0].tipoDocumento").value("RG"))
                .andExpect(jsonPath("$.documentos[0].nomeDocumento").value("rg_lucas.pdf"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Integer documentoId = com.jayway.jsonpath.JsonPath.read(responseJson, "$.documentos[0].id");

        // PUT do atendimento não deve apagar o documento anexado
        mvc.perform(put("/api/atendimentos-juridicos/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
								{
									"familiaId": %d,
									"profissionalId": %d,
									"dataHora": "2026-03-10T14:00:00",
									"orientacaoJuridica": "Orientação editada"
								}
								""".formatted(familiaId, profissionalId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentos.length()").value(1))
                .andExpect(jsonPath("$.orientacaoJuridica").value("Orientação editada"));

        byte[] baixado = mvc.perform(get("/api/atendimentos-juridicos/" + id + "/documentos/" + documentoId + "/arquivo"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"))
                .andExpect(header().string("Content-Disposition", containsString("rg_lucas.pdf")))
                .andReturn()
                .getResponse()
                .getContentAsByteArray();
        assertEquals("conteudo-fake-do-rg", new String(baixado));

        mvc.perform(delete("/api/atendimentos-juridicos/" + id + "/documentos/" + documentoId))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/atendimentos-juridicos/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentos.length()").value(0));
    }

    @Test
    void filtraPorFamiliaModalidadeEPeriodo() throws Exception {
        criarRetornandoId();

        Familia outra = new Familia();
        outra.setNome("Outra Família");
        Long outraId = familiaRepository.save(outra).getId();

        mvc.perform(get("/api/atendimentos-juridicos").param("familia", String.valueOf(outraId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        mvc.perform(get("/api/atendimentos-juridicos")
                        .param("q", "silva")
                        .param("modalidade", "PRESENCIAL")
                        .param("startDate", "2026-03-01")
                        .param("endDate", "2026-03-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void validacaoRetorna400QuandoCamposObrigatoriosFaltam() throws Exception {
        mvc.perform(post("/api/atendimentos-juridicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"familiaId\":%d}".formatted(familiaId)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='profissionalId')]").exists());
    }

    @Test
    void buscaInexistenteRetorna404NoFormatoApiError() throws Exception {
        mvc.perform(get("/api/atendimentos-juridicos/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value(containsString("não encontrad")))
                .andExpect(jsonPath("$.path").value("/api/atendimentos-juridicos/999999"));
    }

    @Test
    @WithMockUser(authorities = "ATENDIMENTO_JURIDICO:READ")
    void semPermissaoDeCriarRetorna403() throws Exception {
        mvc.perform(post("/api/atendimentos-juridicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(umAtendimentoJuridico()))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "ATENDIMENTO_PSICOLOGICO:READ")
    void semPermissaoJuridicaRetorna403() throws Exception {
        mvc.perform(get("/api/atendimentos-juridicos"))
                .andExpect(status().isForbidden());
    }

    private Long criarRetornandoId() throws Exception {
        mvc.perform(post("/api/atendimentos-juridicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(umAtendimentoJuridico()))
                .andExpect(status().isCreated());
        return repository.findAll().get(0).getId();
    }
}