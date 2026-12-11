package org.choji.fidele_web.member.dto;

import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.MemberStatus;
import org.choji.fidele_web.member.entity.Role;

import java.time.LocalDate;

public record MemberDetailResponse(
        Long id,
        String name,
        String loginId,
        Role role,
        String positionTitle,
        MemberStatus status,
        String baptismalName,
        LocalDate birthDate,
        String phone,
        String district,
        Integer feastMonth,
        Integer feastDay,
        Boolean confirmed,
        LocalDate joinedAt
) {
    public static MemberDetailResponse from(Member m) {
        return new MemberDetailResponse(
                m.getId(), m.getName(), m.getLoginId(), m.getRole(),
                m.getPositionTitle(), m.getStatus(), m.getBaptismalName(),
                m.getBirthDate(), m.getPhone(), m.getDistrict(),
                m.getFeastMonth(), m.getFeastDay(), m.getConfirmed(), m.getJoinedAt());
    }
}