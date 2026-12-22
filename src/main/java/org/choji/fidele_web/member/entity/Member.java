package org.choji.fidele_web.member.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.choji.fidele_web.global.entity.BaseEntity;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDate;
import java.util.Locale;

@Entity
@Table(name = "member")
@SQLRestriction("deleted_at IS NULL")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Member extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 30)
    private String loginId;

    @Column(length = 100)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    @Column(length = 30)
    private String positionTitle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MemberStatus status;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(length = 50)
    private String baptismalName;

    private LocalDate birthDate;

    @Column(length = 20)
    private String phone;

    @Column(length = 50)
    private String district;

    private Integer feastMonth;
    private Integer feastDay;
    private Boolean confirmed;
    private LocalDate joinedAt;

    public static Member signUp(String name, String loginId, String passwordHash) {
        Member m = new Member();
        m.name = name;
        m.loginId = loginId.toLowerCase(Locale.ROOT);
        m.passwordHash = passwordHash;
        m.role = Role.MEMBER;
        m.status = MemberStatus.ACTIVE;
        return m;
    }

    public boolean canLogin() {
        return status == MemberStatus.ACTIVE || status == MemberStatus.DORMANT;
    }

    public void goDormant() {
        if (status != MemberStatus.ACTIVE) throw new IllegalStateException("활동 회원만 휴회할 수 있습니다.");
        this.status = MemberStatus.DORMANT;
    }

    public void resume() {
        if (status != MemberStatus.DORMANT) throw new IllegalStateException("휴회원만 복귀할 수 있습니다.");
        this.status = MemberStatus.ACTIVE;
    }

    /** 탈퇴: 개인정보 파기 + 소프트 삭제 (출석 기록은 보존되도록 행은 남김) */
    public void withdrawAndErase() {
        this.name = "탈퇴회원";
        this.loginId = null;
        this.passwordHash = null;
        this.baptismalName = null;
        this.birthDate = null;
        this.phone = null;
        this.district = null;
        this.feastMonth = null;
        this.feastDay = null;
        this.confirmed = null;
        this.positionTitle = null;
        this.status = MemberStatus.WITHDRAWN;
        delete(); // BaseEntity 소프트 삭제 (deleted_at 채움)
    }
    public void changeRole(Role role) { this.role = role; }
    public void changePositionTitle(String positionTitle) { this.positionTitle = positionTitle; }

    public void updateProfile(String baptismalName, LocalDate birthDate, String phone,
                              String district, Integer feastMonth, Integer feastDay,
                              Boolean confirmed, LocalDate joinedAt) {
        if ((feastMonth == null) != (feastDay == null)) {
            throw new IllegalArgumentException("축일은 월과 일을 함께 입력해야 합니다.");
        }
        this.baptismalName = baptismalName;
        this.birthDate = birthDate;
        this.phone = phone == null ? null : phone.replaceAll("[^0-9]", "");
        this.district = district;
        this.feastMonth = feastMonth;
        this.feastDay = feastDay;
        this.confirmed = confirmed;
        this.joinedAt = joinedAt;
    }

    public void changePassword(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}