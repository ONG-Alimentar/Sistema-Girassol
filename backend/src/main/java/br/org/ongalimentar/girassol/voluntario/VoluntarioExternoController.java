package br.org.ongalimentar.girassol.voluntario;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.org.ongalimentar.girassol.common.crud.CrudController;
import br.org.ongalimentar.girassol.common.crud.CrudService;
import br.org.ongalimentar.girassol.voluntario.dto.VoluntarioExternoRequest;
import br.org.ongalimentar.girassol.voluntario.dto.VoluntarioExternoResponse;

@RestController
@RequestMapping("/api/voluntarios-externos")
public class VoluntarioExternoController extends CrudController<
		VoluntarioExterno, Long, VoluntarioExternoRequest, VoluntarioExternoResponse> {

	private final VoluntarioExternoService service;

	public VoluntarioExternoController(VoluntarioExternoService service) {
		this.service = service;
	}

	@Override
	protected CrudService<VoluntarioExterno, Long> service() {
		return service;
	}

	@Override
	protected VoluntarioExterno toEntity(VoluntarioExternoRequest req) {
		VoluntarioExterno voluntario = new VoluntarioExterno();
		apply(req, voluntario);
		return voluntario;
	}

	@Override
	protected void apply(VoluntarioExternoRequest req, VoluntarioExterno voluntario) {
		voluntario.setNomeCompleto(req.nomeCompleto().trim());
		voluntario.setContato(req.contato());
		voluntario.setFrequencia(req.frequencia());
		voluntario.setAtivo(req.ativo());
		voluntario.setAtividadesDesenvolvidas(req.atividadesDesenvolvidas());
		voluntario.setAreaAtuacao(req.areaAtuacao());
	}

	@Override
	protected VoluntarioExternoResponse toResponse(VoluntarioExterno voluntario) {
		return VoluntarioExternoResponse.from(voluntario);
	}

	@Override
	protected Specification<VoluntarioExterno> filtro(Map<String, String> params) {
		String q = params.get("q");
		if (q == null || q.isBlank()) {
			return null;
		}

		String like = "%" + q.trim().toLowerCase() + "%";
		List<Specification<VoluntarioExterno>> specs = new ArrayList<>();
		specs.add((root, query, cb) -> cb.like(cb.lower(root.get("nomeCompleto")), like));
		specs.add((root, query, cb) -> cb.like(cb.lower(root.get("contato")), like));
		specs.add((root, query, cb) -> cb.like(cb.lower(root.get("frequencia")), like));
		specs.add((root, query, cb) -> cb.like(cb.lower(root.get("atividadesDesenvolvidas")), like));
		specs.add((root, query, cb) -> cb.like(cb.lower(root.get("areaAtuacao")), like));
		return Specification.anyOf(specs);
	}
}
