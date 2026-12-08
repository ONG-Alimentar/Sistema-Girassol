package br.org.ongalimentar.girassol.voluntario.dto;

import java.time.LocalDateTime;

import br.org.ongalimentar.girassol.voluntario.VoluntarioExterno;

public record VoluntarioExternoResponse(
		Long id,
		String nomeCompleto,
		String contato,
		String frequencia,
		boolean ativo,
		String atividadesDesenvolvidas,
		String areaAtuacao,
		LocalDateTime atualizadoEm) {

	public static VoluntarioExternoResponse from(VoluntarioExterno voluntario) {
		return new VoluntarioExternoResponse(
				voluntario.getId(),
				voluntario.getNomeCompleto(),
				voluntario.getContato(),
				voluntario.getFrequencia(),
				voluntario.isAtivo(),
				voluntario.getAtividadesDesenvolvidas(),
				voluntario.getAreaAtuacao(),
				voluntario.getAtualizadoEm());
	}
}
