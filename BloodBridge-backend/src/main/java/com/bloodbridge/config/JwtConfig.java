package com.bloodbridge.config;

import java.nio.charset.StandardCharsets;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Configuration
public class JwtConfig {

	@Value("${app.jwt.secret}")
	private String jwtSecret;

	// Create the secret key
	@Bean
	public SecretKey jwtSecretKey() {

		return new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
	}

	// Generate JWT tokens
	@Bean
	public JwtEncoder jwtEncoder(SecretKey jwtSecretKey) {

		return new NimbusJwtEncoder(new ImmutableSecret<>(jwtSecretKey));
	}

	// Validate JWT tokens
	@Bean
	public JwtDecoder jwtDecoder(SecretKey jwtSecretKey) {

		return NimbusJwtDecoder.withSecretKey(jwtSecretKey).macAlgorithm(MacAlgorithm.HS256).build();
	}
}