package org.choji.fidele_web.member.security;

import org.choji.fidele_web.member.entity.Member;
import org.choji.fidele_web.member.entity.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class MemberPrincipal implements UserDetails {

    private final Long id;
    private final String loginId;
    private final String passwordHash;
    private final Role role;

    public MemberPrincipal(Member member) {
        this.id = member.getId();
        this.loginId = member.getLoginId();
        this.passwordHash = member.getPasswordHash();
        this.role = member.getRole();
    }

    public Long getId() { return id; }

    public Role getRole() { return role; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() { return loginId; }
}