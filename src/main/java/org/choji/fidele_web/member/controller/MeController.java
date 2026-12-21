package org.choji.fidele_web.member.controller;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.member.dto.MeResponse;
import org.choji.fidele_web.member.security.MemberPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {

    @GetMapping
    public MeResponse me(@AuthenticationPrincipal MemberPrincipal principal) {
        return new MeResponse(principal.getId(), principal.getUsername(), principal.getRole().name());
    }
}