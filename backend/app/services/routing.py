
import asyncio
import os
import time
import json

import httpx

from fastapi import HTTPException


VALHALLA_URL = os.getenv(
    "VALHALLA_URL",
    "https://valhalla1.openstreetmap.de"
).rstrip("/")

USER_AGENT = (
    "TripRouteAI/1.0 "
    "(https://github.com/yejiyoon333/triproute-ai)"
)

CACHE_DURATION = 86400
MAX_CACHE_SIZE = 500
MIN_REQUEST_INTERVAL = 1.1

route_cache = {}
request_lock = asyncio.Lock()
last_request_time = 0.0


def decode_polyline(encoded: str) -> list:
    coordinates = []

    index = 0
    latitude = 0
    longitude = 0

    def decode_value():
        nonlocal index

        result = 0
        shift = 0

        while True:
            value = ord(encoded[index]) - 63
            index += 1

            result |= (value & 0x1F) << shift
            shift += 5

            if value < 0x20:
                break

        return (
            ~(result >> 1)
            if result & 1
            else result >> 1
        )

    while index < len(encoded):
        latitude += decode_value()
        longitude += decode_value()

        coordinates.append([
            latitude / 1_000_000,
            longitude / 1_000_000,
        ])

    return coordinates


async def calculate_walking_route(
    locations: list[dict]
) -> dict:
    global last_request_time

    payload = {
        "locations": [
            {
                "lat": location["latitude"],
                "lon": location["longitude"],
                "type": "break",
            }
            for location in locations
        ],
        "costing": "pedestrian",
        "units": "kilometers",
        "shape_format": "polyline6",
    }

    cache_key = json.dumps(
        payload,
        sort_keys=True
    )

    async with request_lock:

        cached = route_cache.get(cache_key)

        if cached:
            cached_time, cached_data = cached

            if (
                time.monotonic() - cached_time
                < CACHE_DURATION
            ):
                data = cached_data
            else:
                route_cache.pop(cache_key, None)
                data = None
        else:
            data = None

        if data is None:
            elapsed = (
                time.monotonic()
                - last_request_time
            )

            wait_time = (
                MIN_REQUEST_INTERVAL - elapsed
            )

            if wait_time > 0:
                await asyncio.sleep(wait_time)

            try:
                last_request_time = time.monotonic()

                async with httpx.AsyncClient(
                    timeout=30.0
                ) as client:
                    response = await client.post(
                        f"{VALHALLA_URL}/route",
                        json=payload,
                        headers={
                            "User-Agent": USER_AGENT,
                            "X-Client-Id": "TripRouteAI",
                            "Accept": "application/json",
                        },
                    )

                if response.status_code == 429:
                    raise HTTPException(
                        status_code=429,
                        detail="Routing rate limit reached."
                    )

                if response.status_code == 400:
                    raise HTTPException(
                        status_code=422,
                        detail="Unable to find a walking route."
                    )

                response.raise_for_status()
                data = response.json()

                if len(route_cache) >= MAX_CACHE_SIZE:
                    oldest_key = min(
                        route_cache,
                        key=lambda key: route_cache[key][0]
                    )

                    route_cache.pop(oldest_key, None)

                route_cache[cache_key] = (
                    time.monotonic(),
                    data,
                )

            except httpx.TimeoutException:
                raise HTTPException(
                    status_code=504,
                    detail="Routing service timed out."
                )

            except httpx.HTTPError:
                raise HTTPException(
                    status_code=502,
                    detail="Routing service unavailable."
                )

            except ValueError:
                raise HTTPException(
                    status_code=502,
                    detail="Invalid routing response."
                )

    try:
        trip = data["trip"]
        legs = trip["legs"]

        if len(legs) != len(locations) - 1:
            raise ValueError("Unexpected number of legs")

        segments = []

        for index, leg in enumerate(legs):
            summary = leg["summary"]

            distance_meters = round(
                summary["length"] * 1000
            )

            duration_seconds = round(
                summary["time"]
            )

            segments.append({
                "fromPlaceId": locations[index]["id"],
                "toPlaceId": locations[index + 1]["id"],
                "mode": "walking",
                "distanceMeters": distance_meters,
                "durationSeconds": duration_seconds,
                "cost": 0,
                "geometry": decode_polyline(
                    leg["shape"]
                ),
            })

        return {
            "mode": "walking",

            "totalDistanceMeters": sum(
                segment["distanceMeters"]
                for segment in segments
            ),

            "totalDurationSeconds": sum(
                segment["durationSeconds"]
                for segment in segments
            ),

            "totalCost": 0,

            "segments": segments,
        }

    except (
        KeyError,
        IndexError,
        TypeError,
        ValueError,
    ):
        raise HTTPException(
            status_code=502,
            detail="Unable to process routing response."
        )
