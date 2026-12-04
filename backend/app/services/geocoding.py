
import asyncio
import os
import time

import httpx

from fastapi import HTTPException


NOMINATIM_URL = os.getenv(
    "NOMINATIM_URL",
    "http://localhost:8080"
).rstrip("/") + "/search"

USER_AGENT = os.getenv(
    "GEOCODING_USER_AGENT",
    "TripRouteAI/1.0"
)

CACHE_DURATION = 86400
MAX_CACHE_SIZE = 1000
MIN_REQUEST_INTERVAL = 1.1

search_cache = {}
request_lock = asyncio.Lock()
last_request_time = 0.0


def get_category(item: dict) -> str:
    category = item.get("category", "")
    place_type = item.get("type", "")

    if place_type == "restaurant":
        return "restaurant"

    if place_type == "cafe":
        return "cafe"

    if place_type in [
        "hotel",
        "hostel",
        "guest_house",
        "motel",
    ]:
        return "hotel"

    if category == "shop":
        return "shopping"

    if (
        category in ["railway", "public_transport"]
        or place_type == "bus_station"
    ):
        return "transportation"

    if category in ["tourism", "historic"]:
        return "attraction"

    return "other"


def format_result(item: dict) -> dict:
    display_name = item.get("display_name", "")

    name = (
        item.get("name")
        or display_name.split(",")[0].strip()
    )

    latitude = float(item["lat"])
    longitude = float(item["lon"])

    osm_type = item.get("osm_type")
    osm_id = item.get("osm_id")

    osm_url = None

    if (
        osm_type in ["node", "way", "relation"]
        and osm_id
    ):
        osm_url = (
            "https://www.openstreetmap.org/"
            f"{osm_type}/{osm_id}"
        )

    return {
        "id": f"{osm_type}-{osm_id}",
        "name": name,
        "address": display_name,
        "latitude": latitude,
        "longitude": longitude,
        "category": get_category(item),
        "osmType": osm_type,
        "osmId": osm_id,
        "osmUrl": osm_url,
    }


async def search_places(
    query: str,
    destination: str = "",
) -> list[dict]:
    global last_request_time

    query = " ".join(query.split())
    destination = " ".join(destination.split())

    if len(query) < 2:
        return []

    full_query = (
        f"{query}, {destination}"
        if destination
        else query
    )

    cache_key = full_query.casefold()

    async with request_lock:

        now = time.monotonic()

        cached = search_cache.get(cache_key)

        if cached:
            cached_time, cached_results = cached

            if now - cached_time < CACHE_DURATION:
                return cached_results

            search_cache.pop(cache_key, None)

        elapsed = now - last_request_time

        wait_time = (
            MIN_REQUEST_INTERVAL - elapsed
        )

        if wait_time > 0:
            await asyncio.sleep(wait_time)

        params = {
            "q": full_query,
            "format": "jsonv2",
            "addressdetails": 1,
            "limit": 5,
            "accept-language": "en",
        }

        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        }

        try:
            last_request_time = time.monotonic()

            async with httpx.AsyncClient(
                timeout=15.0
            ) as client:

                response = await client.get(
                    NOMINATIM_URL,
                    params=params,
                    headers=headers,
                )

            if response.status_code == 429:
                raise HTTPException(
                    status_code=429,
                    detail="Search rate limit reached."
                )

            response.raise_for_status()

            data = response.json()

            results = [
                format_result(item)
                for item in data
            ]

            if len(search_cache) >= MAX_CACHE_SIZE:
                oldest_key = min(
                    search_cache,
                    key=lambda key: search_cache[key][0]
                )

                search_cache.pop(
                    oldest_key,
                    None
                )

            search_cache[cache_key] = (
                time.monotonic(),
                results,
            )

            return results

        except httpx.TimeoutException:
            raise HTTPException(
                status_code=504,
                detail="Place search timed out."
            )

        except httpx.HTTPError:
            raise HTTPException(
                status_code=502,
                detail="Place search service unavailable."
            )
