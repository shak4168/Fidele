package org.choji.fidele_web.member.service;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.global.exception.BusinessException;
import org.choji.fidele_web.global.exception.ErrorCode;
import org.choji.fidele_web.member.dto.MemberDetailResponse;
import org.choji.fidele_web.member.dto.MemberListResponse;
import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.Role;
import org.choji.fidele_web.member.repository.MemberRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;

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
        target.changeRole(newRole);
    }
}