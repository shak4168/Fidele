package org.choji.fidele_web.member.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.member.dto.*;
import org.choji.fidele_web.member.security.MemberPrincipal;
import org.choji.fidele_web.member.service.MemberService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.bind.annotation.*;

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

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasRole('PRESIDENT')")
    public void changeRole(@PathVariable Long id,
                           @Valid @RequestBody ChangeRoleRequest request,
                           @AuthenticationPrincipal MemberPrincipal principal) {
        memberService.changeRole(principal.getRole(), principal.getId(), id, request.role());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('OFFICER')")
    public void changeStatus(@PathVariable Long id, @Valid @RequestBody ChangeStatusRequest request,
                             @AuthenticationPrincipal MemberPrincipal principal) {
        memberService.changeStatus(principal.getRole(), id, request.status());
    }

    @PostMapping("/{id}/reset-password")
    @PreAuthorize("hasRole('PRESIDENT')")
    public ResetPasswordResponse resetPassword(@PathVariable Long id,
                                               @AuthenticationPrincipal MemberPrincipal principal) {
        return memberService.resetPassword(principal.getRole(), id);
    }

    @PostMapping("/{id}/transfer-president")
    @PreAuthorize("hasRole('PRESIDENT')")
    public void transferPresident(@PathVariable Long id,
                                  @AuthenticationPrincipal MemberPrincipal principal,
                                  Authentication authentication,
                                  HttpServletRequest request,
                                  HttpServletResponse response) {
        memberService.transferPresident(principal.getId(), id);
        new SecurityContextLogoutHandler().logout(request, response, authentication);
    }
}