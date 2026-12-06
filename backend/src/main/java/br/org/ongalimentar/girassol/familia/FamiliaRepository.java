package br.org.ongalimentar.girassol.familia;

import br.org.ongalimentar.girassol.common.crud.BaseRepository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FamiliaRepository extends BaseRepository<Familia, Long> {
	List<Familia> findByNomeContainingIgnoreCase(String nome);
	@Query("select f from Familia f left join fetch f.dependentes where f.id = :id")
	Optional<Familia> findByIdWithDependentes(@Param("id") Long id);
}
