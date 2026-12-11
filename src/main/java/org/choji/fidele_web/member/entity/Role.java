package org.choji.fidele_web.member.entity;

import lombok.Getter;

@Getter
public enum Role {
    MEMBER("일반 회원", 1),
    OFFICER("임원", 2),
    PRESIDENT("회장", 3),
    ADMIN("운영자", 4);

    private final String label;
    private final int level;

    Role(String label, int level) {
        this.label = label;
        this.level = level;
    }

    /** 자신보다 낮은 역할만 부여할 수 있다. ADMIN은 아무도 부여할 수 없다. */
    public boolean canAssign(Role target) {
        return target.level < this.level;
    }
}