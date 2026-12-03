package com.suvadi.auth.security;

import com.suvadi.auth.oauth.OAuthLoginHandlers;
import com.suvadi.auth.oauth.OAuthPaths;
import com.suvadi.auth.service.AuthService;
import com.suvadi.auth.service.JwtService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /** Auth endpoints a signed-out browser must reach. Everything else needs a valid session. */
    private static final String[] PUBLIC_AUTH_PATHS = {
            "/api/v1/auth/status",
            "/api/v1/auth/setup",
            "/api/v1/auth/login",
            "/api/v1/auth/logout",
    };

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtService jwtService, AuthService authService,
                                                   OAuthLoginHandlers oauthHandlers) throws Exception {
        // Built here rather than declared as a bean: a Filter bean would also run as a plain servlet filter
        JwtAuthenticationFilter jwtFilter = new JwtAuthenticationFilter(jwtService, authService);
        http
            // Sessions are a cookie that is SameSite=Lax, so cross-site POSTs never carry it.
            // That is the CSRF defence, which is why no CSRF token is issued.
            .csrf(csrf -> csrf.disable())
            // Reuses the existing CorsFilter bean (CorsConfig), so allowed origins stay in one place
            .cors(Customizer.withDefaults())
            // IF_REQUIRED, not STATELESS: the provider round trip keeps its state in a session.
            // The success handler discards that session, so ordinary API requests stay token-only.
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(PUBLIC_AUTH_PATHS).permitAll()
                .requestMatchers(OAuthPaths.AUTHORIZE_BASE + "/**", OAuthPaths.CALLBACK_BASE + "/**").permitAll()
                // Lets Spring render real error responses instead of masking them as 401
                .requestMatchers("/error").permitAll()
                .anyRequest().authenticated())
            .oauth2Login(oauth -> oauth
                .authorizationEndpoint(endpoint -> endpoint.baseUri(OAuthPaths.AUTHORIZE_BASE))
                .redirectionEndpoint(endpoint -> endpoint.baseUri(OAuthPaths.CALLBACK_PATTERN))
                .successHandler(oauthHandlers)
                .failureHandler(oauthHandlers))
            .exceptionHandling(handling -> handling.authenticationEntryPoint((request, response, ex) -> {
                response.setStatus(401);
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.getWriter().write("{\"code\":\"UNAUTHENTICATED\",\"message\":\"Sign in required.\"}");
            }))
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
