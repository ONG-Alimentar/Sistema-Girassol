package br.org.ongalimentar.girassol;

import br.org.ongalimentar.girassol.voluntario.VoluntarioExterno;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@Transactional
class VoluntarioExternoPersistenceTests {

	@PersistenceContext
	private EntityManager entityManager;

	@Test
	void createsSchemaAndPersistsVoluntarioExterno() {
		VoluntarioExterno voluntario = new VoluntarioExterno();
		voluntario.setNomeCompleto("Ana Maria da Silva");
		voluntario.setContato("(53) 99999-9999");
		voluntario.setFrequencia("Semanal");
		voluntario.setAtivo(true);
		voluntario.setAtividadesDesenvolvidas("Preparo e distribuição de refeições");
		voluntario.setAreaAtuacao("Cozinha");

		entityManager.persist(voluntario);
		entityManager.flush();

		Long voluntarioId = voluntario.getId();

		entityManager.clear();

		VoluntarioExterno persistido = entityManager.find(VoluntarioExterno.class, voluntarioId);

		assertNotNull(persistido);
		assertNotNull(persistido.getId());
		assertEquals("Ana Maria da Silva", persistido.getNomeCompleto());
		assertEquals("(53) 99999-9999", persistido.getContato());
		assertEquals("Semanal", persistido.getFrequencia());
		assertEquals(true, persistido.isAtivo());
		assertEquals("Preparo e distribuição de refeições", persistido.getAtividadesDesenvolvidas());
		assertEquals("Cozinha", persistido.getAreaAtuacao());
		assertNotNull(persistido.getAtualizadoEm());
	}
}
