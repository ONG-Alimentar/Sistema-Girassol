package br.org.ongalimentar.girassol.voluntario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VoluntarioExternoRequest(
		@NotBlank(message = "O nome completo é obrigatório.")
		@Size(max = 255, message = "O nome completo deve ter no máximo 255 caracteres.") String nomeCompleto,
		@Size(max = 255, message = "O contato deve ter no máximo 255 caracteres.") String contato,
		@Size(max = 255, message = "A frequência deve ter no máximo 255 caracteres.") String frequencia,
		@NotNull(message = "O status ativo é obrigatório.") Boolean ativo,
		String atividadesDesenvolvidas,
		String areaAtuacao) {
}
