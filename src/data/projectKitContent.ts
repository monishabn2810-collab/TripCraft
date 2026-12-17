import { PLACES_CSV_TEXT } from '../data/placesData';

export interface ProjectSourceFile {
  path: string;
  language: string;
  summary: string;
  content: string;
}

export const PROJECT_SOURCE_FILES: ProjectSourceFile[] = [
  {
    path: 'data/places.csv',
    language: 'csv',
    summary: 'Dataset with 35 realistic tourist attractions across Bengaluru, Mysuru, Mangaluru, and Coorg.',
    content: PLACES_CSV_TEXT,
  },
  {
    path: 'src/Place.java',
    language: 'java',
    summary: 'Model class representing a tourist place with city, name, category, cost, rating, hours, zone, and valueScore.',
    content: `public class Place {
    private String city;
    private String name;
    private String category;
    private double cost;
    private double rating;
    private double hours;
    private String zone;
    private double valueScore;

    public Place() {
    }

    public Place(String city, String name, String category, double cost, double rating, double hours, String zone) {
        this.city = city;
        this.name = name;
        this.category = category;
        this.cost = cost;
        this.rating = rating;
        this.hours = hours;
        this.zone = zone;
        this.valueScore = 0.0;
    }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public double getCost() { return cost; }
    public void setCost(double cost) { this.cost = cost; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public double getHours() { return hours; }
    public void setHours(double hours) { this.hours = hours; }

    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }

    public double getValueScore() { return valueScore; }
    public void setValueScore(double valueScore) { this.valueScore = valueScore; }
}`,
  },
  {
    path: 'src/PlaceRepository.java',
    language: 'java',
    summary: 'Reads places.csv, filters by city, computes valueScore = (rating * 10) / Math.max(cost, 1) + 5 interest bonus, and sorts.',
    content: `import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class PlaceRepository {
    private final String csvFilePath;

    public PlaceRepository(String csvFilePath) {
        this.csvFilePath = csvFilePath;
    }

    public List<Place> loadPlacesByCityAndInterest(String city, String interest) throws IOException {
        List<Place> matchingPlaces = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(new FileReader(csvFilePath, StandardCharsets.UTF_8))) {
            String line = reader.readLine(); // Skip header row
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }

                String[] parts = line.split(",");
                if (parts.length < 7) {
                    continue;
                }

                String placeCity = parts[0].trim();
                if (!placeCity.equalsIgnoreCase(city.trim())) {
                    continue;
                }

                String name = parts[1].trim();
                String category = parts[2].trim();
                double cost = Double.parseDouble(parts[3].trim());
                double rating = Double.parseDouble(parts[4].trim());
                double hours = Double.parseDouble(parts[5].trim());
                String zone = parts[6].trim();

                Place place = new Place(placeCity, name, category, cost, rating, hours, zone);

                double score = (rating * 10.0) / Math.max(cost, 1.0);
                if (interest != null && !interest.trim().isEmpty()
                        && !interest.equalsIgnoreCase("All")
                        && category.equalsIgnoreCase(interest.trim())) {
                    score += 5.0;
                }

                place.setValueScore(Math.round(score * 100.0) / 100.0);
                matchingPlaces.add(place);
            }
        }

        matchingPlaces.sort(
            Comparator.comparingDouble(Place::getValueScore).reversed()
                .thenComparing(Comparator.comparingDouble(Place::getRating).reversed())
                .thenComparingDouble(Place::getCost)
                .thenComparing(Place::getName)
        );

        return matchingPlaces;
    }
}`,
  },
  {
    path: 'src/ItineraryEngine.java',
    language: 'java',
    summary: 'Groups places by geographical zone, starts at 09:00 AM with 15-min buffers, and enforces budget & time caps.',
    content: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ItineraryEngine {

    public static class ScheduledItem {
        private final Place place;
        private final String startTime;
        private final String endTime;
        private final int travelBufferMinutes;

        public ScheduledItem(Place place, String startTime, String endTime, int travelBufferMinutes) {
            this.place = place;
            this.startTime = startTime;
            this.endTime = endTime;
            this.travelBufferMinutes = travelBufferMinutes;
        }

        public Place getPlace() { return place; }
        public String getStartTime() { return startTime; }
        public String getEndTime() { return endTime; }
        public int getTravelBufferMinutes() { return travelBufferMinutes; }
    }

    public static class ItineraryResult {
        private final String city;
        private final double totalBudget;
        private final double totalCost;
        private final double remainingBudget;
        private final double availableHours;
        private final double utilizedHours;
        private final String interest;
        private final List<ScheduledItem> schedule;

        public ItineraryResult(
                String city, double totalBudget, double totalCost, double remainingBudget,
                double availableHours, double utilizedHours, String interest, List<ScheduledItem> schedule) {
            this.city = city;
            this.totalBudget = totalBudget;
            this.totalCost = totalCost;
            this.remainingBudget = remainingBudget;
            this.availableHours = availableHours;
            this.utilizedHours = utilizedHours;
            this.interest = interest;
            this.schedule = schedule;
        }

        public String getCity() { return city; }
        public double getTotalBudget() { return totalBudget; }
        public double getTotalCost() { return totalCost; }
        public double getRemainingBudget() { return remainingBudget; }
        public double getAvailableHours() { return availableHours; }
        public double getUtilizedHours() { return utilizedHours; }
        public String getInterest() { return interest; }
        public List<ScheduledItem> getSchedule() { return schedule; }
    }

    private static final int START_OF_DAY_MINUTES = 9 * 60; // 09:00 AM
    private static final int TRAVEL_BUFFER_MINUTES = 15;

    public ItineraryResult generateItinerary(
            String city, double budget, double availableHours, String interest, List<Place> sortedPlaces) {

        int maxMinutes = (int) Math.round(availableHours * 60.0);
        double remainingBudget = budget;
        int usedMinutes = 0;

        Map<String, List<Place>> zoneMap = new LinkedHashMap<>();
        for (Place place : sortedPlaces) {
            zoneMap.computeIfAbsent(place.getZone(), k -> new ArrayList<>()).add(place);
        }

        List<Map.Entry<String, List<Place>>> orderedZones = new ArrayList<>(zoneMap.entrySet());
        orderedZones.sort((a, b) -> {
            double bestA = getBestFeasibleScore(a.getValue(), budget, maxMinutes);
            double bestB = getBestFeasibleScore(b.getValue(), budget, maxMinutes);
            return Double.compare(bestB, bestA);
        });

        List<ScheduledItem> schedule = new ArrayList<>();

        for (Map.Entry<String, List<Place>> zoneEntry : orderedZones) {
            List<Place> zonePlaces = zoneEntry.getValue();
            zonePlaces.sort(
                Comparator.comparingDouble(Place::getValueScore).reversed()
                    .thenComparing(Comparator.comparingDouble(Place::getRating).reversed())
                    .thenComparingDouble(Place::getCost)
            );

            for (Place place : zonePlaces) {
                int buffer = schedule.isEmpty() ? 0 : TRAVEL_BUFFER_MINUTES;
                int visitMinutes = (int) Math.round(place.getHours() * 60.0);

                boolean fitsBudget = place.getCost() <= remainingBudget + 1e-6;
                boolean fitsTime = (usedMinutes + buffer + visitMinutes) <= maxMinutes;

                if (fitsBudget && fitsTime) {
                    int startMinute = START_OF_DAY_MINUTES + usedMinutes + buffer;
                    int endMinute = startMinute + visitMinutes;

                    schedule.add(new ScheduledItem(
                        place, formatTime(startMinute), formatTime(endMinute), buffer
                    ));

                    remainingBudget -= place.getCost();
                    usedMinutes += buffer + visitMinutes;
                }
            }
        }

        double totalCost = Math.round((budget - remainingBudget) * 100.0) / 100.0;
        double safeRemaining = Math.round(remainingBudget * 100.0) / 100.0;
        double utilizedHours = Math.round((usedMinutes / 60.0) * 100.0) / 100.0;
        String normalizedInterest = (interest == null || interest.trim().isEmpty()) ? "All" : interest.trim();

        return new ItineraryResult(
            city, budget, totalCost, safeRemaining, availableHours, utilizedHours, normalizedInterest, schedule
        );
    }

    private double getBestFeasibleScore(List<Place> places, double budget, int maxMinutes) {
        double best = -1.0;
        for (Place place : places) {
            int visitMinutes = (int) Math.round(place.getHours() * 60.0);
            if (place.getCost() <= budget + 1e-6 && visitMinutes <= maxMinutes) {
                if (place.getValueScore() > best) {
                    best = place.getValueScore();
                }
            }
        }
        return best;
    }

    private String formatTime(int totalMinutesFromMidnight) {
        int hours24 = (totalMinutesFromMidnight / 60) % 24;
        int minutes = totalMinutesFromMidnight % 60;
        String period = hours24 >= 12 ? "PM" : "AM";
        int hours12 = hours24 % 12;
        if (hours12 == 0) hours12 = 12;
        return String.format("%02d:%02d %s", hours12, minutes, period);
    }
}`,
  },
  {
    path: 'src/TripCraftServer.java',
    language: 'java',
    summary: 'Built-in Java HttpServer on port 8080 exposing GET /api/plan with CORS headers and validation.',
    content: `import com.sun.net.httpserver.Headers;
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
            sendJson(exchange, 200, "{\\"status\\":\\"ok\\",\\"service\\":\\"TripCraft\\"}");
        });

        server.setExecutor(null);
        server.start();
        System.out.println("TripCraft Java Backend running at http://localhost:" + PORT);
    }

    private static Path resolveCsvPath() {
        Path direct = Paths.get("data", "places.csv");
        if (Files.exists(direct)) return direct;
        Path parent = Paths.get("..", "data", "places.csv");
        if (Files.exists(parent)) return parent;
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
                sendJson(exchange, 405, "{\\"error\\":\\"Only GET requests are supported on /api/plan.\\"}");
                return;
            }

            try {
                Map<String, String> params = parseQueryParams(exchange.getRequestURI().getRawQuery());
                String city = params.getOrDefault("city", "").trim();
                String budgetRaw = params.getOrDefault("budget", "").trim();
                String hoursRaw = params.getOrDefault("hours", "").trim();
                String interest = params.getOrDefault("interest", "All").trim();

                if (city.isEmpty()) {
                    sendJson(exchange, 400, "{\\"error\\":\\"Destination city is required.\\"}");
                    return;
                }
                if (budgetRaw.isEmpty() || hoursRaw.isEmpty()) {
                    sendJson(exchange, 400, "{\\"error\\":\\"Both budget and available hours are required.\\"}");
                    return;
                }

                double budget = Double.parseDouble(budgetRaw);
                double hours = Double.parseDouble(hoursRaw);

                if (Double.isNaN(budget) || Double.isInfinite(budget) || budget < 0) {
                    sendJson(exchange, 400, "{\\"error\\":\\"Budget must be zero or a positive amount.\\"}");
                    return;
                }
                if (Double.isNaN(hours) || Double.isInfinite(hours) || hours <= 0 || hours > 24) {
                    sendJson(exchange, 400, "{\\"error\\":\\"Available hours must be greater than 0 and at most 24.\\"}");
                    return;
                }

                if (interest.isEmpty()) interest = "All";
                List<Place> places = repository.loadPlacesByCityAndInterest(city, interest);
                if (places.isEmpty()) {
                    sendJson(exchange, 404, "{\\"error\\":\\"No tourist places found for city: " + escapeJson(city) + "\\"}");
                    return;
                }

                ItineraryEngine.ItineraryResult result = engine.generateItinerary(city, budget, hours, interest, places);
                sendJson(exchange, 200, toJson(result));
            } catch (NumberFormatException e) {
                sendJson(exchange, 400, "{\\"error\\":\\"Budget and hours must be valid numeric values.\\"}");
            } catch (Exception e) {
                sendJson(exchange, 500, "{\\"error\\":\\"Unable to process request: " + escapeJson(e.getMessage()) + "\\"}");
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
        if (rawQuery == null || rawQuery.isEmpty()) return params;
        for (String pair : rawQuery.split("&")) {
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
        sb.append("\\"city\\":\\"").append(escapeJson(result.getCity())).append("\\",");
        sb.append("\\"interest\\":\\"").append(escapeJson(result.getInterest())).append("\\",");
        sb.append(String.format(Locale.US, "\\"totalBudget\\":%.2f,", result.getTotalBudget()));
        sb.append(String.format(Locale.US, "\\"totalCost\\":%.2f,", result.getTotalCost()));
        sb.append(String.format(Locale.US, "\\"remainingBudget\\":%.2f,", result.getRemainingBudget()));
        sb.append(String.format(Locale.US, "\\"availableHours\\":%.2f,", result.getAvailableHours()));
        sb.append(String.format(Locale.US, "\\"utilizedHours\\":%.2f,", result.getUtilizedHours()));
        sb.append("\\"schedule\\":[");

        List<ItineraryEngine.ScheduledItem> items = result.getSchedule();
        for (int i = 0; i < items.size(); i++) {
            ItineraryEngine.ScheduledItem item = items.get(i);
            Place p = item.getPlace();
            if (i > 0) sb.append(",");
            sb.append("{");
            sb.append("\\"name\\":\\"").append(escapeJson(p.getName())).append("\\",");
            sb.append("\\"category\\":\\"").append(escapeJson(p.getCategory())).append("\\",");
            sb.append(String.format(Locale.US, "\\"cost\\":%.2f,", p.getCost()));
            sb.append(String.format(Locale.US, "\\"rating\\":%.1f,", p.getRating()));
            sb.append(String.format(Locale.US, "\\"hours\\":%.2f,", p.getHours()));
            sb.append("\\"zone\\":\\"").append(escapeJson(p.getZone())).append("\\",");
            sb.append(String.format(Locale.US, "\\"valueScore\\":%.2f,", p.getValueScore()));
            sb.append("\\"startTime\\":\\"").append(escapeJson(item.getStartTime())).append("\\",");
            sb.append("\\"endTime\\":\\"").append(escapeJson(item.getEndTime())).append("\\",");
            sb.append("\\"travelBufferMinutes\\":").append(item.getTravelBufferMinutes());
            sb.append("}");
        }
        sb.append("]}");
        return sb.toString();
    }

    private static String escapeJson(String text) {
        if (text == null) return "";
        return text.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n").replace("\\r", "\\\\r");
    }
}`,
  },
  {
    path: 'web/index.html',
    language: 'html',
    summary: 'Standalone HTML5 webpage for the local/Vercel frontend.',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TripCraft – Smart Budget &amp; Route Itinerary Planner</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand">
        <h1>TripCraft</h1>
        <p class="subtitle">Smart Budget &amp; Route Itinerary Planner</p>
      </div>
      <div class="header-meta">
        <span>Karnataka Travel Route Engine</span>
      </div>
    </div>
  </header>

  <main class="container main-grid">
    <section class="panel form-panel" aria-labelledby="planner-heading">
      <h2 id="planner-heading">Plan Your Day Trip</h2>
      <p class="panel-desc">Select your destination, budget, available hours, and primary travel interest.</p>
      <form id="itinerary-form" novalidate>
        <div class="field-group">
          <label for="city">Destination City</label>
          <select id="city" name="city" required>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Mysuru">Mysuru</option>
            <option value="Mangaluru">Mangaluru</option>
            <option value="Coorg">Coorg</option>
          </select>
        </div>
        <div class="field-group">
          <label for="budget">Travel Budget (₹)</label>
          <input type="number" id="budget" name="budget" min="0" step="10" value="1000" required />
        </div>
        <div class="field-group">
          <label for="hours">Available Hours</label>
          <input type="number" id="hours" name="hours" min="0.5" max="24" step="0.5" value="8" required />
        </div>
        <div class="field-group">
          <label for="interest">Travel Interest</label>
          <select id="interest" name="interest">
            <option value="All">All Categories</option>
            <option value="Nature">Nature</option>
            <option value="Heritage">Heritage</option>
            <option value="Food">Food</option>
            <option value="Shopping">Shopping</option>
          </select>
        </div>
        <div id="error-box" class="error-box" role="alert" hidden></div>
        <button type="submit" id="generate-btn" class="primary-btn">Generate Schedule</button>
      </form>
      <div class="presets">
        <p class="presets-label">Quick Test Cases</p>
        <div class="preset-list">
          <button type="button" class="preset-btn" data-city="Bengaluru" data-budget="1000" data-hours="8" data-interest="All">Bengaluru · ₹1000 · 8h</button>
          <button type="button" class="preset-btn" data-city="Mysuru" data-budget="1500" data-hours="6" data-interest="Heritage">Mysuru · ₹1500 · 6h</button>
          <button type="button" class="preset-btn" data-city="Mangaluru" data-budget="500" data-hours="4" data-interest="Nature">Mangaluru · ₹500 · 4h</button>
          <button type="button" class="preset-btn" data-city="Coorg" data-budget="2000" data-hours="10" data-interest="Nature">Coorg · ₹2000 · 10h</button>
          <button type="button" class="preset-btn" data-city="Bengaluru" data-budget="20" data-hours="3" data-interest="All">Low Budget · ₹20 · 3h</button>
        </div>
      </div>
    </section>

    <section class="panel results-panel" aria-live="polite">
      <div id="empty-state" class="empty-state">
        <h2>Your Route Itinerary Will Appear Here</h2>
        <p>TripCraft scores attractions by rating and affordability, groups stops by geographical zone, and schedules each visit starting at 09:00 AM with 15-minute travel buffers.</p>
      </div>
      <div id="results-content" hidden>
        <div class="summary-header">
          <div>
            <span class="kicker">Selected Destination</span>
            <h2 id="summary-city">Bengaluru</h2>
          </div>
          <span id="summary-interest" class="interest-note">Interest: All</span>
        </div>
        <div class="metrics-grid">
          <div class="metric-card"><span class="metric-label">Total Estimated Cost</span><strong id="metric-cost" class="metric-value">₹0</strong></div>
          <div class="metric-card"><span class="metric-label">Remaining Budget</span><strong id="metric-remaining" class="metric-value accent">₹0</strong></div>
          <div class="metric-card"><span class="metric-label">Utilized / Available Hours</span><strong id="metric-hours" class="metric-value">0h / 0h</strong></div>
          <div class="metric-card"><span class="metric-label">Planned Stops</span><strong id="metric-stops" class="metric-value">0</strong></div>
        </div>
        <div id="no-match-box" class="no-match-box" hidden>
          <h3>No Places Match Your Selected Conditions</h3>
          <p>Try increasing your budget or available hours, or switching your interest to All Categories.</p>
        </div>
        <div id="schedule-list" class="schedule-list"></div>
      </div>
    </section>
  </main>
  <script src="app.js"></script>
</body>
</html>`,
  },
  {
    path: 'web/style.css',
    language: 'css',
    summary: 'Clean, responsive CSS stylesheet for the standalone TripCraft webpage.',
    content: `:root {
  --bg: #f4f6f8;
  --surface: #ffffff;
  --border: #dce2e8;
  --text: #10202e;
  --muted: #526373;
  --accent: #0f766e;
  --accent-hover: #0d5e58;
  --danger-bg: #fef2f2;
  --danger-text: #b91c1c;
  --danger-border: #fecaca;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: var(--bg);
  color: var(--text);
  line-height: 1.55;
}

.container {
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 20px;
}

.site-header {
  background-color: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 18px 0;
}

.header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.brand h1 {
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.subtitle {
  font-size: 0.9rem;
  color: var(--muted);
}

.header-meta {
  font-size: 0.85rem;
  color: var(--muted);
}

.main-grid {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 24px;
  padding-top: 28px;
  padding-bottom: 48px;
  align-items: start;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 24px;
}

.form-panel h2,
.empty-state h2 {
  font-size: 1.15rem;
  margin-bottom: 6px;
}

.panel-desc {
  font-size: 0.9rem;
  color: var(--muted);
  margin-bottom: 20px;
}

.field-group {
  margin-bottom: 16px;
}

.field-group label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 6px;
}

.field-group input,
.field-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.95rem;
  color: var(--text);
  background: #ffffff;
}

.field-group input:focus,
.field-group select:focus {
  outline: 2px solid var(--accent);
  border-color: var(--accent);
}

.primary-btn {
  width: 100%;
  padding: 12px 16px;
  background-color: var(--accent);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 4px;
}

.primary-btn:hover {
  background-color: var(--accent-hover);
}

.primary-btn:disabled {
  opacity: 0.6;
  cursor: wait;
}

.error-box {
  background: var(--danger-bg);
  color: var(--danger-text);
  border: 1px solid var(--danger-border);
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 0.88rem;
  margin-bottom: 12px;
}

.presets {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.presets-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 10px;
}

.preset-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preset-btn {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 0.8rem;
  color: var(--text);
  cursor: pointer;
}

.preset-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: var(--muted);
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 18px;
}

.kicker {
  font-size: 0.8rem;
  color: var(--muted);
  display: block;
}

.summary-header h2 {
  font-size: 1.5rem;
}

.interest-note {
  font-size: 0.9rem;
  color: var(--muted);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.metric-card {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
}

.metric-label {
  display: block;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 4px;
}

.metric-value {
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
}

.metric-value.accent {
  color: var(--accent);
}

.no-match-box {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 24px;
  text-align: center;
  color: var(--muted);
}

.no-match-box h3 {
  color: var(--text);
  margin-bottom: 6px;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.zone-heading {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--accent);
  margin-top: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--border);
}

.travel-note {
  font-size: 0.82rem;
  color: var(--muted);
  padding: 4px 12px;
}

.stop-card {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.stop-time {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
  margin-bottom: 2px;
}

.stop-name {
  font-size: 1.02rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.stop-meta {
  font-size: 0.85rem;
  color: var(--muted);
}

.stop-cost {
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.stop-cost strong {
  display: block;
  font-size: 1.05rem;
}

.stop-cost span {
  font-size: 0.8rem;
  color: var(--muted);
}

@media (max-width: 900px) {
  .main-grid {
    grid-template-columns: 1fr;
  }

  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 540px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }

  .stop-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .stop-cost {
    text-align: left;
  }
}`,
  },
  {
    path: 'web/app.js',
    language: 'javascript',
    summary: 'Frontend controller fetching /api/plan from TripCraftServer and rendering the schedule.',
    content: `// Change this URL if you deploy the Java backend to a public server
const API_BASE_URL = "http://localhost:8080";

const form = document.getElementById("itinerary-form");
const cityInput = document.getElementById("city");
const budgetInput = document.getElementById("budget");
const hoursInput = document.getElementById("hours");
const interestInput = document.getElementById("interest");
const generateBtn = document.getElementById("generate-btn");
const errorBox = document.getElementById("error-box");

const emptyState = document.getElementById("empty-state");
const resultsContent = document.getElementById("results-content");
const summaryCity = document.getElementById("summary-city");
const summaryInterest = document.getElementById("summary-interest");
const metricCost = document.getElementById("metric-cost");
const metricRemaining = document.getElementById("metric-remaining");
const metricHours = document.getElementById("metric-hours");
const metricStops = document.getElementById("metric-stops");
const noMatchBox = document.getElementById("no-match-box");
const scheduleList = document.getElementById("schedule-list");

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.textContent = "";
  errorBox.hidden = true;
}

function formatCurrency(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function renderSchedule(data) {
  emptyState.hidden = true;
  resultsContent.hidden = false;

  summaryCity.textContent = data.city;
  summaryInterest.textContent = "Interest: " + data.interest;
  metricCost.textContent = formatCurrency(data.totalCost);
  metricRemaining.textContent = formatCurrency(data.remainingBudget);
  metricHours.textContent = \`\${data.utilizedHours}h / \${data.availableHours}h\`;
  metricStops.textContent = String(data.schedule.length);

  scheduleList.innerHTML = "";

  if (!data.schedule || data.schedule.length === 0) {
    noMatchBox.hidden = false;
    return;
  }

  noMatchBox.hidden = true;
  let currentZone = "";

  data.schedule.forEach((item) => {
    if (item.zone !== currentZone) {
      currentZone = item.zone;
      const zoneHeader = document.createElement("div");
      zoneHeader.className = "zone-heading";
      zoneHeader.textContent = "Zone: " + currentZone;
      scheduleList.appendChild(zoneHeader);
    }

    if (item.travelBufferMinutes > 0) {
      const bufferNote = document.createElement("div");
      bufferNote.className = "travel-note";
      bufferNote.textContent = "15-minute travel buffer before next stop";
      scheduleList.appendChild(bufferNote);
    }

    const card = document.createElement("article");
    card.className = "stop-card";
    const costLabel = item.cost === 0 ? "Free Entry" : formatCurrency(item.cost);

    card.innerHTML = \`
      <div>
        <div class="stop-time">\${item.startTime} – \${item.endTime}</div>
        <h3 class="stop-name">\${item.name}</h3>
        <div class="stop-meta">
          \${item.category} · \${item.zone} · Rating \${item.rating}/5 · \${item.hours}h visit
        </div>
      </div>
      <div class="stop-cost">
        <strong>\${costLabel}</strong>
        <span>Score \${item.valueScore}</span>
      </div>
    \`;

    scheduleList.appendChild(card);
  });
}

async function fetchItinerary(city, budget, hours, interest) {
  clearError();

  if (!city) {
    showError("Please select a destination city.");
    return;
  }
  if (isNaN(budget) || budget < 0) {
    showError("Please enter a valid travel budget (0 or greater).");
    return;
  }
  if (isNaN(hours) || hours <= 0 || hours > 24) {
    showError("Please enter available hours between 0.5 and 24.");
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "Generating...";

  try {
    const query = new URLSearchParams({
      city: city,
      budget: String(budget),
      hours: String(hours),
      interest: interest
    });

    const response = await fetch(\`\${API_BASE_URL}/api/plan?\${query.toString()}\`);
    const payload = await response.json();

    if (!response.ok) {
      showError(payload.error || "Unable to generate schedule.");
      return;
    }

    renderSchedule(payload);
  } catch (err) {
    showError(
      "Cannot connect to Java backend at " +
      API_BASE_URL +
      ". Make sure TripCraftServer is running on port 8080."
    );
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "Generate Schedule";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchItinerary(
    cityInput.value.trim(),
    parseFloat(budgetInput.value),
    parseFloat(hoursInput.value),
    interestInput.value
  );
});

document.querySelectorAll(".preset-btn").forEach((button) => {
  button.addEventListener("click", () => {
    cityInput.value = button.dataset.city;
    budgetInput.value = button.dataset.budget;
    hoursInput.value = button.dataset.hours;
    interestInput.value = button.dataset.interest;
    fetchItinerary(
      cityInput.value,
      parseFloat(budgetInput.value),
      parseFloat(hoursInput.value),
      interestInput.value
    );
  });
});`,
  },
  {
    path: '.gitignore',
    language: 'text',
    summary: 'Ignores compiled .class files, output folders, IDE config, and OS artifacts.',
    content: `*.class
out/
bin/
.DS_Store
Thumbs.db
.vscode/
.idea/
*.iml
*.log`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    summary: 'Project overview and quick compile/run instructions.',
    content: `# TripCraft – Smart Budget & Route Itinerary Planner

## Compile and Run
\`\`\`bash
mkdir -p out
javac -d out src/*.java
java -cp out TripCraftServer
\`\`\`
Then open \`web/index.html\` using VS Code Live Server.`,
  },
];

export const VIVA_QUESTIONS: Array<{ q: string; a: string }> = [
  {
    q: '1. What is TripCraft and what real-world problem does it solve?',
    a: 'TripCraft is a budget- and time-constrained day-trip itinerary planner. Instead of giving an unorganized list of tourist spots, it scores attractions by affordability and rating, clusters them by geographical zone, and generates an hour-by-hour schedule that strictly stays within the user’s budget and available hours.',
  },
  {
    q: '2. Why did you choose core Java HttpServer instead of Spring Boot?',
    a: 'Using com.sun.net.httpserver.HttpServer built into JDK 17/21 keeps the backend lightweight, zero-dependency, fast to compile with plain javac, and easy to understand for a single-developer college project without hiding HTTP internals behind framework annotations.',
  },
  {
    q: '3. Explain the valueScore formula used in PlaceRepository.java.',
    a: 'Each place receives valueScore = (rating * 10) / Math.max(cost, 1), plus a +5 bonus if its category matches the selected travel interest. Using Math.max(cost, 1) prevents division by zero for free-entry places while giving high-rated, budget-friendly attractions the highest priority.',
  },
  {
    q: '4. How does TripCraft avoid unnecessary travel between distant locations?',
    a: 'ItineraryEngine groups candidate places into a LinkedHashMap keyed by their geographical zone (such as Central, South, or North), ranks zones by their highest-scoring feasible place, and schedules affordable stops within one zone before moving to the next zone.',
  },
  {
    q: '5. How is time tracking handled in the schedule?',
    a: 'The engine starts at 09:00 AM (540 minutes from midnight), converts each place’s visiting hours into minutes, inserts a 15-minute travel buffer before every stop after the first one, and verifies usedMinutes + buffer + visitMinutes <= availableHours * 60.',
  },
  {
    q: '6. How do you guarantee the schedule never exceeds the user’s budget?',
    a: 'Before adding any attraction, ItineraryEngine checks place.getCost() <= remainingBudget. Only after confirming both budget and time feasibility does it append the stop and subtract its cost from remainingBudget.',
  },
  {
    q: '7. Why is a CSV file used instead of a relational database?',
    a: 'A structured CSV file (data/places.csv) requires zero database server installation, is human-readable in VS Code, is easy to version-control in Git, and loads instantly into memory via BufferedReader.',
  },
  {
    q: '8. What happens if the user enters negative budget, zero hours, or letters?',
    a: 'Both the frontend JavaScript and TripCraftServer.java validate inputs. Invalid or missing parameters return HTTP 400 with a descriptive JSON error message without crashing the server.',
  },
  {
    q: '9. Why are CORS headers required in TripCraftServer.java?',
    a: 'The frontend runs on a different origin (such as Live Server on port 5500 or Vercel HTTPS) than the Java backend on port 8080. Access-Control-Allow-Origin: * allows browser fetch() calls to read the JSON response.',
  },
  {
    q: '10. What does the OPTIONS method check in PlanHandler do?',
    a: 'Browsers send a preflight OPTIONS request before certain cross-origin requests. Responding with HTTP 204 and CORS headers ensures the browser proceeds with the actual GET /api/plan call.',
  },
  {
    q: '11. How does PlaceRepository handle free attractions where cost is 0?',
    a: 'Math.max(cost, 1.0) ensures the denominator is at least 1.0 instead of 0, avoiding ArithmeticException or Infinity while ranking free, high-rated spots favorably.',
  },
  {
    q: '12. What happens when no places match the user’s budget or hours?',
    a: 'ItineraryEngine returns an empty schedule array with totalCost = 0 and remainingBudget = totalBudget, and the frontend displays a clear "No Places Match Your Selected Conditions" message.',
  },
  {
    q: '13. Why is Places sorting deterministic in PlaceRepository?',
    a: 'We chain comparators: valueScore descending, then rating descending, then cost ascending, then name alphabetically. This ensures reproducible results across runs.',
  },
  {
    q: '14. How did you serialize Java objects to JSON without Gson or Jackson?',
    a: 'TripCraftServer.toJson() builds valid UTF-8 JSON using StringBuilder, Locale.US formatting for decimals, and an escapeJson() helper to safely escape quotes and backslashes.',
  },
  {
    q: '15. Why does the deployed Vercel frontend need a public backend URL to work for external users?',
    a: 'http://localhost:8080 points to the visitor’s own computer, not the presenter’s machine. For external users, the Java backend must be hosted publicly (e.g., Render/Railway via Docker) or exposed via a temporary tunnel like ngrok during a live demo.',
  },
  {
    q: '16. Explain the role of Place.java in the architecture.',
    a: 'Place.java is the plain Java domain model (POJO) encapsulating city, name, category, cost, rating, hours, zone, and computed valueScore with getters and setters.',
  },
  {
    q: '17. What is the time complexity of generating an itinerary?',
    a: 'If N is the number of attractions in the selected city, filtering and sorting take O(N log N) and greedy zone-grouped scheduling takes O(N), resulting in sub-millisecond execution.',
  },
  {
    q: '18. How do you ensure UTF-8 characters like the Rupee symbol (₹) render properly?',
    a: 'HTML specifies <meta charset="UTF-8">, CSV is read with StandardCharsets.UTF_8, and the server sets Content-Type: application/json; charset=UTF-8.',
  },
  {
    q: '19. What are the main limitations of the current TripCraft version?',
    a: 'It uses a static CSV dataset for four Karnataka cities, assumes a fixed 15-minute travel buffer rather than live traffic APIs, and supports single-day trips starting at 09:00 AM.',
  },
  {
    q: '20. How could TripCraft be extended in the future?',
    a: 'Future versions can add multi-day trip planning, real-time Google Maps travel durations, user accounts with saved itineraries in a database, and seasonal opening-hour checks.',
  },
];

export const PROJECT_DOCUMENTATION_SECTIONS: Array<{ title: string; body: string }> = [
  {
    title: '1. Project Abstract',
    body: 'TripCraft is a lightweight full-stack travel itinerary planning application built using Core Java (HttpServer) and responsive web technologies (HTML, CSS, JavaScript). It solves the common traveler dilemma of selecting high-value attractions within strict monetary and time limits across Bengaluru, Mysuru, Mangaluru, and Coorg. Using a CSV-backed attraction repository, a value-scoring formula with interest weighting, and zone-grouped greedy scheduling with 15-minute transit buffers, TripCraft generates realistic hour-by-hour day plans starting at 09:00 AM.',
  },
  {
    title: '2. Introduction',
    body: 'Planning a single-day city trip manually requires cross-checking entry fees, visitor ratings, opening durations, and neighborhood distances across multiple websites. TripCraft automates this workflow into a single query: the traveler selects a destination, budget in INR, available hours, and primary interest, and receives an actionable schedule with zero budget or time overruns.',
  },
  {
    title: '3. Problem Statement',
    body: 'Generic travel blogs list popular spots without considering a traveler’s budget ceiling, time window, or geographical clustering—leading to expensive detours, missed attractions, and unrealistic schedules.',
  },
  {
    title: '4. Objectives',
    body: '• Recommend high-rated, budget-friendly attractions using a transparent valueScore metric.\n• Boost relevance for the traveler’s selected category (Nature, Heritage, Food, Shopping).\n• Cluster stops by geographical zone to minimize back-and-forth transit.\n• Enforce strict budget and time boundaries including 15-minute travel buffers.\n• Deliver a zero-framework Java REST backend and clean responsive frontend.',
  },
  {
    title: '5. Existing System vs. Proposed System',
    body: 'Existing travel sites provide static "Top 10 Places" articles or manual map pins without automated cost-and-time scheduling. The proposed TripCraft system computes personalized value scores dynamically from structured CSV data, groups stops into zone clusters, and produces an exact time-slotted schedule with remaining budget and utilized hours.',
  },
  {
    title: '6. Scope of the Project',
    body: 'TripCraft currently covers 35 curated tourist attractions across Bengaluru, Mysuru, Mangaluru, and Coorg, supporting single-day itineraries up to 24 hours starting at 09:00 AM with instant re-calculation.',
  },
  {
    title: '7. Hardware & Software Requirements',
    body: 'Hardware: Standard laptop/desktop with 4 GB RAM or higher, 500 MB free disk space.\nSoftware: JDK 17 or JDK 21, Visual Studio Code with Extension Pack for Java, Git, modern web browser (Chrome/Edge/Firefox), GitHub account, and Vercel account for frontend hosting.',
  },
  {
    title: '8. System Architecture & Modules Description',
    body: 'TripCraft follows a clean 3-tier architecture:\n1) Data Layer (data/places.csv): Stores structured attraction metadata.\n2) Backend Layer (Place, PlaceRepository, ItineraryEngine, TripCraftServer): Parses CSV data, computes value scores, runs zone-grouped scheduling, and serves JSON over HTTP port 8080.\n3) Presentation Layer (web/index.html, style.css, app.js): Captures user constraints, queries /api/plan, and renders KPIs and the timeline.',
  },
  {
    title: '9. Itinerary Generation Algorithm',
    body: 'Step 1: Read places.csv and filter rows matching the selected city.\nStep 2: Compute valueScore = (rating * 10) / Math.max(cost, 1), adding +5 if category matches interest.\nStep 3: Group places by geographical zone and rank zones by top feasible score.\nStep 4: Iterate through zones sequentially starting at 09:00 AM. For each stop, verify cost <= remainingBudget and usedMinutes + buffer + visitMinutes <= maxMinutes (buffer = 0 for first stop, 15 min thereafter).\nStep 5: Return scheduled time slots, total cost, remaining budget, and utilized hours.',
  },
  {
    title: '10. Advantages, Limitations & Conclusion',
    body: 'Advantages: Zero external Java frameworks, instant response time, strict budget/time safety, clean route clustering.\nLimitations: Static CSV dataset and fixed 15-minute inter-stop buffer.\nConclusion: TripCraft demonstrates how clean algorithmic design in Core Java paired with a responsive web UI delivers practical, reliable itinerary planning suitable for real-world travelers and academic evaluation.',
  },
];
