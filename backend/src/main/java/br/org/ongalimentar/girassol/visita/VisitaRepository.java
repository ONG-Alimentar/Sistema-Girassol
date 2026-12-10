package br.org.ongalimentar.girassol.visita;

import br.org.ongalimentar.girassol.common.crud.BaseRepository;

public interface VisitaRepository extends BaseRepository<Visita, Long> {
    boolean existsByCriadoPor_Id(Long usuarioId);
}
