package br.org.ongalimentar.girassol.atendimento.dto;

import java.time.LocalDateTime;

import br.org.ongalimentar.girassol.atendimento.AbstractDocumentoApresentado;

public record DocumentoApresentadoResponse(
        Long id,
        String tipoDocumento,
        String nomeDocumento,
        String contentType,
        Long tamanhoBytes,
        LocalDateTime dataUpload
) {
    public static DocumentoApresentadoResponse from(AbstractDocumentoApresentado doc) {
        return new DocumentoApresentadoResponse(
                doc.getId(),
                doc.getTipoDocumento(),
                doc.getNomeDocumento(),
                doc.getContentType(),
                doc.getTamanhoBytes(),
                doc.getDataUpload()
        );
    }
}
