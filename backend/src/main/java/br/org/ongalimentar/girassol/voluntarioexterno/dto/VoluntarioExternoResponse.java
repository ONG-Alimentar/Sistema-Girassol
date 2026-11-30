package br.org.ongalimentar.girassol.voluntarioexterno.dto;

import br.org.ongalimentar.girassol.voluntarioexterno.VoluntarioExterno;

public record VoluntarioExternoResponse(
		Long id,
		String nome,
		String contato,
		String frequencia,
		Boolean ativo,
		String atividades,
		String areaAtuacao) {

	public static VoluntarioExternoResponse from(VoluntarioExterno voluntario) {
		return new VoluntarioExternoResponse(
				voluntario.getId(),
				voluntario.getNomeCompleto(),
				voluntario.getContato(),
				voluntario.getFrequencia(),
				voluntario.getAtivo(),
				voluntario.getAtividadesDesenvolvidas(),
				voluntario.getAreaAtuacao());
	}
}
