public class Place {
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

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public double getCost() {
        return cost;
    }

    public void setCost(double cost) {
        this.cost = cost;
    }

    public double getRating() {
        return rating;
    }

    public void setRating(double rating) {
        this.rating = rating;
    }

    public double getHours() {
        return hours;
    }

    public void setHours(double hours) {
        this.hours = hours;
    }

    public String getZone() {
        return zone;
    }

    public void setZone(String zone) {
        this.zone = zone;
    }

    public double getValueScore() {
        return valueScore;
    }

    public void setValueScore(double valueScore) {
        this.valueScore = valueScore;
    }
}
