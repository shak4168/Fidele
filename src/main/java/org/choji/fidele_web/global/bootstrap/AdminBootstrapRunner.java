package org.choji.fidele_web.global.bootstrap;

import lombok.extern.slf4j.Slf4j;
import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.Role;
import org.choji.fidele_web.member.repository.MemberRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;

@Slf4j
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminLoginId;
    private final String adminPassword;
    private final String adminName;

    public AdminBootstrapRunner(
            MemberRepository memberRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.login-id:}") String adminLoginId,
            @Value("${app.admin.password:}") String adminPassword,
            @Value("${app.admin.name:관리자}") String adminName) {
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminLoginId = adminLoginId;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // 환경변수가 없으면 아무것도 하지 않음 (개발 중 admin 없이도 부팅되도록)
        if (!StringUtils.hasText(adminLoginId) || !StringUtils.hasText(adminPassword)) {
            log.info("ADMIN 부트스트랩: 환경변수 미설정 → 건너뜀");
            return;
        }
        String loginId = adminLoginId.toLowerCase(Locale.ROOT);
        // 이미 있으면 다시 만들지 않음 (멱등)
        if (memberRepository.existsByLoginId(loginId)) {
            log.info("ADMIN 부트스트랩: '{}' 이미 존재 → 건너뜀", loginId);
            return;
        }
        Member admin = Member.signUp(adminName, loginId, passwordEncoder.encode(adminPassword));
        admin.changeRole(Role.ADMIN);
        memberRepository.save(admin);
        log.info("ADMIN 부트스트랩: '{}' 생성 완료", loginId); // 비밀번호는 절대 로그에 남기지 않음
    }
}