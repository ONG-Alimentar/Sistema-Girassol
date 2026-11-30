package br.org.ongalimentar.girassol.voluntarioexterno.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VoluntarioExternoRequest(
		@NotBlank(message = "O nome é obrigatório.") String nome,
		String contato,
		String frequencia,
		@NotNull(message = "Informe se o voluntário está ativo.") Boolean ativo,
		@Size(max = 2000, message = "As atividades devem ter no máximo 2000 caracteres.") String atividades,
		String areaAtuacao) {
}
