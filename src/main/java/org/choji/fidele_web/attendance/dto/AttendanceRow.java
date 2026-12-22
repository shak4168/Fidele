package org.choji.fidele_web.attendance.dto;

public record AttendanceRow(
        Long memberId,
        String name,
        String baptismalName,   // 추가
        boolean present,
        String method
) {
}