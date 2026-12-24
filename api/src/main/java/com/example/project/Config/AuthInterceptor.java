package com.example.project.Config;

import com.example.project.Auth.JwtService;
import com.example.project.Exceptions.ForbiddenException;
import com.example.project.Exceptions.UnauthorizedException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

// Reading the timetable is public. Changing it (POST/PUT/DELETE) needs a login token
// ("Authorization: Bearer ...") with the MANAGER role: no token is 401, an instructor is 403.
@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final JwtService jwtService;

    public AuthInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String method = request.getMethod();
        // OPTIONS is the browser's CORS check, it never has the token
        if (method.equals("GET") || method.equals("OPTIONS")) {
            return true;
        }

        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new UnauthorizedException("Please log in");
        }

        Claims claims;
        try {
            claims = jwtService.readToken(header.substring(7));
        } catch (JwtException | IllegalArgumentException e) {
            throw new UnauthorizedException("Your login has expired. Please log in again");
        }

        if (!"MANAGER".equals(claims.get("role", String.class))) {
            throw new ForbiddenException("Only a manager can change the timetable");
        }
        return true;
    }
}
