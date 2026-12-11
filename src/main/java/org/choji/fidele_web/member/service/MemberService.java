package org.choji.fidele_web.member.service;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.global.exception.BusinessException;
import org.choji.fidele_web.global.exception.ErrorCode;
import org.choji.fidele_web.member.dto.MemberDetailResponse;
import org.choji.fidele_web.member.dto.MemberListResponse;
import org.choji.fidele_web.member.entity.Member;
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
}