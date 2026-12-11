package org.choji.fidele_web.member.controller;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.member.dto.MemberDetailResponse;
import org.choji.fidele_web.member.dto.MemberListResponse;
import org.choji.fidele_web.member.service.MemberService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OFFICER')")
public class MemberController {

    private final MemberService memberService;

    @GetMapping
    public List<MemberListResponse> list() {
        return memberService.getMembers();
    }

    @GetMapping("/{id}")
    public MemberDetailResponse detail(@PathVariable Long id) {
        return memberService.getMember(id);
    }
}