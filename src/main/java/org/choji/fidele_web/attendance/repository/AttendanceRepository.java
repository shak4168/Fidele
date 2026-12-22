package org.choji.fidele_web.attendance.repository;

import org.choji.fidele_web.attendance.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    boolean existsBySessionIdAndMemberId(Long sessionId, Long memberId);
    List<Attendance> findBySessionId(Long sessionId);
    Optional<Attendance> findBySessionIdAndMemberId(Long sessionId, Long memberId);
}