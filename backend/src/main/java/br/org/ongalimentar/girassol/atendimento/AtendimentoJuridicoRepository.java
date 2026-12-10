package br.org.ongalimentar.girassol.atendimento;

import br.org.ongalimentar.girassol.common.crud.BaseRepository;

public interface AtendimentoJuridicoRepository extends BaseRepository<AtendimentoJuridico, Long> {
    boolean existsByProfissional_Id(Long profissionalId);
}

