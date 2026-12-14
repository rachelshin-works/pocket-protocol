"""Build a 10 m display grid from the source GeoJSON (numpy, rasterio required)."""
import json
import math
import struct
from pathlib import Path

import numpy as np
from rasterio.features import bounds, rasterize
from rasterio.transform import from_origin

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/nyc_canopy_coverage.geojson'
OUTPUT = ROOT / 'data/nyc_canopy_coverage.bin'


def build():
    geo = json.loads(SOURCE.read_text())
    boxes = [bounds(f['geometry']) for f in geo['features']]
    west, south = min(b[0] for b in boxes), min(b[1] for b in boxes)
    east, north = max(b[2] for b in boxes), max(b[3] for b in boxes)
    dy = 10 / 111320
    dx = dy / math.cos(math.radians((south + north) / 2))
    cols, rows = math.ceil((east - west) / dx), math.ceil((north - south) / dy)
    grid = rasterize(
        [(f['geometry'], int(f['properties']['band'])) for f in geo['features']],
        out_shape=(rows, cols), transform=from_origin(west, north, dx, dy),
        fill=255, dtype='uint8',
    )
    flat = grid.ravel()
    breaks = np.r_[0, np.flatnonzero(flat[1:] != flat[:-1]) + 1, flat.size]
    encoded = bytearray(struct.pack('<4sII4xdddd', b'CNP1', cols, rows, west, north, dx, dy))
    for start, end in zip(breaks[:-1], breaks[1:]):
        count = int(end - start)
        while count:
            run = min(count, 65535)
            encoded.extend(struct.pack('<HB', run, int(flat[start])))
            count -= run
    OUTPUT.write_bytes(encoded)
    print(f'{cols} × {rows}, 10 m grid; {SOURCE.stat().st_size:,} → {len(encoded):,} bytes')


if __name__ == '__main__':
    build()
