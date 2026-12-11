package br.org.ongalimentar.girassol.doacaoroupa;

import java.util.function.Consumer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.org.ongalimentar.girassol.common.crud.CrudService;

@Service
public class DoacaoRoupaService extends CrudService<DoacaoRoupa, Long> {

	public DoacaoRoupaService(DoacaoRoupaRepository repository) {
		super(repository, "Doação de roupa");
	}

	@Override
	@Transactional(readOnly = true)
	@PreAuthorize("hasAuthority('ROUPA:READ')")
	public Page<DoacaoRoupa> list(Specification<DoacaoRoupa> filtro, Pageable pageable) {
		Page<DoacaoRoupa> page = super.list(filtro, pageable);
		page.forEach(DoacaoRoupaService::inicializarPecas);
		return page;
	}

	@Override
	@Transactional(readOnly = true)
	@PreAuthorize("hasAuthority('ROUPA:READ')")
	public DoacaoRoupa buscar(Long id) {
		DoacaoRoupa roupa = super.buscar(id);
		inicializarPecas(roupa);
		return roupa;
	}

	@Override
	@Transactional
	@PreAuthorize("hasAuthority('ROUPA:CREATE')")
	public DoacaoRoupa criar(DoacaoRoupa entidade) {
		DoacaoRoupa salva = super.criar(entidade);
		inicializarPecas(salva);
		return salva;
	}

	@Override
	@Transactional
	@PreAuthorize("hasAuthority('ROUPA:UPDATE')")
	public DoacaoRoupa atualizar(Long id, Consumer<DoacaoRoupa> patch) {
		DoacaoRoupa salva = super.atualizar(id, patch);
		inicializarPecas(salva);
		return salva;
	}

	@Override
	@PreAuthorize("hasAuthority('ROUPA:DELETE')")
	public void excluir(Long id) {
		super.excluir(id);
	}

	private static void inicializarPecas(DoacaoRoupa roupa) {
		roupa.getPecas().size();
	}
}
