# Employee Management Backend

A Spring Boot backend for the Employee Management System.

## Tech Stack

| Layer            | Technology                |
|------------------|---------------------------|
| Language         | Java 21                   |
| Framework        | Spring Boot 3.x           |
| Build Tool       | Gradle (Kotlin DSL)       |
| Database         | PostgreSQL                |
| Migrations       | Liquibase                 |
| DB Interaction   | jOOQ                      |
| Containerization | Docker / Docker Compose   |

## Getting Started

### Prerequisites

- Java 21+
- Docker and Docker Compose

### Run with Docker Compose

```bash
docker compose up --build
```

### Run locally (database via Docker)

```bash
# Start only the database
docker compose up -d postgres

# Run the application
./gradlew bootRun
```

### Run tests

```bash
./gradlew test
```

### Generate jOOQ classes

```bash
./gradlew generateJooq
```

## Project Structure

```
src/
├── main/
│   ├── java/com/employeemanagement/
│   │   └── EmployeeManagementApplication.java
│   └── resources/
│       ├── application.yml
│       ├── application-local.yml
│       └── db/changelog/
│           └── db.changelog-master.xml
└── test/
    ├── java/com/employeemanagement/
    │   └── EmployeeManagementApplicationTests.java
    └── resources/
        └── application-test.yml
```
