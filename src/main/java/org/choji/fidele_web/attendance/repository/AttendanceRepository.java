package org.choji.fidele_web.attendance.repository;

import org.choji.fidele_web.attendance.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    boolean existsBySessionIdAndMemberId(Long sessionId, Long memberId);

    List<Attendance> findBySessionId(Long sessionId);
}