from amadeus import Client, ResponseError
import os

amadeus = Client(
    client_id=os.getenv("AMADEUS_API_KEY"),
    client_secret=os.getenv("AMADEUS_API_SECRET")
)

def get_flights(origin, destination, date):
    try:
        response = amadeus.shopping.flight_offers_search.get(
            originLocationCode=origin,
            destinationLocationCode=destination,
            departureDate=date,
            adults=1,
            max=5
        )

        flights = []

        for offer in response.data:
            segment = offer["itineraries"][0]["segments"][0]

            flights.append({
                "airline": offer["validatingAirlineCodes"][0],
                "price": float(offer["price"]["total"]),
                "from": origin,
                "to": destination,
                "departure": segment["departure"]["at"]
            })

        flights.sort(key=lambda x: x["price"])
        return flights

    except ResponseError as error:
        return [{"error": str(error)}]
