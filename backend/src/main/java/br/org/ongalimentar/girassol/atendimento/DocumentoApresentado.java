package br.org.ongalimentar.girassol.atendimento;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.FetchType;

@Entity
@Table(name = "atendimentos_juridicos_documentos")
public class DocumentoApresentado extends AbstractDocumentoApresentado {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "atendimento_id", nullable = false)
	private AtendimentoJuridico atendimentoJuridico;

	protected DocumentoApresentado() {
	}

	public DocumentoApresentado(String tipoDocumento, String nomeDocumento, String contentType, Long tamanhoBytes) {
		super(tipoDocumento, nomeDocumento, contentType, tamanhoBytes);
	}

	public AtendimentoJuridico getAtendimentoJuridico() {
		return atendimentoJuridico;
	}

	public void setAtendimentoJuridico(AtendimentoJuridico atendimentoJuridico) { this.atendimentoJuridico = atendimentoJuridico; }
}
