package com.skyflow.backend.service;

import com.skyflow.backend.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    // 🔐 For local development, we use a 256-bit plain text signature key.
    // In production, this would be extracted securely from your root .env file!
    private static final String SECRET_SIGNING_KEY = "YourSuperSecretUnbreakableSigningKeyForSkyFlowAirline2026!";
    
    // ⏱️ Token Lifespan: 2 Hours (2 * 60 min * 60 sec * 1000 ms)
    private static final long TOKEN_EXPIRATION_TIME = 7200000;

    private SecretKey getSigningKey() {
        byte[] keyBytes = SECRET_SIGNING_KEY.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // 🎟️ 1. Create a secure JWT token for a successfully authenticated User
    public String generateToken(User user) {
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("firstName", user.getFirstName());
        extraClaims.put("lastName", user.getLastName());

        return Jwts.builder()
                .claims(extraClaims)
                .subject(user.getEmail()) // Store user's email as the main identity subject
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + TOKEN_EXPIRATION_TIME))
                .signWith(getSigningKey())
                .compact();
    }

    // 🔍 2. Extract the User's Email (Subject) out of an incoming token string
    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // 🔍 3. Check if a token has passed its expiration deadline
    public boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}