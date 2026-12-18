# --- Etapa 1: compilar con Maven ---
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q package -DskipTests

# --- Etapa 2: imagen final solo con el JRE y el .jar ---
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --no-create-home corteya
COPY --from=build /app/target/corteya-api-*.jar app.jar
USER corteya
EXPOSE 8080
# Ajustado a contenedores chicos (el plan gratis de Render tiene 512 MB)
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-jar", "app.jar"]
