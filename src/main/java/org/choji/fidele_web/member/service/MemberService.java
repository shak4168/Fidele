package org.choji.fidele_web.member.service;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.global.exception.BusinessException;
import org.choji.fidele_web.global.exception.ErrorCode;
import org.choji.fidele_web.member.dto.MemberDetailResponse;
import org.choji.fidele_web.member.dto.MemberListResponse;
import org.choji.fidele_web.member.dto.ResetPasswordResponse;
import org.choji.fidele_web.member.dto.UpdateProfileRequest;
import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.MemberStatus;
import org.choji.fidele_web.member.entity.Role;
import org.choji.fidele_web.member.repository.MemberRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.SecureRandom;
import java.util.List;
import org.choji.fidele_web.member.dto.ChangePasswordRequest;
import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom random = new SecureRandom();

    public List<MemberListResponse> getMembers() {
        return memberRepository.findAll(Sort.by("id")).stream()
                .map(MemberListResponse::from)
                .toList();
    }

    public MemberDetailResponse getMember(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        return MemberDetailResponse.from(member);
    }

    @Transactional
    public void changeRole(Role actingRole, Long actingId, Long targetId, Role newRole) {
        // 자기 자신의 역할은 바꿀 수 없음
        if (actingId.equals(targetId)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }
        Member target = memberRepository.findById(targetId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        // ① 대상의 현재 역할보다 내가 상위여야 하고(상위자 보호),
        // ② 부여하려는 역할도 나보다 낮아야 한다(권한 상승 차단, ADMIN은 누구도 부여 불가)
        if (!actingRole.canAssign(target.getRole()) || !actingRole.canAssign(newRole)) {
            throw new BusinessException(ErrorCode.FORBIDDEN_ROLE);
        }

        if (newRole == Role.PRESIDENT) {
            if (target.getStatus() != MemberStatus.ACTIVE) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST); // 활동 회원만 회장 가능
            }
            memberRepository.findByRole(Role.PRESIDENT)
                    .forEach(president -> president.changeRole(Role.MEMBER));
        }

        target.changeRole(newRole);
    }

    @Transactional
    public void updateMyProfile(Long memberId, UpdateProfileRequest req) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        try {
            member.updateProfile(
                    req.baptismalName(), req.birthDate(), req.phone(), req.district(),
                    req.feastMonth(), req.feastDay(), req.confirmed(), member.getJoinedAt());
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST); // 축일 월/일 짝 안 맞음 등
        }
    }

    @Transactional
    public void changeStatus(Role actingRole, Long targetId, MemberStatus newStatus) {
        Member member = memberRepository.findById(targetId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        if (!actingRole.canAssign(member.getRole())) {
            throw new BusinessException(ErrorCode.FORBIDDEN_ROLE);
        }
        try {
            switch (newStatus) {
                case DORMANT -> member.goDormant();
                case ACTIVE -> member.resume();
                case WITHDRAWN -> member.withdrawAndErase();
            }
        } catch (IllegalStateException e) {
            throw new BusinessException(ErrorCode.INVALID_STATUS_CHANGE); // 잘못된 상태 전이
        }
    }

    @Transactional
    public ResetPasswordResponse resetPassword(Role actingRole, Long targetId) {
        Member member = memberRepository.findById(targetId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        if (!actingRole.canAssign(member.getRole())) {
            throw new BusinessException(ErrorCode.FORBIDDEN_ROLE);
        }
        String temp = generateTempPassword();
        member.changePassword(passwordEncoder.encode(temp));
        return new ResetPasswordResponse(temp);
    }

    private String generateTempPassword() {
        // 8자리 임시 비번 (숫자+영문)
        String chars = "abcdefghijkmnpqrstuvwxyz23456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 8; i++) sb.append(chars.charAt(random.nextInt(chars.length())));
        return sb.toString();
    }

    @Transactional
    public void transferPresident(Long actingId, Long targetId) {
        if (actingId.equals(targetId)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }
        Member actor = memberRepository.findByIdForUpdate(actingId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        if (actor.getRole() != Role.PRESIDENT) {
            throw new BusinessException(ErrorCode.FORBIDDEN_ROLE);
        }
        Member target = memberRepository.findByIdForUpdate(targetId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        if (target.getStatus() != MemberStatus.ACTIVE || target.getRole() == Role.ADMIN) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }
        actor.changeRole(Role.MEMBER);
        target.changeRole(Role.PRESIDENT);
    }

    @Transactional
    public void changeMyPassword(Long memberId, ChangePasswordRequest req) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        if (!passwordEncoder.matches(req.currentPassword(), member.getPasswordHash())
                || req.newPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }
        member.changePassword(passwordEncoder.encode(req.newPassword()));
    }
}