package org.choji.fidele_web.attendance.service;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.attendance.dto.AttendanceRow;
import org.choji.fidele_web.attendance.dto.OpenSessionRequest;
import org.choji.fidele_web.attendance.dto.SessionResponse;
import org.choji.fidele_web.attendance.entity.Attendance;
import org.choji.fidele_web.attendance.entity.AttendanceSession;
import org.choji.fidele_web.attendance.entity.SessionStatus;
import org.choji.fidele_web.attendance.repository.AttendanceRepository;
import org.choji.fidele_web.attendance.repository.AttendanceSessionRepository;
import org.choji.fidele_web.global.exception.BusinessException;
import org.choji.fidele_web.global.exception.ErrorCode;
import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.MemberStatus;
import org.choji.fidele_web.member.entity.Role;
import org.choji.fidele_web.member.repository.MemberRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AttendanceService {

    private final AttendanceSessionRepository sessionRepository;
    private final AttendanceRepository attendanceRepository;
    private final MemberRepository memberRepository;

    private final SecureRandom random = new SecureRandom();
    private static final Base64.Encoder ENCODER = Base64.getUrlEncoder().withoutPadding();

    // ---- 세션 ----
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public SessionResponse openSession(OpenSessionRequest request, Long openedBy) {
        // 1) 이미 오늘 열린 세션이 있으면 재사용
        var existing = sessionRepository.findByMeetingDateAndStatus(request.meetingDate(), SessionStatus.OPEN);
        if (existing.isPresent()) {
            return SessionResponse.from(existing.get());
        }
        // 2) 없으면 생성하되, 동시 생성은 DB 유니크로 막고 catch → 재조회로 재사용
        try {
            AttendanceSession session = AttendanceSession.open(
                    request.title(), request.meetingDate(), generateQrCode(), openedBy);
            return SessionResponse.from(sessionRepository.saveAndFlush(session));
        } catch (DataIntegrityViolationException e) {
            return sessionRepository.findByMeetingDateAndStatus(request.meetingDate(), SessionStatus.OPEN)
                    .map(SessionResponse::from)
                    .orElseThrow(() -> e);
        }
    }

    @Transactional
    public void closeSession(Long sessionId) {
        AttendanceSession session = findSession(sessionId);
        if (!session.isOpen()) {
            throw new BusinessException(ErrorCode.SESSION_CLOSED);
        }
        session.close();
    }

    @Transactional
    public void deleteSession(Long sessionId) {
        AttendanceSession session = findSession(sessionId);
        if (session.isOpen()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST); // 마감 후에만 삭제
        }
        attendanceRepository.findBySessionId(sessionId).forEach(Attendance::delete);
        session.delete();
    }

    public List<SessionResponse> getSessions() {
        return sessionRepository.findAll().stream().map(SessionResponse::from).toList();
    }

    public SessionResponse getSession(Long sessionId) {
        return SessionResponse.from(findSession(sessionId));
    }

    // ---- 출석 ----

    /** 회원이 QR로 본인 출석 */
    @Transactional
    public void checkInByQr(String qrCode, Long memberId) {
        AttendanceSession session = sessionRepository.findByQrCode(qrCode)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_QR));
        if (!session.isOpen()) {
            throw new BusinessException(ErrorCode.SESSION_CLOSED);
        }
        save(Attendance.checkInByQr(session.getId(), memberId));
    }

    /** 임원이 수동으로 출석 처리 */
    @Transactional
    public void checkInManually(Long sessionId, Long memberId) {
        AttendanceSession session = findSession(sessionId); // 존재만 확인
        // 마감 검사 제거: 임원은 마감 후에도 보정 가능
        if (!memberRepository.existsById(memberId)) {
            throw new BusinessException(ErrorCode.MEMBER_NOT_FOUND);
        }
        save(Attendance.checkInManually(sessionId, memberId));
    }

    private void save(Attendance attendance) {
        boolean isAdmin = memberRepository.findById(attendance.getMemberId())
                .map(m -> m.getRole() == Role.ADMIN)
                .orElse(false);
        if (isAdmin) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST); // 운영자는 출석 대상 아님
        }

        // 이미 출석했는지 선검사 + DB 유니크로 동시요청 이중 방어
        if (attendanceRepository.existsBySessionIdAndMemberId(
                attendance.getSessionId(), attendance.getMemberId())) {
            throw new BusinessException(ErrorCode.ALREADY_CHECKED_IN);
        }
        try {
            attendanceRepository.saveAndFlush(attendance);
        } catch (DataIntegrityViolationException e) {
            throw new BusinessException(ErrorCode.ALREADY_CHECKED_IN);
        }
    }

    /** 출석 취소: 참석 → 불참 (소프트 삭제) */
    @Transactional
    public void cancel(Long sessionId, Long memberId) {
        Attendance attendance = attendanceRepository.findBySessionIdAndMemberId(sessionId, memberId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ATTENDANCE_NOT_FOUND));
        attendance.delete(); // BaseEntity의 소프트 삭제 (deleted_at 채움)
    }

    // ---- 명단 ----

    /** 세션별 전체 회원 참석/불참 명단 */
    public List<AttendanceRow> getRoster(Long sessionId) {
        findSession(sessionId); // 존재 확인
        Map<Long, Attendance> attended = attendanceRepository.findBySessionId(sessionId).stream()
                .collect(Collectors.toMap(Attendance::getMemberId, Function.identity()));

        return memberRepository.findAll(Sort.by("name", "id")).stream()
                .filter(m -> m.getRole() != Role.ADMIN)
                .filter(m -> m.getStatus() != MemberStatus.WITHDRAWN || attended.containsKey(m.getId()))
                .map(m -> toRow(m, attended.get(m.getId())))
                .toList();
    }

    private AttendanceRow toRow(Member m, Attendance a) {
        if (a == null) {
            return new AttendanceRow(m.getId(), m.getName(), m.getBaptismalName(), false, null);
        }
        return new AttendanceRow(m.getId(), m.getName(), m.getBaptismalName(), true, a.getMethod().name());
    }
    // ---- 공통 ----

    private AttendanceSession findSession(Long sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.SESSION_NOT_FOUND));
    }

    private String generateQrCode() {
        byte[] bytes = new byte[24];
        random.nextBytes(bytes);
        return ENCODER.encodeToString(bytes);
    }
}