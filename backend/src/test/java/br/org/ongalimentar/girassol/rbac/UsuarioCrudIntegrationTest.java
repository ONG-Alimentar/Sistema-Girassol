package br.org.ongalimentar.girassol.rbac;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

import br.org.ongalimentar.girassol.atendimento.AtendimentoJuridico;
import br.org.ongalimentar.girassol.atendimento.AtendimentoJuridicoRepository;
import br.org.ongalimentar.girassol.atendimento.AtendimentoPsicologico;
import br.org.ongalimentar.girassol.atendimento.AtendimentoPsicologicoRepository;
import br.org.ongalimentar.girassol.auth.SenhaResetToken;
import br.org.ongalimentar.girassol.auth.SenhaResetTokenRepository;
import br.org.ongalimentar.girassol.familia.Familia;
import br.org.ongalimentar.girassol.familia.FamiliaRepository;
import br.org.ongalimentar.girassol.visita.Visita;
import br.org.ongalimentar.girassol.visita.VisitaRepository;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import br.org.ongalimentar.girassol.TestcontainersConfiguration;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@WithMockUser(authorities = { "USUARIO:READ", "USUARIO:CREATE", "USUARIO:UPDATE", "USUARIO:DELETE" })
class UsuarioCrudIntegrationTest {

	@Autowired
	private WebApplicationContext context;
	@Autowired
	private UsuarioRepository usuarioRepository;
	@Autowired
	private CargoRepository cargoRepository;
	@Autowired
	private PermissaoRepository permissaoRepository;
	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private AtendimentoJuridicoRepository atendimentoJuridicoRepository;

	@Autowired
	private AtendimentoPsicologicoRepository atendimentoPsicologicoRepository;

	@Autowired
	private VisitaRepository visitaRepository;

	@Autowired
	private SenhaResetTokenRepository senhaResetTokenRepository;

	@Autowired
	private FamiliaRepository familiaRepository;

	private MockMvc mvc;
	private Long cargoId;

	@BeforeEach
	void setup() {
		limparVinculosEUsuarios();
		cargoRepository.deleteAll();
		permissaoRepository.deleteAll();

		cargoId = cargoRepository.save(new Cargo("GERENTE")).getId();
		mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
	}

	// Alguns testes exercitam exclusões bloqueadas por vínculo (atendimento/visita) e por
	// isso deixam usuário e vínculo intactos propositalmente; sem esta limpeza após cada
	// teste, esses registros vazam para outras classes de teste que reutilizam o mesmo
	// Postgres de Testcontainers e falham ao tentar excluir usuários ainda referenciados.
	@AfterEach
	void limpar() {
		limparVinculosEUsuarios();
	}

	private void limparVinculosEUsuarios() {
		atendimentoJuridicoRepository.deleteAll();
		atendimentoPsicologicoRepository.deleteAll();
		visitaRepository.deleteAll();
		senhaResetTokenRepository.deleteAll();

		usuarioRepository.deleteAll();
	}

	/** Cria um usuário administrador ativo (cargo com USUARIO:UPDATE) e devolve seu id. */
	private Long criarAdministrador(String nome, String email) {
		Permissao admin = permissaoRepository.findByCodigo("USUARIO:UPDATE")
				.orElseGet(() -> permissaoRepository.save(new Permissao("USUARIO:UPDATE")));
		Cargo cargo = cargoRepository.findByNome("ADMINISTRADOR").orElseGet(() -> {
			Cargo novo = new Cargo("ADMINISTRADOR");
			novo.adicionarPermissao(admin);
			return cargoRepository.save(novo);
		});
		Usuario usuario = new Usuario(nome, email, passwordEncoder.encode("segredo123"));
		// Lado dono (usuario_cargo) basta e evita tocar a coleção lazy de um cargo destacado.
		usuario.getCargos().add(cargo);
		return usuarioRepository.save(usuario).getId();
	}

	private Usuario criarUsuario(String nome, String email) {
		Usuario usuario = new Usuario(
				nome,
				email,
				passwordEncoder.encode("segredo123"));

		return usuarioRepository.save(usuario);
	}

	private Familia criarFamilia() {
		Familia familia = new Familia();
		familia.setNome("Família de teste");

		return familiaRepository.save(familia);
	}

	@Test
	void naoPermiteExcluirUsuarioComAtendimentoJuridico() throws Exception {
		Usuario usuario = criarUsuario("Profissional", "profissional@ong.org");
		Familia familia = criarFamilia();

		AtendimentoJuridico atendimento = new AtendimentoJuridico(
				familia,
				usuario,
				LocalDateTime.now());

		atendimentoJuridicoRepository.save(atendimento);

		mvc.perform(delete("/api/usuarios/" + usuario.getId()))
				.andExpect(status().isConflict());

		org.junit.jupiter.api.Assertions.assertTrue(
				usuarioRepository.existsById(usuario.getId()));

		org.junit.jupiter.api.Assertions.assertTrue(
				atendimentoJuridicoRepository.existsByProfissional_Id(usuario.getId()));
	}

	@Test
	void naoPermiteExcluirUsuarioComAtendimentoPsicologico() throws Exception {
		Usuario usuario = criarUsuario("Psicologo", "psicologo@ong.org");
		Familia familia = criarFamilia();

		AtendimentoPsicologico atendimento = new AtendimentoPsicologico(
				familia,
				usuario,
				LocalDateTime.now());

		atendimentoPsicologicoRepository.save(atendimento);

		mvc.perform(delete("/api/usuarios/" + usuario.getId()))
				.andExpect(status().isConflict());

		org.junit.jupiter.api.Assertions.assertTrue(
				usuarioRepository.existsById(usuario.getId()));

		org.junit.jupiter.api.Assertions.assertTrue(
				atendimentoPsicologicoRepository.existsByProfissional_Id(usuario.getId()));
	}

	@Test
	void naoPermiteExcluirUsuarioComVisita() throws Exception {
		Usuario usuario = criarUsuario("Responsavel", "responsavel@ong.org");

		Visita visita = new Visita(usuario, LocalDate.now());
		visitaRepository.save(visita);

		mvc.perform(delete("/api/usuarios/" + usuario.getId()))
				.andExpect(status().isConflict());

		org.junit.jupiter.api.Assertions.assertTrue(
				usuarioRepository.existsById(usuario.getId()));

		org.junit.jupiter.api.Assertions.assertTrue(
				visitaRepository.existsByCriadoPor_Id(usuario.getId()));
	}

	@Test
	void excluiUsuarioERemoveSeusTokensDeRedefinicao() throws Exception {
		Usuario usuario = criarUsuario("Usuario", "usuario@ong.org");

		SenhaResetToken tokenNaoUsado = new SenhaResetToken(
				usuario,
				"hash-nao-usado",
				Instant.now().plusSeconds(3600));

		SenhaResetToken tokenUsado = new SenhaResetToken(
				usuario,
				"hash-usado",
				Instant.now().plusSeconds(3600));

		tokenUsado.setUsado(true);

		senhaResetTokenRepository.save(tokenNaoUsado);
		senhaResetTokenRepository.save(tokenUsado);

		mvc.perform(delete("/api/usuarios/" + usuario.getId()))
				.andExpect(status().isNoContent());

		org.junit.jupiter.api.Assertions.assertFalse(
				usuarioRepository.existsById(usuario.getId()));

		org.junit.jupiter.api.Assertions.assertEquals(
				0,
				senhaResetTokenRepository.count());
	}

	@Test
	void excluiUsuarioSemExcluirSeusCargos() throws Exception {
		Usuario usuario = criarUsuario("Usuario", "usuario.cargo@ong.org");

		Cargo cargo = cargoRepository.findById(cargoId)
				.orElseThrow();

		usuario.getCargos().add(cargo);
		usuarioRepository.save(usuario);

		mvc.perform(delete("/api/usuarios/" + usuario.getId()))
				.andExpect(status().isNoContent());

		org.junit.jupiter.api.Assertions.assertFalse(
				usuarioRepository.existsById(usuario.getId()));

		org.junit.jupiter.api.Assertions.assertTrue(
				cargoRepository.existsById(cargoId));
	}

	@Test
	void criaComCargoListaAtualizaEExclui() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\",\"senha\":\"segredo123\",\"cargoIds\":["
						+ cargoId + "]}"))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.nome").value("Ana"))
				.andExpect(jsonPath("$.email").value("ana@ong.org"))
				.andExpect(jsonPath("$.ativo").value(true))
				.andExpect(jsonPath("$.cargos[0].nome").value("GERENTE"))
				.andExpect(jsonPath("$.senha").doesNotExist())
				.andExpect(jsonPath("$.senhaHash").doesNotExist());

		Long id = usuarioRepository.findAll().get(0).getId();
		String hashOriginal = usuarioRepository.findById(id).orElseThrow().getSenhaHash();

		mvc.perform(get("/api/usuarios/" + id))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.email").value("ana@ong.org"));

		// Update sem senha mantém o hash atual; muda nome e desativa.
		mvc.perform(put("/api/usuarios/" + id).contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana Maria\",\"email\":\"ana@ong.org\",\"ativo\":false,\"cargoIds\":[]}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nome").value("Ana Maria"))
				.andExpect(jsonPath("$.ativo").value(false))
				.andExpect(jsonPath("$.cargos.length()").value(0));

		org.junit.jupiter.api.Assertions.assertEquals(hashOriginal,
				usuarioRepository.findById(id).orElseThrow().getSenhaHash(),
				"A senha não deveria mudar quando omitida no update.");

		mvc.perform(delete("/api/usuarios/" + id)).andExpect(status().isNoContent());
		mvc.perform(get("/api/usuarios/" + id)).andExpect(status().isNotFound());
	}

	@Test
	void senhaTrocadaEhHasheadaERetornaEncodeDiferente() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\",\"senha\":\"segredo123\"}"))
				.andExpect(status().isCreated());
		Long id = usuarioRepository.findAll().get(0).getId();

		mvc.perform(put("/api/usuarios/" + id).contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\",\"senha\":\"nova-senha-456\"}"))
				.andExpect(status().isOk());

		String hash = usuarioRepository.findById(id).orElseThrow().getSenhaHash();
		org.junit.jupiter.api.Assertions.assertNotEquals("nova-senha-456", hash, "A senha deve ser hasheada.");
		org.junit.jupiter.api.Assertions.assertTrue(passwordEncoder.matches("nova-senha-456", hash));
	}

	@Test
	void criarSemSenhaRetorna400ComErroNoCampoSenha() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400))
				.andExpect(jsonPath("$.fieldErrors[?(@.field=='senha')]").exists());
	}

	@Test
	void senhaCurtaRetorna400ComErroNoCampoSenha() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\",\"senha\":\"123\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fieldErrors[?(@.field=='senha')]").exists());
	}

	@Test
	void naoPermiteExcluirOUltimoAdministrador() throws Exception {
		Long id = criarAdministrador("Admin", "admin@ong.org");

		mvc.perform(delete("/api/usuarios/" + id)).andExpect(status().isConflict());
		org.junit.jupiter.api.Assertions.assertTrue(usuarioRepository.existsById(id),
				"O último administrador não deve ser excluído.");
	}

	@Test
	void naoPermiteDesativarOUltimoAdministrador() throws Exception {
		Long id = criarAdministrador("Admin", "admin@ong.org");
		Long adminCargo = cargoRepository.findByNome("ADMINISTRADOR").orElseThrow().getId();

		mvc.perform(put("/api/usuarios/" + id).contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Admin\",\"email\":\"admin@ong.org\",\"ativo\":false,\"cargoIds\":["
						+ adminCargo + "]}"))
				.andExpect(status().isConflict());
		org.junit.jupiter.api.Assertions.assertTrue(usuarioRepository.findById(id).orElseThrow().isAtivo(),
				"O último administrador não deve ser desativado.");
	}

	@Test
	void permiteExcluirUmAdministradorQuandoHaOutro() throws Exception {
		criarAdministrador("Admin 1", "admin1@ong.org");
		Long id2 = criarAdministrador("Admin 2", "admin2@ong.org");

		mvc.perform(delete("/api/usuarios/" + id2)).andExpect(status().isNoContent());
		org.junit.jupiter.api.Assertions.assertEquals(1, usuarioRepository.count());
	}

	@Test
	void emailInvalidoRetorna400ComErroPorCampo() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"nao-e-email\",\"senha\":\"segredo123\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fieldErrors[?(@.field=='email')]").exists());
	}

	@Test
	void filtraPorNomeOuEmail() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\",\"senha\":\"segredo123\"}"))
				.andExpect(status().isCreated());
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Bruno\",\"email\":\"bruno@ong.org\",\"senha\":\"segredo123\"}"))
				.andExpect(status().isCreated());

		mvc.perform(get("/api/usuarios").param("q", "bruno@ong"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.totalElements").value(1))
				.andExpect(jsonPath("$.content[0].nome").value("Bruno"));
	}

	@Test
	@WithMockUser(authorities = "USUARIO:READ")
	void semPermissaoDeCriarRetorna403() throws Exception {
		mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
				.content("{\"nome\":\"Ana\",\"email\":\"ana@ong.org\",\"senha\":\"segredo123\"}"))
				.andExpect(status().isForbidden());
	}
}
