package org.choji.fidele_web.member.entity;

public enum MemberStatus {
    ACTIVE("활동 회원"),
    DORMANT("휴회원"),
    WITHDRAWN("탈퇴");

    private final String label;

    MemberStatus(String label) { this.label = label; }

    public String getLabel() { return label; }
}