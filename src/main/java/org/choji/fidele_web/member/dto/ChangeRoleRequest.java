package org.choji.fidele_web.member.dto;

import jakarta.validation.constraints.NotNull;
import org.choji.fidele_web.member.entity.Role;

public record ChangeRoleRequest(@NotNull Role role) {
}