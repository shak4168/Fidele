package org.choji.fidele_web.global.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    INVALID_INVITE(HttpStatus.BAD_REQUEST, "유효하지 않은 링크입니다."),
    DUPLICATE_LOGIN_ID(HttpStatus.CONFLICT, "이미 사용 중인 아이디입니다."),
    FORBIDDEN_ROLE(HttpStatus.FORBIDDEN, "부여할 수 없는 역할입니다."),
    MEMBER_NOT_FOUND(HttpStatus.NOT_FOUND, "회원을 찾을 수 없습니다."),

    INVALID_PASSWORD_FORMAT(HttpStatus.BAD_REQUEST, "비밀번호가 너무 깁니다. 더 짧게 입력해 주세요."),
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "입력값이 올바르지 않습니다."),

    SESSION_NOT_FOUND(HttpStatus.NOT_FOUND, "출석 세션을 찾을 수 없습니다."),
    SESSION_CLOSED(HttpStatus.BAD_REQUEST, "이미 마감된 세션입니다."),
    INVALID_QR(HttpStatus.BAD_REQUEST, "유효하지 않은 QR입니다."),
    ALREADY_CHECKED_IN(HttpStatus.CONFLICT, "이미 출석했습니다."),
    ATTENDANCE_NOT_FOUND(HttpStatus.NOT_FOUND, "출석 기록을 찾을 수 없습니다."),
    INVALID_STATUS_CHANGE(HttpStatus.BAD_REQUEST, "변경할 수 없는 상태입니다."),
    FORBIDDEN_TARGET(HttpStatus.FORBIDDEN, "해당 회원을 관리할 권한이 없습니다.");

    private final HttpStatus status;
    private final String message;

    ErrorCode(HttpStatus status, String message) {
        this.status = status;
        this.message = message;
    }
}