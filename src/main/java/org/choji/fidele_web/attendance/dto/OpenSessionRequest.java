package org.choji.fidele_web.attendance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record OpenSessionRequest(
        @NotBlank @Size(max = 100) String title,
        @NotNull LocalDate meetingDate
) {
}