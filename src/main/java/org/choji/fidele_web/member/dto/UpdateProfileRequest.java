package org.choji.fidele_web.member.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record UpdateProfileRequest(
        @Size(max = 50) String baptismalName,
        @Past LocalDate birthDate,
        @Pattern(regexp = "^[0-9]{9,11}$") String phone,
        @Size(max = 50) String district,
        @Min(1) @Max(12) Integer feastMonth,
        @Min(1) @Max(31) Integer feastDay,
        Boolean confirmed
) {
}