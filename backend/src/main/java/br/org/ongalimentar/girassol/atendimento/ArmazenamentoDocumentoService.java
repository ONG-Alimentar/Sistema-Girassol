package br.org.ongalimentar.girassol.atendimento;

import java.io.IOException;
import java.util.Locale;
import java.util.Set;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import br.org.ongalimentar.girassol.common.error.FieldValidationException;

@Component
public class ArmazenamentoDocumentoService {

	private static final long TAMANHO_MAXIMO_BYTES = 5L * 1024 * 1024;
	private static final Set<String> CONTENT_TYPES_PERMITIDOS = Set.of(
			"application/pdf", "image/jpeg", "image/png");

	public record ArquivoRecebido(String nomeDocumento, String contentType, long tamanhoBytes, byte[] conteudo) {
	}

	public ArquivoRecebido processar(MultipartFile arquivo) {
		if (arquivo == null || arquivo.isEmpty()) {
			throw new FieldValidationException("arquivo", "Arquivo é obrigatório.");
		}
		if (arquivo.getSize() > TAMANHO_MAXIMO_BYTES) {
			throw new FieldValidationException("arquivo", "Arquivo excede o tamanho máximo permitido (5MB).");
		}
		String contentType = arquivo.getContentType() == null
				? ""
				: arquivo.getContentType().toLowerCase(Locale.ROOT);
		if (!CONTENT_TYPES_PERMITIDOS.contains(contentType)) {
			throw new FieldValidationException("arquivo", "Tipo de arquivo não permitido. Envie PDF, JPG ou PNG.");
		}
		try {
			return new ArquivoRecebido(
					sanitizarNomeArquivo(arquivo.getOriginalFilename()),
					contentType,
					arquivo.getSize(),
					arquivo.getBytes());
		} catch (IOException e) {
			throw new IllegalStateException("Falha ao ler o conteúdo do arquivo enviado.", e);
		}
	}

	private String sanitizarNomeArquivo(String nomeOriginal) {
		String base = nomeOriginal == null || nomeOriginal.isBlank() ? "documento" : nomeOriginal.trim();
		base = base.replaceAll("[\\\\/]", "_");
		base = base.replaceAll("[^A-Za-z0-9._\\- ]", "_");
		return base.isBlank() ? "documento" : base;
	}
}
