package br.org.ongalimentar.girassol.voluntario;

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

	@BeforeEach
	void setup() {
		repository.deleteAll();
		mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
	}

	private String voluntario(String nome, boolean ativo) {
		return """
				{"nomeCompleto":"%s","contato":"(53) 99999-9999","frequencia":"Semanal",
				"ativo":%s,"atividadesDesenvolvidas":"Preparo de refeições","areaAtuacao":"Cozinha"}
				""".formatted(nome, ativo);
	}

	@Test
	void executaCrudPaginadoComBuscaEDataDeAtualizacao() throws Exception {
		mvc.perform(post("/api/voluntarios-externos")
				.contentType(MediaType.APPLICATION_JSON)
				.content(voluntario("Ana Maria", true)))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.nomeCompleto").value("Ana Maria"))
				.andExpect(jsonPath("$.ativo").value(true))
				.andExpect(jsonPath("$.atualizadoEm").isNotEmpty());

		mvc.perform(get("/api/voluntarios-externos").param("q", "cozinha"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[0].nomeCompleto").value("Ana Maria"))
				.andExpect(jsonPath("$.totalElements").value(1))
				.andExpect(jsonPath("$.page").value(0));

		Long id = repository.findAll().get(0).getId();
		mvc.perform(get("/api/voluntarios-externos/" + id))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.areaAtuacao").value("Cozinha"));

		mvc.perform(put("/api/voluntarios-externos/" + id)
				.contentType(MediaType.APPLICATION_JSON)
				.content(voluntario("Ana Maria Silva", false)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nomeCompleto").value("Ana Maria Silva"))
				.andExpect(jsonPath("$.ativo").value(false));

		mvc.perform(delete("/api/voluntarios-externos/" + id)).andExpect(status().isNoContent());
		mvc.perform(get("/api/voluntarios-externos/" + id)).andExpect(status().isNotFound());
	}

	@Test
	void validaNomeECriaEListaCadastroValido() throws Exception {
		mvc.perform(post("/api/voluntarios-externos")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"nomeCompleto":" ","contato":null,"frequencia":null,
						"ativo":true,"atividadesDesenvolvidas":null,"areaAtuacao":null}
						"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fieldErrors[?(@.field=='nomeCompleto')]").exists());

		mvc.perform(post("/api/voluntarios-externos")
				.contentType(MediaType.APPLICATION_JSON)
				.content(voluntario("Sem permissão", true)))
				.andExpect(status().isCreated());

		mvc.perform(get("/api/voluntarios-externos"))
				.andExpect(status().isOk());
	}

	@Test
	@WithMockUser(authorities = "VOL_EXTERNO:READ")
	void negaCriacaoSemPermissao() throws Exception {
		mvc.perform(post("/api/voluntarios-externos")
				.contentType(MediaType.APPLICATION_JSON)
				.content(voluntario("Sem permissão", true)))
				.andExpect(status().isForbidden())
				.andExpect(jsonPath("$.message").value(containsString("negado")));
	}
}
