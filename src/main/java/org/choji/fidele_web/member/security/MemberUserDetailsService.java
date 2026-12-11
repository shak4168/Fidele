package org.choji.fidele_web.member.security;

import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.repository.MemberRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class MemberUserDetailsService implements UserDetailsService {

    private final MemberRepository memberRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String loginId) {
        Member member = memberRepository.findByLoginId(loginId.toLowerCase(Locale.ROOT))
                .filter(Member::canLogin)
                .orElseThrow(() -> new UsernameNotFoundException("로그인할 수 없는 계정입니다."));
        return new MemberPrincipal(member);
    }
}