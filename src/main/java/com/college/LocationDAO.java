package com.college;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class LocationDAO {
    public record Location(int id, String name, String building, String floor, String description) {}

    public List<Location> searchLocations(String searchText) throws SQLException {
        List<Location> locations = new ArrayList<>();

        String sql = """
                SELECT id, location_name, building, floor, description
                FROM college_locations
                WHERE location_name LIKE ?
                   OR building LIKE ?
                   OR description LIKE ?
                ORDER BY location_name
                """;

        String searchPattern = "%" + searchText + "%";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, searchPattern);
            statement.setString(2, searchPattern);
            statement.setString(3, searchPattern);

            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    locations.add(new Location(
                            result.getInt("id"),
                            result.getString("location_name"),
                            result.getString("building"),
                            result.getString("floor"),
                            result.getString("description")
                    ));
                }
            }
        }

        return locations;
    }
}
