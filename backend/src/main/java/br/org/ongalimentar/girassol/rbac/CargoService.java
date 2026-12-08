package br.org.ongalimentar.girassol.rbac;

import java.util.function.Consumer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.org.ongalimentar.girassol.common.crud.CrudService;

@Service
public class CargoService extends CrudService<Cargo, Long> {

	private static final String PERMISSAO_ADMIN = "USUARIO:UPDATE";

	private final UsuarioRepository usuarioRepository;

	public CargoService(CargoRepository repository, UsuarioRepository usuarioRepository) {
		super(repository, "Cargo");
		this.usuarioRepository = usuarioRepository;
	}

	@Override
	@Transactional(readOnly = true)
	@PreAuthorize("hasAuthority('CARGO:READ')")
	public Page<Cargo> list(Specification<Cargo> filtro, Pageable pageable) {
		Page<Cargo> page = super.list(filtro, pageable);
		page.forEach(CargoService::inicializarColecoes);
		return page;
	}

	@Override
	@Transactional(readOnly = true)
	@PreAuthorize("hasAuthority('CARGO:READ')")
	public Cargo buscar(Long id) {
		Cargo cargo = super.buscar(id);
		inicializarColecoes(cargo);
		return cargo;
	}

	@Override
	@Transactional
	@PreAuthorize("hasAuthority('CARGO:CREATE')")
	public Cargo criar(Cargo entidade) {
		Cargo salvo = super.criar(entidade);
		inicializarColecoes(salvo);
		return salvo;
	}

	@Override
	@Transactional
	@PreAuthorize("hasAuthority('CARGO:UPDATE')")
	public Cargo atualizar(Long id, Consumer<Cargo> patch) {
		long adminsAntes = usuarioRepository.countAtivosComPermissao(PERMISSAO_ADMIN);
		Cargo salvo = super.atualizar(id, patch);
		inicializarColecoes(salvo);
		garantirAdministradorRemanescente(adminsAntes);
		return salvo;
	}

	@Override
	@PreAuthorize("hasAuthority('CARGO:DELETE')")
	public void excluir(Long id) {
		super.excluir(id);
	}

	/**
	 * Editar um cargo pode remover a permissão de admin ou desvincular usuários; aplica a
	 * mesma proteção do último administrador usada em {@link UsuarioService}.
	 */
	private void garantirAdministradorRemanescente(long adminsAntes) {
		if (adminsAntes >= 1 && usuarioRepository.countAtivosComPermissao(PERMISSAO_ADMIN) == 0) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Operação bloqueada: deixaria o sistema sem nenhum administrador ativo.");
		}
	}

	private static void inicializarColecoes(Cargo cargo) {
		cargo.getPermissoes().size();
		cargo.getUsuarios().size();
	}
}
