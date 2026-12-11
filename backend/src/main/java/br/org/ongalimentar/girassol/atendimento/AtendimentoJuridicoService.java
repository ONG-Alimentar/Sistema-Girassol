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
public class AtendimentoJuridicoService extends CrudService<AtendimentoJuridico, Long> {

    public AtendimentoJuridicoService(AtendimentoJuridicoRepository repository) {
        super(repository, "Atendimento jurídico");
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('JURIDICO:READ')")
    public Page<AtendimentoJuridico> list(Specification<AtendimentoJuridico> filtro, Pageable pageable) {
        Page<AtendimentoJuridico> page = super.list(filtro, pageable);
        page.forEach(AtendimentoJuridicoService::inicializarAssociacoes);
        return page;
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('JURIDICO:READ')")
    public AtendimentoJuridico buscar(Long id) {
        AtendimentoJuridico atendimento = super.buscar(id);
        inicializarAssociacoes(atendimento);
        return atendimento;
    }

    @Override
    @Transactional
    @PreAuthorize("hasAuthority('JURIDICO:CREATE')")
    public AtendimentoJuridico criar(AtendimentoJuridico entidade) {
        AtendimentoJuridico salvo = super.criar(entidade);
        inicializarAssociacoes(salvo);
        return salvo;
    }

    @Override
    @Transactional
    @PreAuthorize("hasAuthority('JURIDICO:UPDATE')")
    public AtendimentoJuridico atualizar(Long id, Consumer<AtendimentoJuridico> patch) {
        AtendimentoJuridico salvo = super.atualizar(id, patch);
        inicializarAssociacoes(salvo);
        return salvo;
    }

    @Override
    @PreAuthorize("hasAuthority('JURIDICO:DELETE')")
    public void excluir(Long id) { super.excluir(id); }

    private static void inicializarAssociacoes(AtendimentoJuridico atendimento) {
        atendimento.getResponsavelFamilia().getNome();
        atendimento.getProfissional().getNome();
        if (atendimento.getDependenteAtendido() != null) {
            atendimento.getDependenteAtendido().getNome();
        }
        atendimento.getDocumentos().size();
    }
}