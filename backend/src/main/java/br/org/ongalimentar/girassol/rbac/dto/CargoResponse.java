package br.org.ongalimentar.girassol.rbac.dto;

import java.util.Comparator;
import java.util.List;

import br.org.ongalimentar.girassol.rbac.Cargo;

public record CargoResponse(
		Long id,
		String nome,
		List<PermissaoResponse> permissoes,
		List<UsuarioResumo> usuarios,
		int totalUsuarios) {

	public record UsuarioResumo(Long id, String nome) {
	}

	public static CargoResponse from(Cargo c) {
		List<PermissaoResponse> permissoes = c.getPermissoes().stream()
				.sorted(Comparator.comparing(p -> p.getCodigo()))
				.map(PermissaoResponse::from)
				.toList();
		List<UsuarioResumo> usuarios = c.getUsuarios().stream()
				.sorted(Comparator.comparing(u -> u.getNome()))
				.map(u -> new UsuarioResumo(u.getId(), u.getNome()))
				.toList();
		return new CargoResponse(c.getId(), c.getNome(), permissoes, usuarios, usuarios.size());
	}
}
