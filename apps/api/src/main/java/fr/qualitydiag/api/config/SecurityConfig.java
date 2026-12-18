package fr.qualitydiag.api.config;

import fr.qualitydiag.api.auth.JwtAuthenticationFilter;
import fr.qualitydiag.api.user.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final UserDetailsServiceImpl userDetailsService;

    @Value("${app.cors.allowed-origins:http://localhost:3000,http://localhost:4200}")
    private String[] allowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          UserDetailsServiceImpl userDetailsService) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        List<String> patterns = Arrays.stream(allowedOrigins)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        if (patterns.isEmpty()) {
            patterns = List.of("*");
        }
        config.setAllowedOriginPatterns(patterns);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .headers(headers -> headers
                .frameOptions(frame -> frame.deny())
                .xssProtection(xss -> {})
                .contentTypeOptions(cto -> {})
                .referrerPolicy(ref -> ref.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/refresh").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/forgot-password").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/reset-password").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/cms/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/diagnostics/public/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/diagnostics/simulate").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/settings/public").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/prospects").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/appointments/public").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/public/dossier/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/content/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/pricing/simulate").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/leads/professional").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/geography/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/geography/coverage/check").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/quote-sessions").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/quote-sessions/current").permitAll()
                .requestMatchers(HttpMethod.PATCH, "/api/v1/quote-sessions/current").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/api/v1/quote-sessions/current").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/quote-sessions/current/property").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/quote-sessions/current/eligible-diagnostics").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/quote-sessions/current/diagnostics").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/quote-sessions/current/estimate").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/quote-sessions/current/contact").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/availability").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/bookings/hold").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/api/v1/bookings/hold/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/bookings/confirm").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/bookings/**").permitAll()
                .requestMatchers("/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
