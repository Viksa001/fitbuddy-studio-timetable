# Build stage: compile the Spring Boot jar with Maven.
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q -DskipTests package

# Run stage: only a Java runtime and the jar.
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/demo-0.0.1-SNAPSHOT.jar app.jar
# The H2 database console is only for local development; never expose it on the server.
ENV H2_CONSOLE=false
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
