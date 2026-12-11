package org.choji.fidele_web.invite.service;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.global.exception.BusinessException;
import org.choji.fidele_web.global.exception.ErrorCode;
import org.choji.fidele_web.invite.dto.SignupRequest;
import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.repository.MemberRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SignupService {

    private final InviteTokenService inviteTokenService;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    public void validateLink(String token) {
        if (!inviteTokenService.isValid(token)) {
            throw new BusinessException(ErrorCode.INVALID_INVITE);
        }
    }

    @Transactional
    public void signup(String token, SignupRequest request) {
        validateLink(token);

        // BCrypt는 72바이트까지만 보므로, 한글 등 멀티바이트 비밀번호는 바이트로 검사한다
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BusinessException(ErrorCode.INVALID_PASSWORD_FORMAT);
        }
        if ((request.feastMonth() == null) != (request.feastDay() == null)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        String loginId = request.loginId().toLowerCase(Locale.ROOT);
        if (memberRepository.existsByLoginId(loginId)) {
            throw new BusinessException(ErrorCode.DUPLICATE_LOGIN_ID);
        }

        Member member = Member.signUp(
                request.name().trim(), loginId, passwordEncoder.encode(request.password()));
        member.updateProfile(
                request.baptismalName(), request.birthDate(), request.phone(),
                request.district(), request.feastMonth(), request.feastDay(),
                request.confirmed(), null);

        try {
            memberRepository.saveAndFlush(member);
        } catch (DataIntegrityViolationException e) {
            // 동시에 같은 아이디로 가입하면 existsBy 검사를 둘 다 통과할 수 있어, DB 제약으로 한 번 더 막는다
            String cause = e.getMostSpecificCause().getMessage();
            if (cause != null && cause.contains("ux_member_login_id")) {
                throw new BusinessException(ErrorCode.DUPLICATE_LOGIN_ID);
            }
            throw e;
        }
    }
}