"""Create a compact display copy; retain the original public spaces GeoJSON."""
import json
from pathlib import Path
from shapely.geometry import shape, mapping

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'data/nyc_public_spaces.geojson'
target = ROOT / 'data/nyc_public_spaces_display.geojson'

def rounded(value):
    if isinstance(value, (list, tuple)):
        return [rounded(v) for v in value]
    return round(value, 6)

with source.open() as stream:
    geo = json.load(stream)
features = []
for feature in geo['features']:
    if not feature.get('geometry'):
        continue
    geometry = mapping(shape(feature['geometry']).simplify(0.00001, preserve_topology=True))
    geometry['coordinates'] = rounded(geometry['coordinates'])
    features.append({'type': 'Feature', 'properties': {'type': feature['properties']['type']}, 'geometry': geometry})
with target.open('w') as stream:
    json.dump({'type': 'FeatureCollection', 'features': features}, stream, separators=(',', ':'))
print(f'{len(features):,} features; {source.stat().st_size:,} → {target.stat().st_size:,} bytes')
