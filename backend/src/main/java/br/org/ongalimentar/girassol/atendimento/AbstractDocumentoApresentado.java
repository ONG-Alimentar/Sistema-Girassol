package br.org.ongalimentar.girassol.atendimento;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;

import java.time.LocalDateTime;

/**
 * Campos compartilhados por {@link DocumentoApresentado} (Jurídico) e
 * {@link DocumentoApresentadoPsicologico} — o conteúdo binário do arquivo não
 * mora aqui, fica em tabelas-sombra separadas ({@code DocumentoApresentadoConteudo}
 * e equivalente), para não ser carregado para a memória sempre que um atendimento
 * é listado/consultado.
 */
@MappedSuperclass
public abstract class AbstractDocumentoApresentado {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String tipoDocumento; //RG, CERTIDÃO DE NASCIMENTO, ETC.

	@Column(nullable = false)
	private String nomeDocumento; //NOME DO ARQUIVO EX: RG_Joao_Vitor.pdf

	@Column(nullable = false)
	private String contentType; //Tipo do arquivo, JPG, PDF, etc.

	private Long tamanhoBytes; //Tamanho do arquivo em BYTES

	@Column(nullable = false)
	private LocalDateTime dataUpload;

	protected AbstractDocumentoApresentado() {
	}

	protected AbstractDocumentoApresentado(String tipoDocumento, String nomeDocumento, String contentType, Long tamanhoBytes) {
		this.tipoDocumento = tipoDocumento;
		this.nomeDocumento = nomeDocumento;
		this.contentType = contentType;
		this.tamanhoBytes = tamanhoBytes;
		this.dataUpload = LocalDateTime.now();
	}

	public Long getId() { return id; }

	public String getTipoDocumento() { return tipoDocumento; }

	public void setTipoDocumento(String tipoDocumento) { this.tipoDocumento = tipoDocumento; }

	public String getNomeDocumento() { return nomeDocumento; }

	public void setNomeDocumento(String nomeDocumento) { this.nomeDocumento = nomeDocumento; }

	public String getContentType() { return contentType; }

	public void setContentType(String contentType) { this.contentType = contentType; }

	public Long getTamanhoBytes() { return tamanhoBytes; }

	public void setTamanhoBytes(Long tamanhoBytes) { this.tamanhoBytes = tamanhoBytes; }

	public LocalDateTime getDataUpload() { return dataUpload; }

	public void setDataUpload(LocalDateTime dataUpload) { this.dataUpload = dataUpload; }
}
