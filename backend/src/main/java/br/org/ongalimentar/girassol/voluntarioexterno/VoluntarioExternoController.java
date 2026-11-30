package br.org.ongalimentar.girassol.voluntarioexterno;

import java.util.Map;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.org.ongalimentar.girassol.common.crud.CrudController;
import br.org.ongalimentar.girassol.common.crud.CrudService;
import br.org.ongalimentar.girassol.voluntarioexterno.dto.VoluntarioExternoRequest;
import br.org.ongalimentar.girassol.voluntarioexterno.dto.VoluntarioExternoResponse;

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
	protected VoluntarioExterno toEntity(VoluntarioExternoRequest request) {
		VoluntarioExterno voluntario = new VoluntarioExterno(null, request.nome());
		apply(request, voluntario);
		return voluntario;
	}

	@Override
	protected void apply(VoluntarioExternoRequest request, VoluntarioExterno voluntario) {
		voluntario.setNomeCompleto(request.nome());
		voluntario.setContato(request.contato());
		voluntario.setFrequencia(request.frequencia());
		voluntario.setAtivo(request.ativo());
		voluntario.setAtividadesDesenvolvidas(request.atividades());
		voluntario.setAreaAtuacao(request.areaAtuacao());
	}

	@Override
	protected VoluntarioExternoResponse toResponse(VoluntarioExterno voluntario) {
		return VoluntarioExternoResponse.from(voluntario);
	}

	@Override
	protected Specification<VoluntarioExterno> filtro(Map<String, String> params) {
		String query = params.get("q");
		if (query == null || query.isBlank()) {
			return null;
		}
		String like = "%" + query.trim().toLowerCase() + "%";
		return (root, criteriaQuery, criteriaBuilder) -> criteriaBuilder.like(
				criteriaBuilder.lower(root.get("nomeCompleto")), like);
	}
}
