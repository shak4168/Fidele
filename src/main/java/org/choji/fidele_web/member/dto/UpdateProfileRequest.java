package org.choji.fidele_web.member.dto;

import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateProfileRequest(
        @Size(max = 50) String baptismalName,
        @Past LocalDate birthDate,
        @Pattern(regexp = "^[0-9]{9,11}$") String phone,
        @Size(max = 50) String district,
        Integer feastMonth,
        Integer feastDay,
        Boolean confirmed
) {
}