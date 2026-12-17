import java.io.BufferedReader;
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
}
