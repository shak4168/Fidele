package org.choji.fidele_web.invite.dto;

import java.time.Instant;

public record InviteLinkResponse(String token, Instant expiresAt) {
}