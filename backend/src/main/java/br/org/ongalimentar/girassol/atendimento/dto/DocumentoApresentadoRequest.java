package br.org.ongalimentar.girassol.atendimento.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record DocumentoApresentadoRequest(
        @NotBlank(message = "Tipo do documento é obrigatório")
        String tipoDocumento,

        @NotBlank(message = "Nome do documento é obrigatório")
        String nomeDocumento,

        @NotBlank(message = "Caminho no storage é obrigatório")
        String caminhoStorage,

        @NotBlank(message = "Content-Type é obrigatório")
        String contentType,

        @Positive(message = "Tamanho em bytes deve ser maior que zero")
        Long tamanhoBytes
) {
}