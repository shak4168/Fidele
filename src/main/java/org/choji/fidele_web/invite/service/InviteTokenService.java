package org.choji.fidele_web.invite.service;

import org.choji.fidele_web.invite.dto.InviteLinkResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

@Component
public class InviteTokenService {

    private static final String HMAC = "HmacSHA256";
    private static final Base64.Encoder ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder DECODER = Base64.getUrlDecoder();

    private final byte[] secret;
    private final Duration validity;
    private final SecureRandom random = new SecureRandom();

    public InviteTokenService(@Value("${app.invite.secret}") String secret,
                              @Value("${app.invite.validity-hours}") long validityHours) {

        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException("INVITE_SECRET은 32자 이상이어야 합니다.");
        }
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.validity = Duration.ofHours(validityHours);
    }

    public InviteLinkResponse create() {
        Instant expiresAt = Instant.now().plus(validity);
        byte[] nonce = new byte[16];
        random.nextBytes(nonce);

        String payload = ENCODER.encodeToString(
                (expiresAt.getEpochSecond() + ":" + ENCODER.encodeToString(nonce))
                        .getBytes(StandardCharsets.UTF_8));
        String token = payload + "." + ENCODER.encodeToString(sign(payload));
        return new InviteLinkResponse(token, expiresAt);
    }

    public boolean isValid(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 2) {
                return false;
            }
            // 서명을 먼저 검증한 뒤에만 payload를 해석한다
            if (!MessageDigest.isEqual(sign(parts[0]), DECODER.decode(parts[1]))) {
                return false;
            }
            String decoded = new String(DECODER.decode(parts[0]), StandardCharsets.UTF_8);
            long expiry = Long.parseLong(decoded.substring(0, decoded.indexOf(':')));
            return Instant.now().getEpochSecond() < expiry;
        } catch (RuntimeException e) {
            return false;
        }
    }

    private byte[] sign(String payload) {
        try {
            Mac mac = Mac.getInstance(HMAC);
            mac.init(new SecretKeySpec(secret, HMAC));
            return mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}