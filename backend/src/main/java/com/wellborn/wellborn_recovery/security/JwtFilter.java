
package com.wellborn.wellborn_recovery.security;

import com.wellborn.wellborn_recovery.entity.User;
import com.wellborn.wellborn_recovery.service.UserService;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtFilter.class);

    private final JwtUtil jwtUtil;
    private final UserService userService;

    public JwtFilter(
            JwtUtil jwtUtil,
            UserService userService) {

        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request) {

        return "OPTIONS".equalsIgnoreCase(
                request.getMethod()
        ) || (
                "POST".equalsIgnoreCase(request.getMethod())
                        && "/auth/login".equals(request.getServletPath())
        );
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        logger.info(
                "JWT FILTER: {} {}",
                request.getMethod(),
                request.getServletPath()
        );

        String authHeader =
                request.getHeader("Authorization");

        if (authHeader == null ||
                !authHeader.startsWith("Bearer ")) {

            logger.warn(
                    "JWT FILTER: Bearer token missing"
            );

            filterChain.doFilter(request, response);
            return;
        }

        try {

            String token =
                    authHeader.substring(7).trim();

            String username =
                    jwtUtil.extractUsername(token);

            logger.info(
                    "JWT FILTER: Token parsed successfully"
            );

            if (username == null ||
                    username.isBlank()) {

                logger.warn(
                        "JWT FILTER: Token subject missing"
                );

            } else if (
                    SecurityContextHolder.getContext()
                            .getAuthentication() == null) {

                User user =
                        userService.findByUsername(username);

                if (user == null) {

                    logger.warn(
                            "JWT FILTER: User not found"
                    );

                } else if (user.getRole() == null ||
                        user.getRole().isBlank()) {

                    logger.warn(
                            "JWT FILTER: User role missing"
                    );

                } else if (
                        !jwtUtil.validateToken(
                                token, user.getUsername()
                        )) {

                    logger.warn(
                            "JWT FILTER: Token validation failed"
                    );

                } else {

                    String role = user.getRole();

                    if (!role.startsWith("ROLE_")) {
                        role = "ROLE_" + role;
                    }

                    UsernamePasswordAuthenticationToken
                            authentication =
                            new UsernamePasswordAuthenticationToken(
                                    user.getUsername(),
                                    null,
                                    List.of(
                                            new SimpleGrantedAuthority(role)
                                    )
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    logger.info(
                            "JWT FILTER: Authentication successful. Authority: {}",
                            role
                    );
                }

            } else {

                logger.info(
                        "JWT FILTER: Security context already contains authentication"
                );
            }

        } catch (JwtException | IllegalArgumentException e) {

            SecurityContextHolder.clearContext();

            logger.warn(
                    "JWT FILTER: Authentication failed. Exception: {}",
                    e.getClass().getSimpleName()
            );
        }

        filterChain.doFilter(request, response);
    }
}
