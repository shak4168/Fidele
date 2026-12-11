package org.choji.fidele_web.invite.controller;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.invite.dto.InviteLinkResponse;
import org.choji.fidele_web.invite.service.InviteTokenService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/invite-links")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PRESIDENT')")
public class InviteLinkController {

    private final InviteTokenService inviteTokenService;

    @PostMapping
    public InviteLinkResponse create() {
        return inviteTokenService.create();
    }
}