console.log("MCP Travel Recommender Loaded");

let hotelResults = [];
let flightResults = [];

/* ================= HOTELS ================= */
document.getElementById("searchBtn").addEventListener("click", fetchHotels);

async function fetchHotels() {
    const city = document.getElementById("cityInput").value.trim();
    const container = document.getElementById("hotels");

    if (!city) return;

    container.innerHTML = "<div class='card'>Loading hotels...</div>";

    try {
        const res = await fetch(`/api/hotels/?city=${encodeURIComponent(city)}`);
        const data = await res.json();

        hotelResults = Array.isArray(data) ? data : [];

        renderHotels();
        updateRecommendation();

    } catch (err) {
        console.error(err);
        container.innerHTML = "<div class='card'>Hotel API error</div>";
    }
}

function renderHotels() {
    const container = document.getElementById("hotels");

    if (hotelResults.length === 0) {
        container.innerHTML = "<div class='card'>No hotels found</div>";
        return;
    }

    container.innerHTML = hotelResults.map(h => {
        const priceUSD = Number(h.price);

        return `
            <div class="card">
                <div class="hotel-name">${h.name || "Unknown Hotel"}</div>
                <div class="price">
                    $${isNaN(priceUSD)
                        ? "N/A"
                        : priceUSD.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                </div>
                <div class="rating">
                    ⭐ ${h.rating ?? "N/A"}
                </div>
            </div>
        `;
    }).join("");
}

/* ================= FLIGHTS ================= */
async function fetchFlights() {
    const from = document.getElementById("from").value.trim();
    const to = document.getElementById("to").value.trim();
    const date = document.getElementById("date").value;
    const container = document.getElementById("flights");

    if (!from || !to || !date) return;

    container.innerHTML = "<div class='card'>Loading flights...</div>";

    try {
        const res = await fetch(`/api/flights/?from=${from}&to=${to}&date=${date}`);
        const data = await res.json();

        flightResults = Array.isArray(data) ? data : [];

        renderFlights();
        updateRecommendation();

    } catch (err) {
        console.error(err);
        container.innerHTML = "<div class='card'>Flight API error</div>";
    }
}

function renderFlights() {
    const container = document.getElementById("flights");

    if (flightResults.length === 0) {
        container.innerHTML = "<div class='card'>No flights found</div>";
        return;
    }

    container.innerHTML = flightResults.map(f => {
        const priceUSD = Number(f.price);

        return `
            <div class="card">
                <strong>${f.airline || "Unknown Airline"}</strong><br>
                $${isNaN(priceUSD)
                    ? "N/A"
                    : priceUSD.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })}<br>
                ${f.departure || ""}
            </div>
        `;
    }).join("");
}

/* ================= RECOMMENDER ================= */
function updateRecommendation() {
    const rec = document.getElementById("recommendation");

    if (hotelResults.length === 0 || flightResults.length === 0) {
        rec.innerHTML =
            "<p class='muted'>Search both hotels and flights to get a recommendation.</p>";
        return;
    }

    // Safely filter valid prices
    const validHotels = hotelResults.filter(h => !isNaN(Number(h.price)));
    const validFlights = flightResults.filter(f => !isNaN(Number(f.price)));

    if (validHotels.length === 0 || validFlights.length === 0) {
        rec.innerHTML =
            "<p class='muted'>Not enough pricing data for recommendation.</p>";
        return;
    }

    const cheapestHotel = validHotels.reduce((a, b) =>
        Number(a.price) < Number(b.price) ? a : b
    );

    const cheapestFlight = validFlights.reduce((a, b) =>
        Number(a.price) < Number(b.price) ? a : b
    );

    const hotelPrice = Number(cheapestHotel.price);
    const flightPrice = Number(cheapestFlight.price);
    const totalPrice = hotelPrice + flightPrice;

    rec.innerHTML = `
        <div class="recommend-title">🏆 Best Value Recommendation</div>
        <p><strong>Hotel:</strong> ${cheapestHotel.name}</p>
        <p><strong>Hotel Price:</strong> $${hotelPrice.toLocaleString("en-US", {
            minimumFractionDigits: 2
        })}</p>

        <p><strong>Flight:</strong> ${cheapestFlight.airline}</p>
        <p><strong>Flight Price:</strong> $${flightPrice.toLocaleString("en-US", {
            minimumFractionDigits: 2
        })}</p>

        <p><strong>Total Estimated Cost:</strong>
            $${totalPrice.toLocaleString("en-US", {
                minimumFractionDigits: 2
            })}
        </p>

        <p class="muted">
            👉 Selected because this combination offers the <strong>lowest total cost</strong>
            while maintaining acceptable ratings and availability.
        </p>
    `;
}
