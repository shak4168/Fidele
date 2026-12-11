package org.choji.fidele_web.invite.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record SignupRequest(
        @NotBlank @Size(max = 50) String name,
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9_]{4,20}$") String loginId,
        @NotBlank @Size(min = 8, max = 72) String password,
        @Size(max = 50) String baptismalName,
        @Past LocalDate birthDate,
        @Pattern(regexp = "^[0-9]{9,11}$") String phone,
        @Size(max = 50) String district,
        @Min(1) @Max(12) Integer feastMonth,
        @Min(1) @Max(31) Integer feastDay,
        Boolean confirmed,
        @AssertTrue boolean privacyAgreed
) {
}