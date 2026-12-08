package br.org.ongalimentar.girassol.documentos;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import br.org.ongalimentar.girassol.common.crud.PaginatedList;
import br.org.ongalimentar.girassol.documentos.dto.DocumentoRequest;
import br.org.ongalimentar.girassol.documentos.dto.DocumentoResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/documentos")
public class DocumentoController {

    private final DocumentoService service;

    public DocumentoController(DocumentoService service) {
        this.service = service;
    }

    @GetMapping
    public PaginatedList<DocumentoResponse> listar(
            @RequestParam(required = false) String q,
            Pageable pageable) {

        Specification<Documento> filtro = null;

        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim()
                    .toLowerCase(Locale.ROOT) + "%";

            filtro = (root, query, cb) ->
                    cb.like(cb.lower(root.get("nome")), like);
        }

        return PaginatedList.from(
                service.list(filtro, pageable),
                this::toResponse);
    }

    @GetMapping("/{id}")
    public DocumentoResponse buscar(@PathVariable Long id) {
        return toResponse(service.buscar(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentoResponse criar(
            @Valid @RequestPart("dados") DocumentoRequest request,
            @RequestPart(value = "arquivo", required = false)
            MultipartFile arquivo) {

        return toResponse(
                service.criarDocumento(request, arquivo));
    }

    @PutMapping(
        value = "/{id}",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public DocumentoResponse atualizar(
            @PathVariable Long id,
            @Valid @RequestPart("dados") DocumentoRequest request,
            @RequestPart(value = "arquivo", required = false)
            MultipartFile arquivo) {

        return toResponse(
                service.atualizarDocumento(id, request, arquivo));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> download(@PathVariable Long id) {

        Documento documento = service.buscar(id);

        ContentDisposition disposition = ContentDisposition
                .attachment()
                .filename(
                    documento.getNomeArquivo(),
                    StandardCharsets.UTF_8
                )
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        documento.getContentType()))
                .contentLength(documento.getArquivo().length)
                .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    disposition.toString()
                )
                .header("X-Content-Type-Options", "nosniff")
                .body(documento.getArquivo());
    }

    private DocumentoResponse toResponse(Documento documento) {

        return new DocumentoResponse(
                documento.getId(),
                documento.getNome(),
                documento.getDescricao(),
                documento.getNomeArquivo(),
                documento.getContentType(),
                documento.getDataUpload()
        );
    }
}