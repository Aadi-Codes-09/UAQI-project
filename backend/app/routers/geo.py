"""Geo router: GeoJSON layers for the map."""

from __future__ import annotations

import json
import math
import random

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.city import City
from app.models.construction_site import ConstructionSite
from app.models.industrial_site import IndustrialSite
from app.models.institutions import Institution
from app.models.thermal_anomaly import ThermalAnomaly
from app.models.ward import Ward
from app.models.aqi import AQISation
from app.models.weather import WeatherForecast
from app.utils.envelope import ok
from app.utils.geo import haversine_km

router = APIRouter()


@router.get("/cities/{code}/geo/wards")
def ward_polygons(code: str, db: Session = Depends(get_db)):
    """Ward polygons as GeoJSON FeatureCollection."""
    city = db.query(City).filter(City.code == code.upper()).first()
    if not city:
        raise HTTPException(status_code=404, detail=f"City {code} not found")
    wards = db.query(Ward).filter(Ward.city_id == city.id).all()
    features = []
    for w in wards:
        try:
            geom = json.loads(w.geometry_geojson)
        except Exception:
            continue
        features.append({
            "type": "Feature",
            "properties": {
                "id": w.id,
                "ward_code": w.ward_code,
                "name": w.name,
                "current_aqi": round(w.current_aqi, 1),
                "aqi_category": w.aqi_category,
                "vulnerability_index": round(w.vulnerability_index, 1),
                "population": w.population,
            },
            "geometry": geom,
        })
    return ok({"type": "FeatureCollection", "features": features}, city=city.code, count=len(features))


@router.get("/cities/{code}/geo/layers/{layer}")
def layer_geojson(code: str, layer: str, db: Session = Depends(get_db)):
    """Layer-based GeoJSON for toggleable overlays.

    layer: institutions | industry | construction | thermal | traffic | weather
    """
    city = db.query(City).filter(City.code == code.upper()).first()
    if not city:
        raise HTTPException(status_code=404, detail=f"City {code} not found")

    features = []
    if layer == "institutions":
        items = db.query(Institution).filter(Institution.city_id == city.id).all()
        for i in items:
            features.append({
                "type": "Feature",
                "properties": {
                    "id": i.id,
                    "name": i.name,
                    "type": i.institution_type,
                    "capacity": i.capacity,
                    "vulnerability_weight": i.vulnerability_weight,
                },
                "geometry": {"type": "Point", "coordinates": [i.lon, i.lat]},
            })
    elif layer == "industry":
        items = db.query(IndustrialSite).filter(IndustrialSite.city_id == city.id).all()
        for i in items:
            features.append({
                "type": "Feature",
                "properties": {
                    "id": i.id,
                    "name": i.name,
                    "emission_type": i.emission_type,
                    "intensity": i.intensity,
                    "compliance_score": i.compliance_score,
                    "has_stack_monitor": i.has_stack_monitor,
                },
                "geometry": {"type": "Point", "coordinates": [i.lon, i.lat]},
            })
    elif layer == "construction":
        items = db.query(ConstructionSite).filter(ConstructionSite.city_id == city.id).all()
        for i in items:
            features.append({
                "type": "Feature",
                "properties": {
                    "id": i.id,
                    "name": i.name,
                    "intensity": i.intensity,
                    "is_compliant": i.is_compliant,
                    "area_sqm": i.area_sqm,
                },
                "geometry": {"type": "Point", "coordinates": [i.lon, i.lat]},
            })
    elif layer == "thermal":
        items = db.query(ThermalAnomaly).filter(ThermalAnomaly.city_id == city.id).limit(500).all()
        for i in items:
            features.append({
                "type": "Feature",
                "properties": {
                    "id": i.id,
                    "intensity_kelvin": i.intensity_kelvin,
                    "confidence": i.confidence,
                    "source_type": i.source_type,
                    "timestamp": i.timestamp.isoformat(),
                },
                "geometry": {"type": "Point", "coordinates": [i.lon, i.lat]},
            })
    elif layer == "traffic":
        wards = db.query(Ward).filter(Ward.city_id == city.id).all()
        for w in wards:
            # Deterministic simulation per ward for consistent UI display
            rng = random.Random(w.id)
            d_center = haversine_km(w.centroid_lat, w.centroid_lon, city.center_lat, city.center_lon)
            proximity = math.exp(-d_center / 12.0)
            
            traffic_index = round(proximity * 65.0 + rng.uniform(10.0, 30.0), 1)
            traffic_index = max(10.0, min(100.0, traffic_index))
            
            avg_speed = round(60.0 - proximity * 35.0 + rng.uniform(-5.0, 5.0), 1)
            avg_speed = max(10.0, avg_speed)
            
            heavy_pct = round(5.0 + proximity * 12.0 + rng.uniform(-2.0, 4.0), 1)
            heavy_pct = max(1.0, heavy_pct)
            
            features.append({
                "type": "Feature",
                "properties": {
                    "Ward": w.name,
                    "Traffic Index": traffic_index,
                    "Avg Speed (km/h)": avg_speed,
                    "Heavy Vehicles %": heavy_pct,
                },
                "geometry": {"type": "Point", "coordinates": [w.centroid_lon, w.centroid_lat]},
            })
    elif layer == "weather":
        stations = db.query(AQISation).filter(AQISation.city_id == city.id).all()
        latest_w = db.query(WeatherForecast).filter(WeatherForecast.city_id == city.id).order_by(WeatherForecast.timestamp.desc()).first()
        
        base_temp = latest_w.temperature_c if latest_w else 30.0
        base_hum = latest_w.humidity_pct if latest_w else 65.0
        base_wind = latest_w.wind_speed_kmh if latest_w else 12.0
        
        for s in stations:
            # Deterministic variation per station
            rng = random.Random(s.id)
            temp = round(base_temp + rng.uniform(-1.5, 1.5), 1)
            humidity = round(base_hum + rng.uniform(-5.0, 5.0), 1)
            humidity = max(0.0, min(100.0, humidity))
            wind = round(base_wind + rng.uniform(-3.0, 3.0), 1)
            wind = max(0.0, wind)
            
            features.append({
                "type": "Feature",
                "properties": {
                    "Station": f"{s.name} Weather",
                    "Temperature": f"{temp} °C",
                    "Humidity": f"{humidity} %",
                    "Wind Speed": f"{wind} km/h",
                },
                "geometry": {"type": "Point", "coordinates": [s.lon, s.lat]},
            })
    else:
        raise HTTPException(status_code=400, detail=f"Unknown layer: {layer}")

    return ok({"type": "FeatureCollection", "features": features}, city=city.code, layer=layer, count=len(features))