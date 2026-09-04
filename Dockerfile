# Stage 1: Build the frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json* frontend/bun.lock* ./
# Install dependencies (falling back to npm if bun/yarn aren't used in this image)
RUN npm install
COPY frontend/ ./
# Build the frontend output
RUN npm run build

# Stage 2: Build the backend and bundle the frontend
FROM maven:3.9-eclipse-temurin-21 AS backend-build
WORKDIR /app
COPY pom.xml .
# Download dependencies first to cache them
RUN mvn dependency:go-offline -B
COPY src ./src
# Copy the built frontend into the backend's static directory before packaging
COPY --from=frontend-build /app/.output/public ./src/main/resources/static
# Build the backend application
RUN mvn clean package -DskipTests

# Stage 3: Run the application
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
# Copy the built jar file
COPY --from=backend-build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70.0", "-XX:+UseSerialGC", "-Xss512k", "-jar", "app.jar"]

