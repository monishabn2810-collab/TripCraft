# TripCraft – Smart Budget & Route Itinerary Planner

TripCraft is a Java full-stack travel itinerary planner that builds hour-by-hour day-trip schedules across **Bengaluru**, **Mysuru**, **Mangaluru**, and **Coorg** while strictly respecting your budget and available travel hours.

## Project Structure

```
TripCraft/
├── data/
│   └── places.csv
├── src/
│   ├── Place.java
│   ├── PlaceRepository.java
│   ├── ItineraryEngine.java
│   └── TripCraftServer.java
├── web/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
└── README.md
```

## Quick Start

1. Compile the Java source files from inside the `TripCraft` directory:
   ```bash
   mkdir -p out
   javac -d out src/*.java
   ```
2. Run the HTTP server on port `8080`:
   ```bash
   java -cp out TripCraftServer
   ```
3. Open `web/index.html` using VS Code Live Server (or `npx serve web`) and click **Generate Schedule**.
