package br.org.ongalimentar.girassol.documentos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DocumentoRequest(

    @NotBlank(message = "O nome do documento é obrigatório.")
    @Size(max = 255, message = "O nome deve ter até 255 caracteres.")
    String nome,

    String descricao

) {
}