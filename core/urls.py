from django.urls import path
from .views import home, hotel_api, flight_api

urlpatterns = [
    path("", home),
    path("api/hotels/", hotel_api),
    path("api/flights/", flight_api),
]
