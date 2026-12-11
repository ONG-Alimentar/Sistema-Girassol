package br.org.ongalimentar.girassol.doacaocesta.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record CestaRequest(
		@NotNull(message = "A família é obrigatória.") Long familiaId,
		LocalDate data,
		@NotEmpty(message = "Informe ao menos um item.")
		@Valid List<ItemCestaRequest> itens) {
}
