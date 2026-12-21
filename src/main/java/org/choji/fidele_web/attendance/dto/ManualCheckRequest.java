package org.choji.fidele_web.attendance.dto;

import jakarta.validation.constraints.NotNull;

public record ManualCheckRequest(@NotNull Long memberId) {
}