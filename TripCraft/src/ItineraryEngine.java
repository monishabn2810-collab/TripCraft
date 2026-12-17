import java.util.ArrayList;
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

        public Place getPlace() {
            return place;
        }

        public String getStartTime() {
            return startTime;
        }

        public String getEndTime() {
            return endTime;
        }

        public int getTravelBufferMinutes() {
            return travelBufferMinutes;
        }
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
                String city,
                double totalBudget,
                double totalCost,
                double remainingBudget,
                double availableHours,
                double utilizedHours,
                String interest,
                List<ScheduledItem> schedule) {
            this.city = city;
            this.totalBudget = totalBudget;
            this.totalCost = totalCost;
            this.remainingBudget = remainingBudget;
            this.availableHours = availableHours;
            this.utilizedHours = utilizedHours;
            this.interest = interest;
            this.schedule = schedule;
        }

        public String getCity() {
            return city;
        }

        public double getTotalBudget() {
            return totalBudget;
        }

        public double getTotalCost() {
            return totalCost;
        }

        public double getRemainingBudget() {
            return remainingBudget;
        }

        public double getAvailableHours() {
            return availableHours;
        }

        public double getUtilizedHours() {
            return utilizedHours;
        }

        public String getInterest() {
            return interest;
        }

        public List<ScheduledItem> getSchedule() {
            return schedule;
        }
    }

    private static final int START_OF_DAY_MINUTES = 9 * 60; // 09:00 AM
    private static final int TRAVEL_BUFFER_MINUTES = 15;

    public ItineraryResult generateItinerary(
            String city,
            double budget,
            double availableHours,
            String interest,
            List<Place> sortedPlaces) {

        int maxMinutes = (int) Math.round(availableHours * 60.0);
        double remainingBudget = budget;
        int usedMinutes = 0;

        // Group sorted places by geographical zone (preserving descending valueScore within each zone)
        Map<String, List<Place>> zoneMap = new LinkedHashMap<>();
        for (Place place : sortedPlaces) {
            zoneMap.computeIfAbsent(place.getZone(), k -> new ArrayList<>()).add(place);
        }

        // Order zones by the highest valueScore of an initially feasible place (or top score in zone)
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
                        place,
                        formatTime(startMinute),
                        formatTime(endMinute),
                        buffer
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
            city,
            budget,
            totalCost,
            safeRemaining,
            availableHours,
            utilizedHours,
            normalizedInterest,
            schedule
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
        if (hours12 == 0) {
            hours12 = 12;
        }
        return String.format("%02d:%02d %s", hours12, minutes, period);
    }
}
