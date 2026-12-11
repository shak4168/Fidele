package org.choji.fidele_web.global.dev;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.choji.fidele_web.invite.service.InviteTokenService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DevInviteRunner implements ApplicationRunner {

    private final InviteTokenService inviteTokenService;

    @Override
    public void run(ApplicationArguments args) {
        log.info("DEV 가입 토큰: {}", inviteTokenService.create().token());
    }
}