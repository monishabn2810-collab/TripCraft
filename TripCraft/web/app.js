// Change this URL if you deploy the Java backend to a public server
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
  metricHours.textContent = `${data.utilizedHours}h / ${data.availableHours}h`;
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
      bufferNote.textContent = `15-minute travel buffer before next stop`;
      scheduleList.appendChild(bufferNote);
    }

    const card = document.createElement("article");
    card.className = "stop-card";

    const costLabel = item.cost === 0 ? "Free Entry" : formatCurrency(item.cost);

    card.innerHTML = `
      <div>
        <div class="stop-time">${item.startTime} – ${item.endTime}</div>
        <h3 class="stop-name">${item.name}</h3>
        <div class="stop-meta">
          ${item.category} · ${item.zone} · Rating ${item.rating}/5 · ${item.hours}h visit
        </div>
      </div>
      <div class="stop-cost">
        <strong>${costLabel}</strong>
        <span>Score ${item.valueScore}</span>
      </div>
    `;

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

    const response = await fetch(`${API_BASE_URL}/api/plan?${query.toString()}`);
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
  const city = cityInput.value.trim();
  const budget = parseFloat(budgetInput.value);
  const hours = parseFloat(hoursInput.value);
  const interest = interestInput.value;
  fetchItinerary(city, budget, hours, interest);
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
});
