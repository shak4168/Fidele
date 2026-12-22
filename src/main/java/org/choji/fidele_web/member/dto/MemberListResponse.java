package org.choji.fidele_web.member.dto;

import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.MemberStatus;
import org.choji.fidele_web.member.entity.Role;

public record MemberListResponse(
        Long id,
        String name,
        String baptismalName,
        String positionTitle,
        Role role,
        MemberStatus status,
        String district
) {
    public static MemberListResponse from(Member m) {
        return new MemberListResponse(
                m.getId(), m.getName(), m.getBaptismalName(), m.getPositionTitle(),
                m.getRole(), m.getStatus(), m.getDistrict());
    }
}