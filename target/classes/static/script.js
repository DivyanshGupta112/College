const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const showAllButton = document.getElementById("showAllButton");
const locationList = document.getElementById("locationList");
const statusMessage = document.getElementById("statusMessage");
const resultCount = document.getElementById("resultCount");

async function loadLocations(searchText = "") {
    statusMessage.textContent = "Loading locations...";
    locationList.innerHTML = "";
    resultCount.textContent = "";

    try {
        const response = await fetch(`/api/locations?q=${encodeURIComponent(searchText)}`);

        if (!response.ok) {
            throw new Error("The server could not retrieve the locations.");
        }

        const locations = await response.json();
        displayLocations(locations);
    } catch (error) {
        statusMessage.textContent =
            "Could not load locations. Make sure the Java server and MySQL database are running.";
        resultCount.textContent = "";
        console.error(error);
    }
}

function displayLocations(locations) {
    statusMessage.textContent = "";
    resultCount.textContent = `${locations.length} result${locations.length === 1 ? "" : "s"}`;

    if (locations.length === 0) {
        locationList.innerHTML =
            '<div class="empty-state">No matching locations found. Try another search.</div>';
        return;
    }

    locations.forEach((location) => {
        const card = document.createElement("article");
        card.className = "location-card";

        const top = document.createElement("div");
        top.className = "card-top";

        const icon = document.createElement("span");
        icon.className = "location-icon";
        icon.textContent = "⌖";

        const id = document.createElement("span");
        id.className = "location-id";
        id.textContent = `LOCATION #${location.id}`;

        top.append(icon, id);

        const heading = document.createElement("h3");
        heading.textContent = location.name;

        const meta = document.createElement("div");
        meta.className = "location-meta";

        const building = document.createElement("span");
        building.textContent = location.building;

        const floor = document.createElement("span");
        floor.textContent = location.floor;

        meta.append(building, floor);

        const description = document.createElement("p");
        description.textContent = location.description;

        card.append(top, heading, meta, description);
        locationList.appendChild(card);
    });
}

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loadLocations(searchInput.value.trim());
});

showAllButton.addEventListener("click", () => {
    searchInput.value = "";
    loadLocations();
});

// Load all database records when the page first opens.
loadLocations();
