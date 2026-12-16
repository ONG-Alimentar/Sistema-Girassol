package br.org.ongalimentar.girassol.familia.dto;

import br.org.ongalimentar.girassol.familia.Escolaridade;
import br.org.ongalimentar.girassol.familia.Renda;
import br.org.ongalimentar.girassol.familia.SituacaoEmprego;
import br.org.ongalimentar.girassol.familia.TipoMoradia;

public record SituacaoSocioeconomicaRequest(
        String profissao,
        Escolaridade escolaridade,
        TipoMoradia tipoMoradia,
        Renda renda,
        String beneficio,
        Boolean acessoAlimentacao,
        SituacaoEmprego situacaoEmprego,
        String formacao
) {
}