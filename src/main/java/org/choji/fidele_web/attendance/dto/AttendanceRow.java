package org.choji.fidele_web.attendance.dto;

public record AttendanceRow(
        Long memberId,
        String name,
        boolean present,   // 참석 여부
        String method      // 참석했으면 "QR"/"MANUAL", 불참이면 null
) {
}