from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
import json

from .services.hotels import get_hotels
from .services.flights import get_flights


def home(request):
    return render(request, "index.html")

def hotel_api(request):
    city = request.GET.get("city")
    return JsonResponse(get_hotels(city), safe=False)

def flight_api(request):
    origin = request.GET.get("from")
    destination = request.GET.get("to")
    date = request.GET.get("date")
    return JsonResponse(get_flights(origin, destination, date), safe=False)
