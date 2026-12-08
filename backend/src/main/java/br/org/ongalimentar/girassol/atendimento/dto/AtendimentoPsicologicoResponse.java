package br.org.ongalimentar.girassol.atendimento.dto;

import java.time.LocalDateTime;
import java.util.List;

import br.org.ongalimentar.girassol.atendimento.AtendimentoPsicologico;
import br.org.ongalimentar.girassol.atendimento.Modalidade;

public record AtendimentoPsicologicoResponse(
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
        String condicoesInvestigadas,
        String diagnosticosPrevios,
        String historicoSubstancias,
        String internacao,
        List<DocumentoApresentadoResponse> documentos
) {
    public static AtendimentoPsicologicoResponse from(AtendimentoPsicologico atendimento) {
        var dependente = atendimento.getDependenteAtendido();

        return new AtendimentoPsicologicoResponse(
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
                atendimento.getCondicoesInvestigadas(),
                atendimento.getDiagnosticosPrevios(),
                atendimento.getHistoricoSubstancias(),
                atendimento.getInternacao(),
                atendimento.getDocumentos().stream()
                        .map(DocumentoApresentadoResponse::from)
                        .toList()
        );
    }
}