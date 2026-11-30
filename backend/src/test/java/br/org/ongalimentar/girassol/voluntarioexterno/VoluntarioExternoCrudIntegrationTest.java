package br.org.ongalimentar.girassol.voluntarioexterno;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import br.org.ongalimentar.girassol.TestcontainersConfiguration;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithMockUser(authorities = {
		"VOL_EXTERNO:READ", "VOL_EXTERNO:CREATE", "VOL_EXTERNO:UPDATE", "VOL_EXTERNO:DELETE" })
class VoluntarioExternoCrudIntegrationTest {

	@Autowired
	private WebApplicationContext context;
	@Autowired
	private VoluntarioExternoRepository repository;

	private MockMvc mvc;

	private static final String REQUEST = """
			{"nome":"Ana Costa","contato":"ana@example.org","frequencia":"Semanal","ativo":true,
			 "atividades":"Apoio no atendimento","areaAtuacao":"Atendimento"}
			""";

	@BeforeEach
	void setup() {
		repository.deleteAll();
		mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
	}

	@Test
	void criaListaFiltraDetalhaAtualizaEExclui() throws Exception {
		mvc.perform(post("/api/voluntarios-externos").contentType(MediaType.APPLICATION_JSON).content(REQUEST))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNumber())
				.andExpect(jsonPath("$.nome").value("Ana Costa"))
				.andExpect(jsonPath("$.ativo").value(true))
				.andExpect(jsonPath("$.atividades").value("Apoio no atendimento"));

		Long id = repository.findAll().get(0).getId();
		mvc.perform(get("/api/voluntarios-externos").param("q", "ana"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[0].nome").value("Ana Costa"))
				.andExpect(jsonPath("$.totalElements").value(1))
				.andExpect(jsonPath("$.page").value(0));

		mvc.perform(get("/api/voluntarios-externos/" + id))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.areaAtuacao").value("Atendimento"));

		mvc.perform(put("/api/voluntarios-externos/" + id).contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"nome":"Ana Souza","contato":"ana@example.org","frequencia":"Mensal","ativo":false,
						 "atividades":"Apoio","areaAtuacao":"Cozinha"}
						"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nome").value("Ana Souza"))
				.andExpect(jsonPath("$.ativo").value(false));

		mvc.perform(delete("/api/voluntarios-externos/" + id)).andExpect(status().isNoContent());
		mvc.perform(get("/api/voluntarios-externos/" + id))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.message").value(containsString("não encontrado")));
	}

	@Test
	void validaNomeEEstadoAtivo() throws Exception {
		mvc.perform(post("/api/voluntarios-externos").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"\",\"ativo\":null}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fieldErrors[?(@.field=='nome')]").exists())
				.andExpect(jsonPath("$.fieldErrors[?(@.field=='ativo')]").exists());
	}

	@Test
	@WithMockUser(authorities = "VOL_EXTERNO:READ")
	void impedeCriacaoSemPermissao() throws Exception {
		mvc.perform(post("/api/voluntarios-externos").contentType(MediaType.APPLICATION_JSON).content(REQUEST))
				.andExpect(status().isForbidden());
	}
}
