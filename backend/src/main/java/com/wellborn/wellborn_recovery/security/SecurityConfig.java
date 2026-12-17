
package com.wellborn.wellborn_recovery.config;

import com.wellborn.wellborn_recovery.security.JwtFilter;
import jakarta.servlet.DispatcherType;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        .dispatcherTypeMatchers(
                                DispatcherType.ERROR
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.OPTIONS, "/**"
                        ).permitAll()

                        // Authentication

                        .requestMatchers(
                                HttpMethod.POST, "/auth/login"
                        ).permitAll()

                        // Alerts

                        .requestMatchers(
                                HttpMethod.GET,
                                "/alerts/my",
                                "/alerts/summary",
                                "/notification"
                        ).hasAnyRole(
                                "MOTHER", "DOCTOR", "NURSE", "CLINIC"
                        )

                        .requestMatchers(
                                HttpMethod.GET,
                                "/alerts/*/history"
                        ).hasAnyRole("DOCTOR", "NURSE")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/alerts/*/acknowledge"
                        ).hasAnyRole("DOCTOR", "NURSE")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/alerts/*/resolve"
                        ).hasRole("DOCTOR")

                        // Nurse management

                        .requestMatchers(
                                HttpMethod.POST,
                                "/nurse",
                                "/nurse/assignments"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.PUT, "/nurse/*"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/nurse/*/status",
                                "/nurse/assignments/*/end"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/nurse/clinic",
                                "/nurse/*/assignments"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/nurse/me",
                                "/nurse/dashboard",
                                "/nurse/patients",
                                "/nurse/patients/*",
                                "/nurse/patients/*/checkins",
                                "/nurse/checkins"
                        ).hasRole("NURSE")

                        // Family registration and consent

                        .requestMatchers(
                                HttpMethod.POST,
                                "/family/register"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/family/my-members",
                                "/family/consent/my",
                                "/family/consent/*"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/family/consent/*"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/family/consent/*/revoke"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/family/me",
                                "/family/dashboard",
                                "/family/appointments",
                                "/family/careplans"
                        ).hasRole("FAMILY")

                        // Clinic management

                        .requestMatchers(
                                HttpMethod.GET,
                                "/clinic/me",
                                "/clinic/settings",
                                "/clinic/metrics",
                                "/clinic/doctors",
                                "/clinic/mothers",
                                "/clinic/appointments",
                                "/clinic/details/*"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/clinic/*"
                        ).hasRole("CLINIC")

                        // Doctor management

                        .requestMatchers(
                                HttpMethod.GET,
                                "/doctor/me"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/doctor/clinic"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/doctor"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/doctor/*"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/doctor/*"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/doctor/*"
                        ).hasAnyRole("DOCTOR", "CLINIC")

                        // Mother management

                        .requestMatchers(
                                HttpMethod.GET,
                                "/mother/me"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/mother/my"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/mother/clinic"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/mother/doctor"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/mother/*/*"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/mother/*"
                        ).hasAnyRole(
                                "DOCTOR", "MOTHER", "CLINIC"
                        )

                        // Recovery check-ins

                        .requestMatchers(
                                HttpMethod.POST,
                                "/checkin/*"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/checkin/my",
                                "/checkin/my/latest"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/checkin/doctor"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/checkin",
                                "/checkin/*",
                                "/checkin/mother/*"
                        ).hasAnyRole("DOCTOR", "MOTHER")

                        // Assessments

                        .requestMatchers(
                                HttpMethod.POST,
                                "/assessment/*"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/assessment/*"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/assessment/doctor"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/assessment/my"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/assessment",
                                "/assessment/*",
                                "/assessment/mother/*"
                        ).hasAnyRole("DOCTOR", "MOTHER")

                        // Care plans

                        .requestMatchers(
                                HttpMethod.POST,
                                "/careplan/*"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/careplan/*"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/careplan/*/status"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/careplan/doctor"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/careplan/my"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/careplan",
                                "/careplan/*",
                                "/careplan/mother/*"
                        ).hasAnyRole("DOCTOR", "MOTHER")

                        // Appointments

                        .requestMatchers(
                                HttpMethod.POST,
                                "/appointment/*/*"
                        ).hasAnyRole("DOCTOR", "CLINIC")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/appointment/*"
                        ).hasAnyRole("DOCTOR", "CLINIC")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/appointment/*/status"
                        ).hasAnyRole("DOCTOR", "CLINIC")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/appointment/my"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/appointment/doctor"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/appointment/clinic"
                        ).hasRole("CLINIC")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/appointment",
                                "/appointment/*",
                                "/appointment/mother/*"
                        ).hasAnyRole(
                                "DOCTOR", "MOTHER", "CLINIC"
                        )

                        // Medications

                        .requestMatchers(
                                HttpMethod.POST,
                                "/medication"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/medication/*/discontinue"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/medication/*/log"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/medication/my",
                                "/medication/my/logs"
                        ).hasRole("MOTHER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/medication/doctor",
                                "/medication/mother/*"
                        ).hasRole("DOCTOR")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/medication/*",
                                "/medication/*/logs"
                        ).hasAnyRole("DOCTOR", "MOTHER")

                        // Health education and nutrition

                        .requestMatchers(
                                HttpMethod.GET,
                                "/health/search",
                                "/youtube/postpartum",
                                "/news/postpartum",
                                "/nutrition/*"
                        ).hasAnyRole(
                                "DOCTOR", "MOTHER", "CLINIC"
                        )

                        .requestMatchers(
                                HttpMethod.POST,
                                "/nutrition/search"
                        ).hasAnyRole(
                                "DOCTOR", "MOTHER", "CLINIC"
                        )

                        // Educational resources: read only

                        .requestMatchers(
                                HttpMethod.GET,
                                "/resource",
                                "/resource/*"
                        ).hasAnyRole(
                                "DOCTOR", "MOTHER", "CLINIC"
                        )

                        // Deny all unlisted endpoints

                        .anyRequest().denyAll()
                )

                .exceptionHandling(exception -> exception

                        .authenticationEntryPoint(
                                (request, response, authException) -> {
                                    response.setStatus(401);
                                    response.setContentType(
                                            "application/json"
                                    );
                                    response.getWriter().write(
                                            "{\"message\":\"Unauthorized\"}"
                                    );
                                }
                        )

                        .accessDeniedHandler(
                                (request, response, deniedException) -> {
                                    response.setStatus(403);
                                    response.setContentType(
                                            "application/json"
                                    );
                                    response.getWriter().write(
                                            "{\"message\":\"Access denied\"}"
                                    );
                                }
                        )
                )

                .addFilterBefore(
                        jwtFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        return request -> {

            CorsConfiguration config =
                    new CorsConfiguration();

            config.setAllowedOrigins(
                    List.of("http://localhost:3000")
            );

            config.setAllowedMethods(
                    List.of(
                            "GET",
                            "POST",
                            "PUT",
                            "PATCH",
                            "DELETE",
                            "OPTIONS"
                    )
            );

            config.setAllowedHeaders(
                    List.of("*")
            );

            config.setAllowCredentials(true);

            return config;
        };
    }
}
