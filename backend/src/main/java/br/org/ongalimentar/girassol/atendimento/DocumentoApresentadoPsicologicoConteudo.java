package br.org.ongalimentar.girassol.atendimento;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

/**
 * Bytes do arquivo de um {@link DocumentoApresentadoPsicologico}, espelhando
 * {@link DocumentoApresentadoConteudo} — ver aquela classe para a justificativa da tabela separada.
 */
@Entity
@Table(name = "atendimentos_psicologicos_documentos_conteudo")
public class DocumentoApresentadoPsicologicoConteudo {

	@Id
	private Long id;

	@OneToOne(fetch = FetchType.LAZY)
	@MapsId
	@JoinColumn(name = "id")
	@OnDelete(action = OnDeleteAction.CASCADE)
	private DocumentoApresentadoPsicologico documento;

	@Column(name = "conteudo", nullable = false, columnDefinition = "bytea")
	private byte[] conteudo;

	protected DocumentoApresentadoPsicologicoConteudo() {
	}

	public DocumentoApresentadoPsicologicoConteudo(DocumentoApresentadoPsicologico documento, byte[] conteudo) {
		this.documento = documento;
		this.conteudo = conteudo;
	}

	public Long getId() { return id; }

	public byte[] getConteudo() { return conteudo; }
}
