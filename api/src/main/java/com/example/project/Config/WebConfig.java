package com.example.project.Config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final ApiKeyInterceptor apiKeyInterceptor;
    private final String[] allowedOrigins;

    @Autowired
    public WebConfig(ApiKeyInterceptor apiKeyInterceptor,
                     @Value("${app.cors.allowed-origins}") String[] allowedOrigins) {
        this.apiKeyInterceptor = apiKeyInterceptor;
        this.allowedOrigins = allowedOrigins;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {

        registry.addInterceptor(apiKeyInterceptor)
                .excludePathPatterns("/", "/index.html", "/assets/**", "/favicon.ico");
    }

    // The Angular app runs on another origin (localhost:4200, or its Netlify address),
    // so the browser only lets it call this API if the API says that origin is allowed.
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("X-API-Key", "Content-Type");
    }
}
