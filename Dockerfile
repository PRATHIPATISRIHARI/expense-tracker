# Multi-stage build for Spring Boot with Java 21
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Copy backend maven wrapper and pom.xml
COPY backend/mvnw .
COPY backend/.mvn .mvn
COPY backend/pom.xml .

# Download dependencies
RUN ./mvnw dependency:go-offline -B

# Copy backend source code and build
COPY backend/src src
RUN ./mvnw clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copy built jar from builder stage
COPY --from=builder /app/target/expensetracker-0.0.1-SNAPSHOT.jar app.jar

# Expose server port
EXPOSE 8080

# Run Spring Boot app
ENTRYPOINT ["java", "-jar", "app.jar"]
