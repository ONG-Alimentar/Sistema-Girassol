package br.org.ongalimentar.girassol;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

import br.org.ongalimentar.girassol.documentos.Documento;
import br.org.ongalimentar.girassol.documentos.DocumentoRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@Transactional
class DocumentoPersistenceTests {

    @Autowired
    private DocumentoRepository repository;

    @PersistenceContext
    private EntityManager entityManager;

    private Documento criarDocumento() {
        Documento documento = new Documento();

        documento.setNome("Estatuto da ONG");
        documento.setDescricao("Documento institucional");
        documento.setArquivo(new byte[] { 10, 20, 30, 40 });
        documento.setNomeArquivo("estatuto.pdf");
        documento.setContentType("application/pdf");

        return documento;
    }

    @Test
    void createsSchemaAndPersistsDocumento() {
        Documento documento = criarDocumento();

        documento.setDataUpload(LocalDate.of(2026, 12, 1));

        repository.save(documento);
        entityManager.flush();

        Long id = documento.getId();

        entityManager.clear();

        Documento persistido = repository.findById(id)
                .orElseThrow();

        assertNotNull(persistido);
        assertEquals("Estatuto da ONG", persistido.getNome());
        assertEquals("Documento institucional", persistido.getDescricao());
        assertEquals("estatuto.pdf", persistido.getNomeArquivo());
        assertEquals("application/pdf", persistido.getContentType());
        assertEquals(LocalDate.of(2026, 12, 1), persistido.getDataUpload());

        assertArrayEquals(
            new byte[] { 10, 20, 30, 40 },
            persistido.getArquivo()
        );
    }

    @Test
    void definesCurrentDateWhenDocumentoHasNoUploadDate() {
        Documento documento = criarDocumento();

        repository.save(documento);
        entityManager.flush();

        assertNotNull(documento.getDataUpload());
        assertEquals(LocalDate.now(), documento.getDataUpload());
    }

    @Test
    void allowsDocumentoWithoutDescription() {
        Documento documento = criarDocumento();

        documento.setDescricao(null);

        repository.save(documento);
        entityManager.flush();

        Long id = documento.getId();

        entityManager.clear();

        Documento persistido = repository.findById(id)
                .orElseThrow();

        assertNull(persistido.getDescricao());
    }

    @Test
    void persistsUpdatedDocumentoWithoutChangingFile() {
        Documento documento = criarDocumento();

        repository.save(documento);
        entityManager.flush();

        Long id = documento.getId();
        LocalDate dataOriginal = documento.getDataUpload();

        entityManager.clear();

        Documento persistido = repository.findById(id)
                .orElseThrow();

        persistido.setNome("Estatuto atualizado");
        persistido.setDescricao("Nova descrição");

        repository.save(persistido);
        entityManager.flush();
        entityManager.clear();

        Documento atualizado = repository.findById(id)
                .orElseThrow();

        assertEquals("Estatuto atualizado", atualizado.getNome());
        assertEquals("Nova descrição", atualizado.getDescricao());
        assertEquals("estatuto.pdf", atualizado.getNomeArquivo());
        assertEquals("application/pdf", atualizado.getContentType());
        assertEquals(dataOriginal, atualizado.getDataUpload());

        assertArrayEquals(
            new byte[] { 10, 20, 30, 40 },
            atualizado.getArquivo()
        );
    }

    @Test
    void persistsReplacementFile() {
        Documento documento = criarDocumento();

        repository.save(documento);
        entityManager.flush();

        Long id = documento.getId();

        entityManager.clear();

        Documento persistido = repository.findById(id)
                .orElseThrow();

        byte[] novoArquivo = new byte[] { 50, 60, 70 };

        persistido.setArquivo(novoArquivo);
        persistido.setNomeArquivo("novo.png");
        persistido.setContentType("image/png");
        persistido.setDataUpload(LocalDate.of(2026, 12, 2));

        repository.save(persistido);
        entityManager.flush();
        entityManager.clear();

        Documento atualizado = repository.findById(id)
                .orElseThrow();

        assertArrayEquals(novoArquivo, atualizado.getArquivo());
        assertEquals("novo.png", atualizado.getNomeArquivo());
        assertEquals("image/png", atualizado.getContentType());
        assertEquals(
            LocalDate.of(2026, 12, 2),
            atualizado.getDataUpload()
        );
    }

    @Test
    void deletesDocumento() {
        Documento documento = criarDocumento();

        repository.save(documento);
        entityManager.flush();

        Long id = documento.getId();

        repository.delete(documento);
        entityManager.flush();
        entityManager.clear();

        assertFalse(repository.existsById(id));
    }
}