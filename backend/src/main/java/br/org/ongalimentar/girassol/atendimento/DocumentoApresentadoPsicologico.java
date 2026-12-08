package br.org.ongalimentar.girassol.atendimento;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.FetchType;

@Entity
@Table(name = "atendimentos_psicologicos_documentos")
public class DocumentoApresentadoPsicologico extends AbstractDocumentoApresentado {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "atendimento_id", nullable = false)
	private AtendimentoPsicologico atendimentoPsicologico;

	protected DocumentoApresentadoPsicologico() {
	}

	public DocumentoApresentadoPsicologico(String tipoDocumento, String nomeDocumento, String contentType, Long tamanhoBytes) {
		super(tipoDocumento, nomeDocumento, contentType, tamanhoBytes);
	}

	public AtendimentoPsicologico getAtendimentoPsicologico() {
		return atendimentoPsicologico;
	}

	public void setAtendimentoPsicologico(AtendimentoPsicologico atendimentoPsicologico) { this.atendimentoPsicologico = atendimentoPsicologico; }
}
