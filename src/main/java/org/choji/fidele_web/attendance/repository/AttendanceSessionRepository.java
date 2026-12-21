package org.choji.fidele_web.attendance.repository;

import org.choji.fidele_web.attendance.entity.AttendanceSession;
import org.choji.fidele_web.attendance.entity.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, Long> {

    Optional<AttendanceSession> findByQrCode(String qrCode);
    Optional<AttendanceSession> findByMeetingDateAndStatus(LocalDate meetingDate, SessionStatus status);
}