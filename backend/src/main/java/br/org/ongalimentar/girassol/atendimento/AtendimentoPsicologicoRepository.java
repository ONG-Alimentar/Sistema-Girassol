package br.org.ongalimentar.girassol.atendimento;

import br.org.ongalimentar.girassol.common.crud.BaseRepository;

public interface AtendimentoPsicologicoRepository extends BaseRepository<AtendimentoPsicologico, Long> {
    boolean existsByProfissional_Id(Long profissionalId);
}
