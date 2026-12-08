package br.org.ongalimentar.girassol.documentos.dto;

import java.time.LocalDate;

public record DocumentoResponse(

    Long id,
    String nome,
    String descricao,
    String nomeArquivo,
    String contentType,
    LocalDate dataUpload

) {
}