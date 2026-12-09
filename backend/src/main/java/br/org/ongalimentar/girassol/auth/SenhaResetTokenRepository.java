package br.org.ongalimentar.girassol.auth;

import java.util.List;

import br.org.ongalimentar.girassol.common.crud.BaseRepository;
import br.org.ongalimentar.girassol.rbac.Usuario;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SenhaResetTokenRepository extends BaseRepository<SenhaResetToken, Long> {

	List<SenhaResetToken> findByUsuarioAndUsadoFalse(Usuario usuario);
	@Modifying
	@Query("DELETE FROM SenhaResetToken t WHERE t.usuario.id = :usuarioId")
	int deleteByUsuarioId(@Param("usuarioId") Long usuarioId);
}
