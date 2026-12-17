import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class TripCraftServer {
    private static final int PORT = 8080;

    public static void main(String[] args) throws IOException {
        Path csvPath = resolveCsvPath();
        PlaceRepository repository = new PlaceRepository(csvPath.toString());
        ItineraryEngine engine = new ItineraryEngine();

        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/api/plan", new PlanHandler(repository, engine));
        server.createContext("/api/health", exchange -> {
            addCorsHeaders(exchange.getResponseHeaders());
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            sendJson(exchange, 200, "{\"status\":\"ok\",\"service\":\"TripCraft\"}");
        });

        server.setExecutor(null);
        server.start();
        System.out.println("TripCraft Java Backend running at http://localhost:" + PORT);
        System.out.println("Endpoint ready: http://localhost:" + PORT + "/api/plan?city=Bengaluru&budget=1000&hours=8&interest=All");
    }

    private static Path resolveCsvPath() {
        Path direct = Paths.get("data", "places.csv");
        if (Files.exists(direct)) {
            return direct;
        }
        Path parent = Paths.get("..", "data", "places.csv");
        if (Files.exists(parent)) {
            return parent;
        }
        return direct;
    }

    static class PlanHandler implements HttpHandler {
        private final PlaceRepository repository;
        private final ItineraryEngine engine;

        public PlanHandler(PlaceRepository repository, ItineraryEngine engine) {
            this.repository = repository;
            this.engine = engine;
        }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange.getResponseHeaders());

            String method = exchange.getRequestMethod();
            if ("OPTIONS".equalsIgnoreCase(method)) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"GET".equalsIgnoreCase(method)) {
                sendJson(exchange, 405, "{\"error\":\"Only GET requests are supported on /api/plan.\"}");
                return;
            }

            try {
                Map<String, String> params = parseQueryParams(exchange.getRequestURI().getRawQuery());

                String city = params.getOrDefault("city", "").trim();
                String budgetRaw = params.getOrDefault("budget", "").trim();
                String hoursRaw = params.getOrDefault("hours", "").trim();
                String interest = params.getOrDefault("interest", "All").trim();

                if (city.isEmpty()) {
                    sendJson(exchange, 400, "{\"error\":\"Destination city is required.\"}");
                    return;
                }
                if (budgetRaw.isEmpty() || hoursRaw.isEmpty()) {
                    sendJson(exchange, 400, "{\"error\":\"Both budget and available hours are required.\"}");
                    return;
                }

                double budget;
                double hours;
                try {
                    budget = Double.parseDouble(budgetRaw);
                    hours = Double.parseDouble(hoursRaw);
                } catch (NumberFormatException e) {
                    sendJson(exchange, 400, "{\"error\":\"Budget and hours must be valid numeric values.\"}");
                    return;
                }

                if (Double.isNaN(budget) || Double.isInfinite(budget) || budget < 0) {
                    sendJson(exchange, 400, "{\"error\":\"Budget must be zero or a positive amount.\"}");
                    return;
                }
                if (Double.isNaN(hours) || Double.isInfinite(hours) || hours <= 0 || hours > 24) {
                    sendJson(exchange, 400, "{\"error\":\"Available hours must be greater than 0 and at most 24.\"}");
                    return;
                }

                if (interest.isEmpty()) {
                    interest = "All";
                }

                List<Place> places = repository.loadPlacesByCityAndInterest(city, interest);
                if (places.isEmpty()) {
                    sendJson(exchange, 404, "{\"error\":\"No tourist places found for city: " + escapeJson(city) + "\"}");
                    return;
                }

                ItineraryEngine.ItineraryResult result = engine.generateItinerary(city, budget, hours, interest, places);
                String jsonResponse = toJson(result);
                sendJson(exchange, 200, jsonResponse);
            } catch (Exception e) {
                sendJson(exchange, 500, "{\"error\":\"Unable to process itinerary request: " + escapeJson(e.getMessage()) + "\"}");
            }
        }
    }

    private static void addCorsHeaders(Headers headers) {
        headers.set("Access-Control-Allow-Origin", "*");
        headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Content-Type");
        headers.set("Content-Type", "application/json; charset=UTF-8");
    }

    private static void sendJson(HttpExchange exchange, int statusCode, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static Map<String, String> parseQueryParams(String rawQuery) {
        Map<String, String> params = new HashMap<>();
        if (rawQuery == null || rawQuery.isEmpty()) {
            return params;
        }
        String[] pairs = rawQuery.split("&");
        for (String pair : pairs) {
            int idx = pair.indexOf('=');
            if (idx > 0) {
                String key = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String value = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                params.put(key, value);
            }
        }
        return params;
    }

    private static String toJson(ItineraryEngine.ItineraryResult result) {
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"city\":\"").append(escapeJson(result.getCity())).append("\",");
        sb.append("\"interest\":\"").append(escapeJson(result.getInterest())).append("\",");
        sb.append(String.format(Locale.US, "\"totalBudget\":%.2f,", result.getTotalBudget()));
        sb.append(String.format(Locale.US, "\"totalCost\":%.2f,", result.getTotalCost()));
        sb.append(String.format(Locale.US, "\"remainingBudget\":%.2f,", result.getRemainingBudget()));
        sb.append(String.format(Locale.US, "\"availableHours\":%.2f,", result.getAvailableHours()));
        sb.append(String.format(Locale.US, "\"utilizedHours\":%.2f,", result.getUtilizedHours()));
        sb.append("\"schedule\":[");

        List<ItineraryEngine.ScheduledItem> items = result.getSchedule();
        for (int i = 0; i < items.size(); i++) {
            ItineraryEngine.ScheduledItem item = items.get(i);
            Place p = item.getPlace();
            if (i > 0) {
                sb.append(",");
            }
            sb.append("{");
            sb.append("\"name\":\"").append(escapeJson(p.getName())).append("\",");
            sb.append("\"category\":\"").append(escapeJson(p.getCategory())).append("\",");
            sb.append(String.format(Locale.US, "\"cost\":%.2f,", p.getCost()));
            sb.append(String.format(Locale.US, "\"rating\":%.1f,", p.getRating()));
            sb.append(String.format(Locale.US, "\"hours\":%.2f,", p.getHours()));
            sb.append("\"zone\":\"").append(escapeJson(p.getZone())).append("\",");
            sb.append(String.format(Locale.US, "\"valueScore\":%.2f,", p.getValueScore()));
            sb.append("\"startTime\":\"").append(escapeJson(item.getStartTime())).append("\",");
            sb.append("\"endTime\":\"").append(escapeJson(item.getEndTime())).append("\",");
            sb.append("\"travelBufferMinutes\":").append(item.getTravelBufferMinutes());
            sb.append("}");
        }

        sb.append("]}");
        return sb.toString();
    }

    private static String escapeJson(String text) {
        if (text == null) {
            return "";
        }
        return text.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }
}
