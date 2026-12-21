package org.choji.fidele_web.attendance.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.choji.fidele_web.global.entity.BaseEntity;
import org.hibernate.annotations.SQLRestriction;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "attendance_session")
@SQLRestriction("deleted_at IS NULL")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AttendanceSession extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false)
    private LocalDate meetingDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SessionStatus status;

    @Column(nullable = false, length = 64)
    private String qrCode;

    @Column(nullable = false)
    private Long openedBy;

    @Column(nullable = false)
    private Instant openedAt;

    private Instant closedAt;

    /** 세션 개설: 열린 상태로 시작 */
    public static AttendanceSession open(String title, LocalDate meetingDate, String qrCode, Long openedBy) {
        AttendanceSession s = new AttendanceSession();
        s.title = title;
        s.meetingDate = meetingDate;
        s.qrCode = qrCode;
        s.openedBy = openedBy;
        s.status = SessionStatus.OPEN;
        s.openedAt = Instant.now();
        return s;
    }

    public void close() {
        if (status != SessionStatus.OPEN) {
            throw new IllegalStateException("열린 세션만 마감할 수 있습니다.");
        }
        this.status = SessionStatus.CLOSED;
        this.closedAt = Instant.now();
    }

    public boolean isOpen() {
        return status == SessionStatus.OPEN;
    }
}