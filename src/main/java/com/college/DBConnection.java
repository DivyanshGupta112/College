package com.college;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {

    private static final String URL = System.getenv().getOrDefault(
            "DB_URL", "jdbc:mysql://localhost:3306/college_location_finder");

    private static final String USER = System.getenv().getOrDefault(
            "DB_USER", "root");

    private static final String PASSWORD = System.getenv().getOrDefault(
            "DB_PASSWORD", "golu");

    public static Connection getConnection() throws SQLException {
    try {
        Class.forName("com.mysql.cj.jdbc.Driver");
    } catch (ClassNotFoundException e) {
        throw new SQLException("MySQL driver not found on classpath", e);
    }
    return DriverManager.getConnection(URL, USER, PASSWORD);
}
}