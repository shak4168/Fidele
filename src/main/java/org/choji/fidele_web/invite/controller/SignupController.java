package org.choji.fidele_web.invite.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.choji.fidele_web.invite.dto.SignupRequest;
import org.choji.fidele_web.invite.service.SignupService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/signup")
@RequiredArgsConstructor
public class SignupController {

    private final SignupService signupService;

    /** 링크 확인: 화면이 가입 폼을 보여 주기 전에 호출한다 */
    @GetMapping("/{token}")
    public void validate(@PathVariable String token) {
        signupService.validateLink(token);
    }

    @PostMapping("/{token}")
    @ResponseStatus(HttpStatus.CREATED)
    public void signup(@PathVariable String token, @Valid @RequestBody SignupRequest request) {
        signupService.signup(token, request);
    }
}