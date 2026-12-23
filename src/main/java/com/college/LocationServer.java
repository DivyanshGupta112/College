package com.college;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.List;

public class LocationServer {
    private static final int PORT = 8080;
    private static final LocationDAO locationDAO = new LocationDAO();

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        server.createContext("/api/locations", LocationServer::handleLocationSearch);
        server.createContext("/", LocationServer::handleFrontend);

        server.start();
        System.out.println("College Location Finder is running.");
        System.out.println("Open http://localhost:" + PORT);
    }

    private static void handleLocationSearch(HttpExchange exchange) throws IOException {
        if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendJson(exchange, 405, "{\"error\":\"Only GET requests are supported.\"}");
            return;
        }

        try {
            String rawQuery = exchange.getRequestURI().getRawQuery();
            String searchText = getQueryParameter(rawQuery, "q");

            List<LocationDAO.Location> locations = locationDAO.searchLocations(searchText);
            StringBuilder json = new StringBuilder("[");
            for (int i = 0; i < locations.size(); i++) {
                LocationDAO.Location location = locations.get(i);
                if (i > 0) json.append(",");

                json.append("{")
                    .append("\"id\":").append(location.id()).append(",")
                    .append("\"name\":\"").append(escapeJson(location.name())).append("\",")
                    .append("\"building\":\"").append(escapeJson(location.building())).append("\",")
                    .append("\"floor\":\"").append(escapeJson(location.floor())).append("\",")
                    .append("\"description\":\"").append(escapeJson(location.description())).append("\"")
                    .append("}");
            }
            json.append("]");

            sendJson(exchange, 200, json.toString());
        } catch (SQLException e) {
            e.printStackTrace();
            sendJson(exchange, 500,
                    "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private static void handleFrontend(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if ("/".equals(path)) path = "/index.html";

        // Only serve the known frontend files.
        String resourceName = switch (path) {
            case "/index.html" -> "/static/index.html";
            case "/style.css" -> "/static/style.css";
            case "/script.js" -> "/static/script.js";
            case "/ui.js" -> "/static/ui.js";
            case "/college-map.svg" -> "/static/college-map.svg";
            default -> null;
        };

        if (resourceName == null) {
            sendText(exchange, 404, "Page not found.", "text/plain; charset=UTF-8");
            return;
        }

        try (InputStream input = LocationServer.class.getResourceAsStream(resourceName)) {
            if (input == null) {
                sendText(exchange, 500, "Frontend file is missing from the project: " + resourceName,
                        "text/plain; charset=UTF-8");
                return;
            }

            byte[] content = input.readAllBytes();
            String contentType = resourceName.endsWith(".css")
                    ? "text/css; charset=UTF-8"
                    : resourceName.endsWith(".js")
                    ? "application/javascript; charset=UTF-8"
                    : resourceName.endsWith(".svg")
                    ? "image/svg+xml"
                    : "text/html; charset=UTF-8";

            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.sendResponseHeaders(200, content.length);
            exchange.getResponseBody().write(content);
            exchange.close();
        }
    }

    private static String getQueryParameter(String rawQuery, String key) {
        if (rawQuery == null || rawQuery.isBlank()) return "";

        for (String part : rawQuery.split("&")) {
            String[] pair = part.split("=", 2);
            String parameterName = URLDecoder.decode(pair[0], StandardCharsets.UTF_8);
            if (parameterName.equals(key)) {
                return pair.length > 1
                        ? URLDecoder.decode(pair[1], StandardCharsets.UTF_8).trim()
                        : "";
            }
        }
        return "";
    }

    private static String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r")
                    .replace("\t", "\\t");
    }

    private static void sendJson(HttpExchange exchange, int status, String body) throws IOException {
        sendText(exchange, status, body, "application/json; charset=UTF-8");
    }

    private static void sendText(HttpExchange exchange, int status, String body, String contentType)
            throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
        exchange.close();
    }
}
