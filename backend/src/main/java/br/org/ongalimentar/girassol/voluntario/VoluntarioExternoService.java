package br.org.ongalimentar.girassol.voluntario;

import java.util.function.Consumer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.org.ongalimentar.girassol.common.crud.CrudService;

@Service
public class VoluntarioExternoService extends CrudService<VoluntarioExterno, Long> {

	public VoluntarioExternoService(VoluntarioExternoRepository repository) {
		super(repository, "Voluntário externo");
	}

	@Override
	@Transactional(readOnly = true)
	@PreAuthorize("hasAuthority('VOL_EXTERNO:READ')")
	public Page<VoluntarioExterno> list(Specification<VoluntarioExterno> filtro, Pageable pageable) {
		return super.list(filtro, pageable);
	}

	@Override
	@Transactional(readOnly = true)
	@PreAuthorize("hasAuthority('VOL_EXTERNO:READ')")
	public VoluntarioExterno buscar(Long id) {
		return super.buscar(id);
	}

	@Override
	@Transactional
	@PreAuthorize("hasAuthority('VOL_EXTERNO:CREATE')")
	public VoluntarioExterno criar(VoluntarioExterno entidade) {
		return super.criar(entidade);
	}

	@Override
	@Transactional
	@PreAuthorize("hasAuthority('VOL_EXTERNO:UPDATE')")
	public VoluntarioExterno atualizar(Long id, Consumer<VoluntarioExterno> patch) {
		return super.atualizar(id, patch);
	}

	@Override
	@PreAuthorize("hasAuthority('VOL_EXTERNO:DELETE')")
	public void excluir(Long id) {
		super.excluir(id);
	}
}
