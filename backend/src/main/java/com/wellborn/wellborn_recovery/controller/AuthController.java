
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.User;
import com.wellborn.wellborn_recovery.security.JwtUtil;
import com.wellborn.wellborn_recovery.service.UserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody User loginRequest) {

        User user = userService.login(
                loginRequest.getUsername(),
                loginRequest.getPassword()
        );

        if (user == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "success", false,
                            "message", "Invalid username or password"
                    ));
        }

        String token = jwtUtil.generateToken(
                user.getUsername(),
                user.getRole()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "token", token,
                "username", user.getUsername(),
                "role", user.getRole()
        ));
    }
}
