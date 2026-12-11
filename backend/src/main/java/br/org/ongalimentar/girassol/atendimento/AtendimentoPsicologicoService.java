package br.org.ongalimentar.girassol.atendimento;

import java.util.function.Consumer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.org.ongalimentar.girassol.common.crud.CrudService;

@Service
public class AtendimentoPsicologicoService extends CrudService<AtendimentoPsicologico, Long> {

    public AtendimentoPsicologicoService(AtendimentoPsicologicoRepository repository) {
        super(repository, "Atendimento psicológico");
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('PSICOLOGICO:READ')")
    public Page<AtendimentoPsicologico> list(Specification<AtendimentoPsicologico> filtro, Pageable pageable) {
        Page<AtendimentoPsicologico> page = super.list(filtro, pageable);
        page.forEach(AtendimentoPsicologicoService::inicializarAssociacoes);
        return page;
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('PSICOLOGICO:READ')")
    public AtendimentoPsicologico buscar(Long id) {
        AtendimentoPsicologico atendimento = super.buscar(id);
        inicializarAssociacoes(atendimento);
        return atendimento;
    }

    @Override
    @Transactional
    @PreAuthorize("hasAuthority('PSICOLOGICO:CREATE')")
    public AtendimentoPsicologico criar(AtendimentoPsicologico entidade) {
        AtendimentoPsicologico salvo = super.criar(entidade);
        inicializarAssociacoes(salvo);
        return salvo;
    }

    @Override
    @Transactional
    @PreAuthorize("hasAuthority('PSICOLOGICO:UPDATE')")
    public AtendimentoPsicologico atualizar(Long id, Consumer<AtendimentoPsicologico> patch) {
        AtendimentoPsicologico salvo = super.atualizar(id, patch);
        inicializarAssociacoes(salvo);
        return salvo;
    }

    @Override
    @PreAuthorize("hasAuthority('PSICOLOGICO:DELETE')")
    public void excluir(Long id) {
        super.excluir(id);
    }

    private static void inicializarAssociacoes(AtendimentoPsicologico atendimento) {
        atendimento.getResponsavelFamilia().getNome();
        atendimento.getProfissional().getNome();
        if (atendimento.getDependenteAtendido() != null) {
            atendimento.getDependenteAtendido().getNome();
        }
        atendimento.getDocumentos().size();
    }
}