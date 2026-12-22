package org.choji.fidele_web.member.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.member.dto.MeResponse;
import org.choji.fidele_web.member.dto.MemberDetailResponse;
import org.choji.fidele_web.member.dto.UpdateProfileRequest;
import org.choji.fidele_web.member.security.MemberPrincipal;
import org.choji.fidele_web.member.service.MemberService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.choji.fidele_web.member.dto.ChangePasswordRequest;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {
    private final MemberService memberService;

    @GetMapping
    public MeResponse me(@AuthenticationPrincipal MemberPrincipal principal) {
        return new MeResponse(principal.getId(), principal.getUsername(), principal.getRole().name());
    }

    @PatchMapping
    public void updateMe(@Valid @RequestBody UpdateProfileRequest request,
                         @AuthenticationPrincipal MemberPrincipal principal) {
        memberService.updateMyProfile(principal.getId(), request);
    }

    @GetMapping("/profile")
    public MemberDetailResponse myProfile(@AuthenticationPrincipal MemberPrincipal principal) {
        return memberService.getMember(principal.getId());
    }

    @PatchMapping("/password")
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal MemberPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse,
            Authentication authentication) {
        memberService.changeMyPassword(principal.getId(), request);
        new SecurityContextLogoutHandler().logout(httpRequest, httpResponse, authentication);
        return ResponseEntity.noContent().build();
    }
}