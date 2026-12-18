# --- build stage ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

# --- runtime stage ---
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 10001 nss && mkdir -p /app/storage && chown -R nss /app
COPY --from=build /src/target/core-api-1.0.0.jar app.jar
USER nss
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
