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
 * Bytes do arquivo de um {@link DocumentoApresentado}, numa tabela separada (mesmo PK via
 * {@code @MapsId}) para não serem carregados sempre que um atendimento jurídico é
 * listado/consultado — só é buscada diretamente pelo endpoint de download.
 */
@Entity
@Table(name = "atendimentos_juridicos_documentos_conteudo")
public class DocumentoApresentadoConteudo {

	@Id
	private Long id;

	@OneToOne(fetch = FetchType.LAZY)
	@MapsId
	@JoinColumn(name = "id")
	@OnDelete(action = OnDeleteAction.CASCADE)
	private DocumentoApresentado documento;

	@Column(name = "conteudo", nullable = false, columnDefinition = "bytea")
	private byte[] conteudo;

	protected DocumentoApresentadoConteudo() {
	}

	public DocumentoApresentadoConteudo(DocumentoApresentado documento, byte[] conteudo) {
		this.documento = documento;
		this.conteudo = conteudo;
	}

	public Long getId() { return id; }

	public byte[] getConteudo() { return conteudo; }
}
