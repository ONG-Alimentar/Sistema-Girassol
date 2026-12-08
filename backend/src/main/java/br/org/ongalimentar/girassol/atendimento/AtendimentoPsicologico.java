package br.org.ongalimentar.girassol.atendimento;

import br.org.ongalimentar.girassol.familia.Familia;
import br.org.ongalimentar.girassol.rbac.Usuario;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name = "atendimentos_psicologicos")
public class AtendimentoPsicologico extends Atendimento {

	@Column(columnDefinition = "text")
	private String condicoesInvestigadas;
	@Column(columnDefinition = "text")
	private String diagnosticosPrevios;
	@Column(columnDefinition = "text")
	private String historicoSubstancias;
	@Column(columnDefinition = "text")
	private String internacao;

	@OneToMany(mappedBy = "atendimentoPsicologico", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<DocumentoApresentadoPsicologico> documentos = new ArrayList<>();

	protected AtendimentoPsicologico() {
	}

	public AtendimentoPsicologico(
			Familia responsavelFamilia,
			Usuario profissional,
			LocalDateTime dataHora) {
		super(responsavelFamilia, profissional, dataHora);
	}

	public String getCondicoesInvestigadas() { return condicoesInvestigadas; }
	public void setCondicoesInvestigadas(String condicoesInvestigadas) { this.condicoesInvestigadas = condicoesInvestigadas; }
	public String getDiagnosticosPrevios() { return diagnosticosPrevios; }
	public void setDiagnosticosPrevios(String diagnosticosPrevios) { this.diagnosticosPrevios = diagnosticosPrevios; }
	public String getHistoricoSubstancias() { return historicoSubstancias; }
	public void setHistoricoSubstancias(String historicoSubstancias) { this.historicoSubstancias = historicoSubstancias; }
	public String getInternacao() { return internacao; }
	public void setInternacao(String internacao) { this.internacao = internacao; }

	public List<DocumentoApresentadoPsicologico> getDocumentos() {
		return Collections.unmodifiableList(documentos);
	}

	public void addDocumento(DocumentoApresentadoPsicologico documento) {
		this.documentos.add(documento);
		documento.setAtendimentoPsicologico(this);
	}

	public void removeDocumento(DocumentoApresentadoPsicologico documento) {
		if (documentos.remove(documento)) {
			documento.setAtendimentoPsicologico(null);
		}
	}
}
