
from fastapi import APIRouter, Query

from app.services.geocoding import search_places


router = APIRouter(
    prefix="/api/places",
    tags=["Places"],
)


@router.get("/search")
async def get_places(
    q: str = Query(
        ...,
        min_length=2,
        max_length=200,
    ),

    destination: str = Query(
        default="",
        max_length=200,
    ),
):
    results = await search_places(
        query=q,
        destination=destination,
    )

    return {
        "query": q,
        "destination": destination,
        "count": len(results),
        "results": results,
    }
