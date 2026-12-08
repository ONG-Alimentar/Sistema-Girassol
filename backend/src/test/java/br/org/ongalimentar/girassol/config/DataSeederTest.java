package br.org.ongalimentar.girassol.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import br.org.ongalimentar.girassol.TestcontainersConfiguration;
import br.org.ongalimentar.girassol.rbac.Cargo;
import br.org.ongalimentar.girassol.rbac.CargoRepository;
import br.org.ongalimentar.girassol.rbac.Permissao;
import br.org.ongalimentar.girassol.rbac.PermissaoRepository;
import br.org.ongalimentar.girassol.rbac.UsuarioRepository;

/**
 * Smoke test do seed RBAC: com o profile {@code dev} ativo, o {@link DataSeeder}
 * roda no startup e popula o catálogo de permissões, os cargos e o admin de dev
 * sem erro. (No profile padrão dos demais testes o seeder não roda.)
 */
@Transactional
@SpringBootTest
@ActiveProfiles("dev")
@Import(TestcontainersConfiguration.class)
class DataSeederTest {

	@Autowired
	private PermissaoRepository permissaoRepository;
	@Autowired
	private CargoRepository cargoRepository;
	@Autowired
	private UsuarioRepository usuarioRepository;

	@Autowired
	private DataSeeder dataSeeder;

	@Test
	void seedPopulaCatalogoCargosEAdmin() {
		assertEquals(49, permissaoRepository.count());

		assertTrue(cargoRepository.findByNome("ADMINISTRADOR").isPresent());
		assertTrue(cargoRepository.findByNome("ASSISTENTE_SOCIAL").isPresent());
		assertTrue(cargoRepository.findByNome("VOLUNTARIO_INTERNO").isPresent());
		assertTrue(cargoRepository.findByNome("ADVOGADA").isPresent());
		assertTrue(cargoRepository.findByNome("PSICOLOGO").isPresent());
		assertTrue(permissaoRepository.findByCodigo("DOCUMENTACAO:UPDATE").isPresent());
		assertTrue(cargoRepository.findByNome("ADMINISTRADOR").orElseThrow().getPermissoes().stream().anyMatch(p -> "DOCUMENTACAO:UPDATE".equals(p.getCodigo())));
		assertTrue(cargoRepository.findByNome("ASSISTENTE_SOCIAL").orElseThrow().getPermissoes().stream()
				.anyMatch(p -> "DOCUMENTACAO:UPDATE".equals(p.getCodigo())));

		// Admin de dev criado (app.seed.admin=true no profile dev).
		assertTrue(usuarioRepository.existsByEmail("admin@ong.org"));
	}

	@Test
	@Transactional
	void seedSincronizaPermissoesFaltantesEmCargoJaExistente() {
		Cargo administrador = cargoRepository.findByNome("ADMINISTRADOR").orElseThrow();
		Permissao cestaUpdate = permissaoRepository.findByCodigo("CESTA:UPDATE").orElseThrow();
		administrador.removerPermissao(cestaUpdate);
		cargoRepository.save(administrador);
		assertTrue(cargoRepository.findByNome("ADMINISTRADOR").orElseThrow().getPermissoes().stream()
				.noneMatch(p -> p.getCodigo().equals("CESTA:UPDATE")));

		dataSeeder.run();

		Cargo sincronizado = cargoRepository.findByNome("ADMINISTRADOR").orElseThrow();
		assertTrue(sincronizado.getPermissoes().stream().anyMatch(p -> p.getCodigo().equals("CESTA:UPDATE")));
	}
}
