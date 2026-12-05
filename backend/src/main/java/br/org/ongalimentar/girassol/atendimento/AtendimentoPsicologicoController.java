package br.org.ongalimentar.girassol.atendimento;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.org.ongalimentar.girassol.atendimento.dto.AtendimentoPsicologicoRequest;
import br.org.ongalimentar.girassol.atendimento.dto.AtendimentoPsicologicoResponse;
import br.org.ongalimentar.girassol.common.crud.CrudController;
import br.org.ongalimentar.girassol.common.crud.CrudService;
import br.org.ongalimentar.girassol.common.error.ResourceNotFoundException;
import br.org.ongalimentar.girassol.familia.Dependente;
import br.org.ongalimentar.girassol.familia.Familia;
import br.org.ongalimentar.girassol.familia.FamiliaRepository;
import br.org.ongalimentar.girassol.rbac.Usuario;
import br.org.ongalimentar.girassol.rbac.UsuarioRepository;

/**
 * CRUD REST de {@link AtendimentoPsicologico} sobre a base genérica ({@link CrudController}).
 * O específico aqui é o mapeamento DTO↔entidade (resolvendo família, profissional e dependente
 * opcional) e os filtros de listagem ({@code ?familia=}, {@code ?profissional=},
 * {@code ?modalidade=}, {@code ?q=} por nome da família e {@code ?startDate=}/{@code ?endDate=}).
 * Autorização RBAC fica no {@link AtendimentoPsicologicoService}.
 */
@RestController
@RequestMapping("/api/atendimentos-psicologicos")
public class AtendimentoPsicologicoController
        extends CrudController<AtendimentoPsicologico, Long, AtendimentoPsicologicoRequest, AtendimentoPsicologicoResponse> {

    private final AtendimentoPsicologicoService service;
    private final FamiliaRepository familiaRepository;
    private final UsuarioRepository usuarioRepository;

    public AtendimentoPsicologicoController(
            AtendimentoPsicologicoService service,
            FamiliaRepository familiaRepository,
            UsuarioRepository usuarioRepository) {
        this.service = service;
        this.familiaRepository = familiaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected CrudService<AtendimentoPsicologico, Long> service() {
        return service;
    }

    @Override
    protected AtendimentoPsicologico toEntity(AtendimentoPsicologicoRequest req) {
        Familia fam = familia(req.familiaId(), req.dependenteId() != null);
        AtendimentoPsicologico atendimento = new AtendimentoPsicologico(
                fam,
                usuario(req.profissionalId()),
                req.dataHora()
        );
        applyCamposComunsEOpcionais(req, atendimento);
        return atendimento;
    }

    @Override
    protected void apply(AtendimentoPsicologicoRequest req, AtendimentoPsicologico atendimento) {
        Familia fam = familia(req.familiaId(), req.dependenteId() != null);
        atendimento.setResponsavelFamilia(fam);
        atendimento.setProfissional(usuario(req.profissionalId()));
        atendimento.setDataHora(req.dataHora());
        applyCamposComunsEOpcionais(req, atendimento);
    }

    private void applyCamposComunsEOpcionais(AtendimentoPsicologicoRequest req, AtendimentoPsicologico atendimento) {
        Familia familia = atendimento.getResponsavelFamilia();
        atendimento.setDependenteAtendido(
                req.dependenteId() != null ? dependente(familia, req.dependenteId()) : null
        );
        atendimento.setModalidade(req.modalidade());
        atendimento.setDataHoraRetorno(req.dataHoraRetorno());
        atendimento.setDescricaoDoCaso(req.descricaoDoCaso());
        atendimento.setCondicoesInvestigadas(req.condicoesInvestigadas());
        atendimento.setDiagnosticosPrevios(req.diagnosticosPrevios());
        atendimento.setHistoricoSubstancias(req.historicoSubstancias());
        atendimento.setInternacao(req.internacao());
    }

    @Override
    protected AtendimentoPsicologicoResponse toResponse(AtendimentoPsicologico atendimento) {
        return AtendimentoPsicologicoResponse.from(atendimento);
    }

    /** Filtros: {@code ?familia=}, {@code ?profissional=}, {@code ?modalidade=}, {@code ?q=} e intervalo de datas. */
    @Override
    protected Specification<AtendimentoPsicologico> filtro(Map<String, String> params) {
        List<Specification<AtendimentoPsicologico>> specs = new ArrayList<>();

        String familiaId = params.get("familia");
        if (familiaId != null && !familiaId.isBlank()) {
            Long id = Long.valueOf(familiaId.trim());
            specs.add((root, query, cb) -> cb.equal(root.get("responsavelFamilia").get("id"), id));
        }

        String profissionalId = params.get("profissional");
        if (profissionalId != null && !profissionalId.isBlank()) {
            Long id = Long.valueOf(profissionalId.trim());
            specs.add((root, query, cb) -> cb.equal(root.get("profissional").get("id"), id));
        }

        String modalidade = params.get("modalidade");
        if (modalidade != null && !modalidade.isBlank()) {
            Modalidade mod = Modalidade.valueOf(modalidade.trim().toUpperCase());
            specs.add((root, query, cb) -> cb.equal(root.get("modalidade"), mod));
        }

        String q = params.get("q");
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim().toLowerCase() + "%";
            specs.add((root, query, cb) -> cb.like(cb.lower(root.get("responsavelFamilia").get("nome")), like));
        }

        String startDate = params.get("startDate");
        if (startDate != null && !startDate.isBlank()) {
            LocalDateTime de = LocalDate.parse(startDate.trim()).atStartOfDay();
            specs.add((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("dataHora"), de));
        }

        String endDate = params.get("endDate");
        if (endDate != null && !endDate.isBlank()) {
            LocalDateTime ate = LocalDate.parse(endDate.trim()).atTime(LocalTime.MAX);
            specs.add((root, query, cb) -> cb.lessThanOrEqualTo(root.get("dataHora"), ate));
        }

        return specs.isEmpty() ? null : Specification.allOf(specs);
    }

    private Familia familia(Long id, boolean carregarDependentes) {
        var consulta = carregarDependentes
                ? familiaRepository.findByIdWithDependentes(id)
                : familiaRepository.findById(id);
        return consulta.orElseThrow(() -> new ResourceNotFoundException("Família não encontrada: " + id));
    }

    private Usuario usuario(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Profissional não encontrado: " + id));
    }

    private Dependente dependente(Familia familia, Long dependenteId) {
        return familia.getDependentes().stream()
                .filter(d -> dependenteId.equals(d.getId()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dependente não encontrado na família: " + dependenteId));
    }
}