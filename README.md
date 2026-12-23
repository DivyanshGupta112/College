# College Location Finder

A small college minor project using HTML, CSS, JavaScript, Java, Maven and MySQL.

## Features

- Displays college locations stored in MySQL.
- Searches locations by location name, building or description.
- Uses a Java HTTP server to connect the frontend to the database.

## Requirements

- Java JDK 17 or later
- Maven
- MySQL Server

## 1. Create the database

1. Open MySQL Workbench or your MySQL command line.
2. Open and execute `database/college_locations.sql`.
3. This creates the `college_location_finder` database, the `college_locations` table and sample records.

## 2. Configure the database connection

Open:

`src/main/java/com/college/DBConnection.java`

Set `USER` and `PASSWORD` to your local MySQL username and password if they differ from the defaults.

The default settings are:
- Database: `college_location_finder`
- Username: `root`
- Password: empty

Alternatively, set the environment variables `DB_URL`, `DB_USER` and `DB_PASSWORD`.

## 3. Run the project

Open a terminal in the folder containing `pom.xml`, then run:

```bash
mvn clean compile exec:java
```

Maven downloads the MySQL JDBC driver the first time it runs.

When the terminal says the server is running, open:

`http://localhost:8080`

Keep the terminal open while using the website.

## How it works

1. The browser loads the HTML, CSS and JavaScript from the Java server.
2. JavaScript sends a search request to `/api/locations`.
3. `LocationServer.java` receives the request.
4. `LocationDAO.java` runs a SELECT query using JDBC.
5. `DBConnection.java` connects to MySQL.
6. The Java server returns matching records as JSON.
7. JavaScript displays the results.

## Project structure

```text
CollegeLocationFinder/
├── database/
│   └── college_locations.sql
├── src/
│   └── main/
│       ├── java/com/college/
│       │   ├── DBConnection.java
│       │   ├── LocationDAO.java
│       │   └── LocationServer.java
│       └── resources/static/
│           ├── index.html
│           ├── style.css
│           └── script.js
├── pom.xml
└── README.md
```

This is a basic demonstration project. The sample college locations should be replaced with the actual locations of your college.
