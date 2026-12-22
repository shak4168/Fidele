package org.choji.fidele_web.attendance.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.attendance.dto.*;
import org.choji.fidele_web.attendance.service.AttendanceService;
import org.choji.fidele_web.member.security.MemberPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance/sessions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OFFICER')")
public class AttendanceSessionController {

    private final AttendanceService attendanceService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SessionResponse open(@Valid @RequestBody OpenSessionRequest request,
                                @AuthenticationPrincipal MemberPrincipal principal) {
        return attendanceService.openSession(request, principal.getId());
    }

    @PatchMapping("/{id}/close")
    public void close(@PathVariable Long id) {
        attendanceService.closeSession(id);
    }

    @GetMapping
    public List<SessionResponse> list() {
        return attendanceService.getSessions();
    }

    @GetMapping("/{id}")
    public SessionResponse detail(@PathVariable Long id) {
        return attendanceService.getSession(id);
    }

    @GetMapping("/{id}/roster")
    public List<AttendanceRow> roster(@PathVariable Long id) {
        return attendanceService.getRoster(id);
    }

    @PostMapping("/{id}/manual-check")
    @ResponseStatus(HttpStatus.CREATED)
    public void manualCheck(@PathVariable Long id, @Valid @RequestBody ManualCheckRequest request) {
        attendanceService.checkInManually(id, request.memberId());
    }

    @DeleteMapping("/{id}/members/{memberId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable Long id, @PathVariable Long memberId) {
        attendanceService.cancel(id, memberId);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('PRESIDENT')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        attendanceService.deleteSession(id);
    }

}