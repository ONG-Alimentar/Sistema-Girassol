package br.org.ongalimentar.girassol.auth;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtService {

	private final SecretKey key;
	private final long expiracaoHoras;

	public JwtService(
			@Value("${app.jwt.secret}") String secret,
			@Value("${app.jwt.expiracao-horas}") long expiracaoHoras) {
		this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
		this.expiracaoHoras = expiracaoHoras;
	}

	public String gerarToken(AppUserDetails usuario) {
		Instant agora = Instant.now();
		List<String> authorities = usuario.getAuthorities().stream()
				.map(GrantedAuthority::getAuthority)
				.toList();

		return Jwts.builder()
				.subject(usuario.getEmail())
				.claim("id", usuario.getId())
				.claim("nome", usuario.getNome())
				.claim("authorities", authorities)
				.claim("cargos", usuario.getCargos())
				.issuedAt(Date.from(agora))
				.expiration(Date.from(agora.plus(expiracaoHoras, ChronoUnit.HOURS)))
				.signWith(key)
				.compact();
	}

	public AppUserDetails validarToken(String token) {
		Claims claims = Jwts.parser()
				.verifyWith(key)
				.build()
				.parseSignedClaims(token)
				.getPayload();

		List<String> authorities = claims.get("authorities", List.class);
		List<String> cargos = claims.get("cargos", List.class);
		Long id = Long.valueOf(claims.get("id").toString());

		return new AppUserDetails(
				id,
				claims.getSubject(),
				claims.get("nome", String.class),
				null,
				true,
				authorities.stream().map(SimpleGrantedAuthority::new).toList(),
				cargos);
	}
}
