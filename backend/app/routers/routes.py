
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.routing import (
    calculate_walking_route
)


router = APIRouter(
    prefix="/api/routes",
    tags=["Routes"],
)


class RouteLocation(BaseModel):
    id: str = Field(min_length=1)

    latitude: float = Field(
        ge=-90,
        le=90,
    )

    longitude: float = Field(
        ge=-180,
        le=180,
    )


class WalkingRouteRequest(BaseModel):
    locations: list[RouteLocation] = Field(
        min_length=2,
        max_length=8,
    )


@router.post("/walking")
async def get_walking_route(
    request: WalkingRouteRequest
):
    ids = [
        location.id
        for location in request.locations
    ]

    if len(ids) != len(set(ids)):
        raise HTTPException(
            status_code=422,
            detail="Duplicate place IDs are not allowed."
        )

    locations = [
        location.model_dump()
        for location in request.locations
    ]

    return await calculate_walking_route(
        locations
    )
