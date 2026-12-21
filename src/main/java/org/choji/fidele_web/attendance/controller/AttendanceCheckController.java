package org.choji.fidele_web.attendance.controller;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.attendance.service.AttendanceService;
import org.choji.fidele_web.member.security.MemberPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceCheckController {

    private final AttendanceService attendanceService;

    /** QR 스캔 → 본인 출석. qrCode는 QR에 담긴 값 */
    @PostMapping("/check-in/{qrCode}")
    @ResponseStatus(HttpStatus.CREATED)
    public void checkIn(@PathVariable String qrCode,
                        @AuthenticationPrincipal MemberPrincipal principal) {
        attendanceService.checkInByQr(qrCode, principal.getId());
    }
}