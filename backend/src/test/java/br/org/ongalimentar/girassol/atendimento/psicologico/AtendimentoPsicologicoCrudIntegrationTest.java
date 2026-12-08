package br.org.ongalimentar.girassol.atendimento.psicologico;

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
import br.org.ongalimentar.girassol.atendimento.AtendimentoPsicologicoRepository;
import br.org.ongalimentar.girassol.familia.Dependente;
import br.org.ongalimentar.girassol.familia.Familia;
import br.org.ongalimentar.girassol.familia.FamiliaRepository;
import br.org.ongalimentar.girassol.rbac.Usuario;
import br.org.ongalimentar.girassol.rbac.UsuarioRepository;

/**
 * Valida o CRUD de {@code /api/atendimentos-psicologicos}: ciclo completo,
 * filtros de listagem, validação (400), não-encontrado (404) e barreira RBAC (403).
 */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithMockUser(authorities = {
        "PSICOLOGICO:READ",
        "PSICOLOGICO:CREATE",
        "PSICOLOGICO:UPDATE",
        "PSICOLOGICO:DELETE"
})
class AtendimentoPsicologicoCrudIntegrationTest {

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private AtendimentoPsicologicoRepository repository;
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
        familia.setNome("Família Pereira");
        Dependente dependente = new Dependente("Mariana Pereira", null, "Filha", null);
        familia.addDependente(dependente);
        Familia salva = familiaRepository.save(familia);
        familiaId = salva.getId();
        dependenteId = salva.getDependentes().get(0).getId();

        Usuario psicologo = new Usuario("Dr. Carlos", "carlos@example.org", "hash");
        profissionalId = usuarioRepository.save(psicologo).getId();

        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    private String umAtendimentoPsicologico() {
        return """
				{
					"familiaId": %d,
					"profissionalId": %d,
					"dependenteId": %d,
					"dataHora": "2026-04-05T10:00:00",
					"dataHoraRetorno": "2026-04-19T10:00:00",
					"modalidade": "PRESENCIAL",
					"descricaoDoCaso": "Acolhimento inicial",
					"condicoesInvestigadas": "Ansiedade",
					"diagnosticosPrevios": "Nenhum diagnóstico prévio",
					"historicoSubstancias": "Nega uso",
					"internacao": "Sem histórico"
				}
				""".formatted(familiaId, profissionalId, dependenteId);
    }

    @Test
    void criaEListaNoFormatoPaginadoComRelacionamentosResolvidos() throws Exception {
        mvc.perform(post("/api/atendimentos-psicologicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(umAtendimentoPsicologico()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.familiaId").value(familiaId))
                .andExpect(jsonPath("$.familiaNome").value("Família Pereira"))
                .andExpect(jsonPath("$.profissionalNome").value("Dr. Carlos"))
                .andExpect(jsonPath("$.dependenteNome").value("Mariana Pereira"))
                .andExpect(jsonPath("$.condicoesInvestigadas").value("Ansiedade"));

        mvc.perform(get("/api/atendimentos-psicologicos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].familiaNome").value("Família Pereira"))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.page").value(0));
    }

    @Test
    void buscaAtualizaEExclui() throws Exception {
        Long id = criarRetornandoId();

        mvc.perform(get("/api/atendimentos-psicologicos/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.diagnosticosPrevios").value("Nenhum diagnóstico prévio"));

        mvc.perform(put("/api/atendimentos-psicologicos/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
								{
									"familiaId": %d,
									"profissionalId": %d,
									"dependenteId": null,
									"dataHora": "2026-04-05T10:00:00",
									"modalidade": null,
									"condicoesInvestigadas": "Ansiedade generalizada"
								}
								""".formatted(familiaId, profissionalId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dependenteId").doesNotExist())
                .andExpect(jsonPath("$.modalidade").doesNotExist())
                .andExpect(jsonPath("$.condicoesInvestigadas").value("Ansiedade generalizada"));

        mvc.perform(delete("/api/atendimentos-psicologicos/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/atendimentos-psicologicos/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void anexaBaixaERemoveDocumentosPreservandoDadosDoAtendimento() throws Exception {
        Long id = criarRetornandoId();

        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo", "laudo_mariana.pdf", "application/pdf", "conteudo-fake-do-laudo".getBytes());

        String responseJson = mvc.perform(multipart("/api/atendimentos-psicologicos/" + id + "/documentos")
                        .file(arquivo)
                        .param("tipoDocumento", "LAUDO"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.documentos.length()").value(1))
                .andExpect(jsonPath("$.documentos[0].tipoDocumento").value("LAUDO"))
                .andExpect(jsonPath("$.documentos[0].nomeDocumento").value("laudo_mariana.pdf"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Integer documentoId = com.jayway.jsonpath.JsonPath.read(responseJson, "$.documentos[0].id");

        byte[] baixado = mvc.perform(get("/api/atendimentos-psicologicos/" + id + "/documentos/" + documentoId + "/arquivo"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"))
                .andExpect(header().string("Content-Disposition", containsString("laudo_mariana.pdf")))
                .andReturn()
                .getResponse()
                .getContentAsByteArray();
        assertEquals("conteudo-fake-do-laudo", new String(baixado));

        mvc.perform(delete("/api/atendimentos-psicologicos/" + id + "/documentos/" + documentoId))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/atendimentos-psicologicos/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentos.length()").value(0));
    }

    @Test
    void filtraPorFamiliaProfissionalEPeriodo() throws Exception {
        criarRetornandoId();

        Familia outra = new Familia();
        outra.setNome("Outra Família");
        Long outraId = familiaRepository.save(outra).getId();

        mvc.perform(get("/api/atendimentos-psicologicos").param("familia", String.valueOf(outraId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        mvc.perform(get("/api/atendimentos-psicologicos")
                        .param("familia", String.valueOf(familiaId))
                        .param("profissional", String.valueOf(profissionalId))
                        .param("startDate", "2026-04-01")
                        .param("endDate", "2026-04-30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void validacaoRetorna400QuandoCamposObrigatoriosFaltam() throws Exception {
        mvc.perform(post("/api/atendimentos-psicologicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"familiaId\":%d}".formatted(familiaId)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors[?(@.field=='profissionalId')]").exists());
    }

    @Test
    void buscaInexistenteRetorna404NoFormatoApiError() throws Exception {
        mvc.perform(get("/api/atendimentos-psicologicos/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value(containsString("não encontrad")))
                .andExpect(jsonPath("$.path").value("/api/atendimentos-psicologicos/999999"));
    }

    @Test
    @WithMockUser(authorities = "ATENDIMENTO_PSICOLOGICO:READ")
    void semPermissaoDeCriarRetorna403() throws Exception {
        mvc.perform(post("/api/atendimentos-psicologicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(umAtendimentoPsicologico()))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "ATENDIMENTO_JURIDICO:READ")
    void garanteSigiloRetornando403ComPermissaoApenasJuridica() throws Exception {
        mvc.perform(get("/api/atendimentos-psicologicos"))
                .andExpect(status().isForbidden());
    }

    private Long criarRetornandoId() throws Exception {
        mvc.perform(post("/api/atendimentos-psicologicos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(umAtendimentoPsicologico()))
                .andExpect(status().isCreated());
        return repository.findAll().get(0).getId();
    }
}