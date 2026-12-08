package br.org.ongalimentar.girassol.documentos;

import java.io.IOException;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Map;
import java.util.function.Consumer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import br.org.ongalimentar.girassol.common.crud.CrudService;
import br.org.ongalimentar.girassol.common.error.FieldValidationException;
import br.org.ongalimentar.girassol.documentos.dto.DocumentoRequest;

@Service
public class DocumentoService extends CrudService<Documento, Long> {

    private static final long TAMANHO_MAXIMO = 10 * 1024 * 1024;

    private static final Map<String, String> FORMATOS_PERMITIDOS = Map.of(
        "pdf", "application/pdf",
        "doc", "application/msword",
        "docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "png", "image/png",
        "jpg", "image/jpeg",
        "jpeg", "image/jpeg"
    );

    public DocumentoService(DocumentoRepository repository) {
        super(repository, "Documento");
    }

    @PreAuthorize("hasAuthority('DOCUMENTACAO:CREATE')")
    @Transactional
    public Documento criarDocumento(
            DocumentoRequest request,
            MultipartFile arquivo) {

        Documento documento = new Documento();

        aplicarDados(request, documento);
        aplicarArquivo(arquivo, documento);

        return criar(documento);
    }

    @PreAuthorize("hasAuthority('DOCUMENTACAO:UPDATE')")
    @Transactional
    public Documento atualizarDocumento(
            Long id,
            DocumentoRequest request,
            MultipartFile arquivo) {

        return atualizar(id, documento -> {
            aplicarDados(request, documento);

            if (arquivo != null) {
                aplicarArquivo(arquivo, documento);
            }
        });
    }

    @Override
    @PreAuthorize("hasAuthority('DOCUMENTACAO:READ')")
    @Transactional(readOnly = true)
    public Page<Documento> list(
            Specification<Documento> filtro,
            Pageable pageable) {

        return super.list(filtro, pageable);
    }

    @Override
    @PreAuthorize("hasAuthority('DOCUMENTACAO:READ')")
    @Transactional(readOnly = true)
    public Documento buscar(Long id) {
        return super.buscar(id);
    }

    @Override
    @PreAuthorize("hasAuthority('DOCUMENTACAO:CREATE')")
    @Transactional
    public Documento criar(Documento documento) {
        return super.criar(documento);
    }

    @Override
    @PreAuthorize("hasAuthority('DOCUMENTACAO:UPDATE')")
    @Transactional
    public Documento atualizar(
            Long id,
            Consumer<Documento> patch) {

        return super.atualizar(id, patch);
    }

    @Override
    @PreAuthorize("hasAuthority('DOCUMENTACAO:DELETE')")
    @Transactional
    public void excluir(Long id) {
        super.excluir(id);
    }

    private void aplicarDados(
            DocumentoRequest request,
            Documento documento) {

        documento.setNome(request.nome().trim());
        documento.setDescricao(request.descricao());
    }

    private void aplicarArquivo(
            MultipartFile arquivo,
            Documento documento) {

        validarArquivo(arquivo);

        String nomeArquivo = arquivo.getOriginalFilename()
                .replace('\\', '/');

        nomeArquivo = nomeArquivo.substring(
                nomeArquivo.lastIndexOf('/') + 1);

        String extensao = obterExtensao(nomeArquivo);

        try {
            documento.setArquivo(arquivo.getBytes());
            documento.setNomeArquivo(nomeArquivo);
            documento.setContentType(FORMATOS_PERMITIDOS.get(extensao));
            documento.setDataUpload(LocalDate.now());

        } catch (IOException e) {
            throw new FieldValidationException(
                "arquivo",
                "Não foi possível ler o arquivo enviado."
            );
        }
    }

    private void validarArquivo(MultipartFile arquivo) {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new FieldValidationException(
                "arquivo",
                "O arquivo é obrigatório e não pode estar vazio."
            );
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new FieldValidationException(
                "arquivo",
                "O arquivo deve ter no máximo 10 MB."
            );
        }

        String nomeArquivo = arquivo.getOriginalFilename();

        if (nomeArquivo == null || nomeArquivo.isBlank()) {
            throw new FieldValidationException(
                "arquivo",
                "O arquivo deve possuir um nome válido."
            );
        }

        if (nomeArquivo.length() > 255) {
            throw new FieldValidationException(
                "arquivo",
                "O nome do arquivo deve ter até 255 caracteres."
            );
        }

        String extensao = obterExtensao(nomeArquivo);

        if (!FORMATOS_PERMITIDOS.containsKey(extensao)) {
            throw new FieldValidationException(
                "arquivo",
                "Formato inválido. Utilize PDF, DOC, DOCX, PNG ou JPEG."
            );
        }
    }

    private String obterExtensao(String nomeArquivo) {

        int indice = nomeArquivo.lastIndexOf('.');

        if (indice < 0) {
            return "";
        }

        return nomeArquivo.substring(indice + 1)
                .toLowerCase(Locale.ROOT);
    }
}