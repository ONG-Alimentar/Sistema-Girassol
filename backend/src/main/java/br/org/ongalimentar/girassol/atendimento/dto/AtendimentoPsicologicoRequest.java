package br.org.ongalimentar.girassol.atendimento.dto;

import java.time.LocalDateTime;

import br.org.ongalimentar.girassol.atendimento.Modalidade;
import jakarta.validation.constraints.NotNull;

public record AtendimentoPsicologicoRequest(
        @NotNull(message = "Família responsável é obrigatória")
        Long familiaId,

        @NotNull(message = "Profissional responsável é obrigatório")
        Long profissionalId,

        Long dependenteId,

        @NotNull(message = "Data e hora do atendimento são obrigatórias")
        LocalDateTime dataHora,

        LocalDateTime dataHoraRetorno,
        Modalidade modalidade,
        String descricaoDoCaso,
        String condicoesInvestigadas,
        String diagnosticosPrevios,
        String historicoSubstancias,
        String internacao
) {
}