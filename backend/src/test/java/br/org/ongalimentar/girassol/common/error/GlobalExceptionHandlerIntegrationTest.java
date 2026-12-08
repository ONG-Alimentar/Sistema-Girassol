package br.org.ongalimentar.girassol.common.error;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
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
import br.org.ongalimentar.girassol.familia.Familia;
import br.org.ongalimentar.girassol.familia.FamiliaRepository;
import br.org.ongalimentar.girassol.familia.Telefone;

/**
 * Cobre os cenários do issue #99: exceções de roteamento/HTTP e validações de negócio que lançam
 * {@link IllegalArgumentException} não podem mais ser mascaradas como 500 pelo catch-all.
 */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithMockUser(authorities = { "FAMILIA:READ", "FAMILIA:CREATE", "FAMILIA:UPDATE" })
class GlobalExceptionHandlerIntegrationTest {

	@Autowired
	private WebApplicationContext context;
	@Autowired
	private FamiliaRepository repository;

	private MockMvc mvc;

	@BeforeEach
	void setup() {
		repository.deleteAll();
		mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
	}

	@Test
	void rotaInexistenteRetorna404() throws Exception {
		mvc.perform(get("/api/rota-que-nao-existe"))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.status").value(404));
	}

	@Test
	void metodoNaoSuportadoRetorna405() throws Exception {
		Long id = criarFamilia().getId();

		mvc.perform(patch("/api/familias/" + id).contentType(MediaType.APPLICATION_JSON).content("{}"))
				.andExpect(status().isMethodNotAllowed())
				.andExpect(jsonPath("$.status").value(405));
	}

	@Test
	void mediaTypeNaoSuportadoRetorna415() throws Exception {
		mvc.perform(post("/api/cargos").contentType(MediaType.TEXT_PLAIN).content("nome=Teste"))
				.andExpect(status().isUnsupportedMediaType())
				.andExpect(jsonPath("$.status").value(415));
	}

	@Test
	void jsonMalformadoRetorna400() throws Exception {
		mvc.perform(post("/api/familias").contentType(MediaType.APPLICATION_JSON).content("{\"nome\": "))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400));
	}

	@Test
	void telefoneDeOutraFamiliaRetorna400() throws Exception {
		Familia outraFamilia = criarFamilia();
		outraFamilia.addTelefone(new Telefone("51999990000"));
		outraFamilia = repository.save(outraFamilia);
		Long telefoneDeOutraFamilia = outraFamilia.getTelefones().get(0).getId();

		Familia familia = criarFamilia();

		String payload = """
				{"nome":"Família Teste","telefones":[{"id":%d,"numero":"51988887777"}]}
				""".formatted(telefoneDeOutraFamilia);

		mvc.perform(put("/api/familias/" + familia.getId()).contentType(MediaType.APPLICATION_JSON).content(payload))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400))
				.andExpect(jsonPath("$.message").value("Telefone não pertence à família: " + telefoneDeOutraFamilia));
	}

	@Test
	void telefoneRepetidoNoPayloadRetorna400() throws Exception {
		Familia familia = criarFamilia();
		familia.addTelefone(new Telefone("51999990000"));
		familia = repository.save(familia);
		Long telefoneId = familia.getTelefones().get(0).getId();

		String payload = """
				{"nome":"Família Teste","telefones":[{"id":%d,"numero":"51988887777"},{"id":%d,"numero":"51977776666"}]}
				""".formatted(telefoneId, telefoneId);

		mvc.perform(put("/api/familias/" + familia.getId()).contentType(MediaType.APPLICATION_JSON).content(payload))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400))
				.andExpect(jsonPath("$.message").value("Telefone informado mais de uma vez: " + telefoneId));
	}

	private Familia criarFamilia() {
		Familia familia = new Familia();
		familia.setNome("Família Teste");
		return repository.save(familia);
	}
}
