"""Export the notebook's filtered points and Lower Manhattan distance fields for D3.
Run with the project's cdp Python environment. No notebook outputs are modified.
"""
import json
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from shapely import contains_xy
from shapely.geometry import box
import geopandas as gpd

ROOT = Path(__file__).resolve().parents[1]

def build():
    import os
    os.chdir(ROOT)
    notebook = json.loads(Path('mapping.ipynb').read_text())
    ns = {}
    for i in [0, 1, 2, *range(10, 18), 19, 20, 24, 25, 26, 28]:
        exec(''.join(notebook['cells'][i]['source']), ns)
    points, nyc = ns['points'], ns['nyc']
    points_b = ns['points_b']
    wgs = points.to_crs(4326)
    records = []
    for i, row in wgs.iterrows():
        boro = points_b.loc[i, 'boroname']
        records.append(dict(source=row.source, type=row.stype, n=float(row.n),
                            x=round(points.loc[i].geometry.x,2), y=round(points.loc[i].geometry.y,2),
                            name=str(row['name']), borough=None if not isinstance(boro, str) else boro,
                            lon=round(row.geometry.x, 6), lat=round(row.geometry.y, 6)))
    area = gpd.GeoSeries([box(-74.02, 40.70, -73.97, 40.73)], crs=4326).to_crs(32618)
    x0,y0,x1,y1 = area.total_bounds
    size = 300
    xs,ys = np.linspace(x0,x1,size), np.linspace(y1,y0,size)
    X,Y = np.meshgrid(xs,ys)
    P = np.column_stack([X.ravel(),Y.ravel()])
    coords = np.column_stack([points.geometry.x, points.geometry.y])
    D = cKDTree(coords).query(P)[0].reshape(size,size)
    land = nyc.union_all()
    inside = contains_xy(land,X,Y)
    canopy = (D >= 200) & inside
    F = distance_transform_edt(~canopy, sampling=(ys[0]-ys[1],xs[1]-xs[0]))
    from pyproj import Transformer
    lon,lat = Transformer.from_crs(32618,4326,always_xy=True).transform(X,Y)
    # Each cell retains geographic position; SVG image uses the same projected rectangle.
    corners = [list(Transformer.from_crs(32618,4326,always_xy=True).transform(x,y)) for x,y in [(x0,y1),(x1,y0)]]
    field = lambda a: np.where(inside,np.minimum(a,200).round(),-1).astype(int).ravel().tolist()
    out = dict(points=records, totals=ns['table'].reset_index().to_dict('records'),
               boroughs=ns['boro_table'].reset_index().to_dict('records'),
               raster=dict(size=size, bounds=[x0,y0,x1,y1], corners=corners,
                           nearest=field(D), canopy=field(F)),
               land=json.loads(gpd.GeoSeries([land.intersection(box(x0,y0,x1,y1)).simplify(2)],crs=32618).to_json())))
    Path('data/dataset.json').write_text(json.dumps(out,separators=(',',':'),allow_nan=False))
    print('Exported',len(records),'points')

if __name__ == '__main__':
    build()
