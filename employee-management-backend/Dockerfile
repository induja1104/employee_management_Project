# =============================================================================
# Stage 1 — Build
# =============================================================================
FROM eclipse-temurin:21-jdk-alpine AS build

WORKDIR /workspace

# Copy Gradle wrapper and dependency manifests first to leverage layer caching.
COPY gradle/ gradle/
COPY gradlew settings.gradle build.gradle ./

RUN chmod +x gradlew

# Download dependencies before copying source (cache-friendly).
RUN ./gradlew dependencies --no-daemon --quiet || true

# Copy source and build the fat jar.
COPY src/ src/

RUN ./gradlew bootJar --no-daemon -x test

# =============================================================================
# Stage 2 — Runtime
# =============================================================================
FROM eclipse-temurin:21-jre-alpine AS runtime

LABEL maintainer="employee-management-team"
LABEL org.opencontainers.image.title="Employee Management Backend"
LABEL org.opencontainers.image.description="Spring Boot backend for the Employee Management System"

RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

WORKDIR /app

COPY --from=build /workspace/build/libs/*.jar app.jar

RUN chown appuser:appgroup app.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
