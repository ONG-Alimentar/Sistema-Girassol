package br.org.ongalimentar.girassol.atendimento.dto;

import java.time.LocalDateTime;

import br.org.ongalimentar.girassol.atendimento.DocumentoApresentado;

public record DocumentoApresentadoResponse(
        Long id,
        String tipoDocumento,
        String nomeDocumento,
        String caminhoStorage,
        String contentType,
        Long tamanhoBytes,
        LocalDateTime dataUpload
) {
    public static DocumentoApresentadoResponse from(DocumentoApresentado doc) {
        return new DocumentoApresentadoResponse(
                doc.getId(),
                doc.getTipoDocumento(),
                doc.getNomeDocumento(),
                doc.getCaminhoStorage(),
                doc.getContentType(),
                doc.getTamanhoBytes(),
                doc.getDataUpload()
        );
    }
}