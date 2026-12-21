package org.choji.fidele_web.attendance.dto;

import org.choji.fidele_web.attendance.entity.AttendanceSession;

import java.time.Instant;
import java.time.LocalDate;

public record SessionResponse(
        Long id,
        String title,
        LocalDate meetingDate,
        String status,
        String qrCode,
        Instant openedAt,
        Instant closedAt
) {
    public static SessionResponse from(AttendanceSession s) {
        return new SessionResponse(
                s.getId(), s.getTitle(), s.getMeetingDate(),
                s.getStatus().name(), s.getQrCode(), s.getOpenedAt(), s.getClosedAt());
    }
}