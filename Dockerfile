# ---- Build stage ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY backend/bikedemo/pom.xml .
RUN mvn -q dependency:go-offline
COPY backend/bikedemo/src ./src
RUN mvn -q clean package -DskipTests

# ---- Run stage ----
FROM mcr.microsoft.com/openjdk/jdk:21-ubuntu
WORKDIR /app
ARG JAVA_OPTS
ENV JAVA_OPTS=$JAVA_OPTS
COPY --from=build /app/target/*.jar bikewebsite.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar bikewebsite.jar"]
