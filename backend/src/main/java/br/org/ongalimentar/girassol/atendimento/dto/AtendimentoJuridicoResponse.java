package br.org.ongalimentar.girassol.atendimento.dto;

import java.time.LocalDateTime;
import java.util.List;

import br.org.ongalimentar.girassol.atendimento.AtendimentoJuridico;
import br.org.ongalimentar.girassol.atendimento.Modalidade;

public record AtendimentoJuridicoResponse(
        Long id,
        Long familiaId,
        String familiaNome,
        Long profissionalId,
        String profissionalNome,
        Long dependenteId,
        String dependenteNome,
        LocalDateTime dataHora,
        LocalDateTime dataHoraRetorno,
        Modalidade modalidade,
        String descricaoDoCaso,
        String bens,
        String partesEnvolvidas,
        String orientacaoJuridica,
        String encaminhamento,
        List<DocumentoApresentadoResponse> documentos
) {
    public static AtendimentoJuridicoResponse from(AtendimentoJuridico atendimento) {
        var dependente = atendimento.getDependenteAtendido();

        return new AtendimentoJuridicoResponse(
                atendimento.getId(),
                atendimento.getResponsavelFamilia().getId(),
                atendimento.getResponsavelFamilia().getNome(),
                atendimento.getProfissional().getId(),
                atendimento.getProfissional().getNome(),
                dependente != null ? dependente.getId() : null,
                dependente != null ? dependente.getNome() : null,
                atendimento.getDataHora(),
                atendimento.getDataHoraRetorno(),
                atendimento.getModalidade(),
                atendimento.getDescricaoDoCaso(),
                atendimento.getBens(),
                atendimento.getPartesEnvolvidas(),
                atendimento.getOrientacaoJuridica(),
                atendimento.getEncaminhamento(),
                atendimento.getDocumentos().stream()
                        .map(DocumentoApresentadoResponse::from)
                        .toList()
        );
    }
}