package org.choji.fidele_web.attendance.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.choji.fidele_web.global.entity.BaseEntity;
import org.hibernate.annotations.SQLRestriction;

import java.time.Instant;

@Entity
@Table(name = "attendance")
@SQLRestriction("deleted_at IS NULL")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Attendance extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long sessionId;

    @Column(nullable = false)
    private Long memberId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CheckMethod method;

    @Column(nullable = false)
    private Instant checkedAt;

    public static Attendance checkInByQr(Long sessionId, Long memberId) {
        return create(sessionId, memberId, CheckMethod.QR);
    }

    public static Attendance checkInManually(Long sessionId, Long memberId) {
        return create(sessionId, memberId, CheckMethod.MANUAL);
    }

    private static Attendance create(Long sessionId, Long memberId, CheckMethod method) {
        Attendance a = new Attendance();
        a.sessionId = sessionId;
        a.memberId = memberId;
        a.method = method;
        a.checkedAt = Instant.now();
        return a;
    }
}