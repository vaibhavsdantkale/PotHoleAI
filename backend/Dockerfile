FROM openjdk:17-jdk-alpine
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN ./mvnw -B package -DskipTests
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/target/potholeai-backend-1.0.0.jar"]
