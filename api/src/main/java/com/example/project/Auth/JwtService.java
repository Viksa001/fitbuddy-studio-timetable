package com.example.project.Auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

// Creates and checks the login tokens. The token is signed with a secret only the server knows,
// so the role inside it cannot be changed by the client.
@Service
public class JwtService {

    private final SecretKey key;
    private final long validMinutes;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.valid-minutes}") long validMinutes) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.validMinutes = validMinutes;
    }

    public String createToken(AppUser user) {
        Instant now = Instant.now();
        var builder = Jwts.builder()
                .subject(user.getUsername())
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(validMinutes, ChronoUnit.MINUTES)));
        if (user.getInstructor() != null) {
            builder.claim("instructorId", user.getInstructor().getInstructorId());
        }
        return builder.signWith(key).compact();
    }

    // throws JwtException if the token is fake, broken or expired
    public Claims readToken(String token) throws JwtException {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
