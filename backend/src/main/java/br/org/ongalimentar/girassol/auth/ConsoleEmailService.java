package br.org.ongalimentar.girassol.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

@Service
@Profile("!prod")
public class ConsoleEmailService implements EmailService {

	private static final Logger log = LoggerFactory.getLogger(ConsoleEmailService.class);

	@Override
	public void enviarCodigoRecuperacaoSenha(String destinatario, String nome, String codigo) {
		log.warn("[email de recuperação de senha - DEV] Para: {} <{}> | Código: {}", nome, destinatario, codigo);
	}
}
