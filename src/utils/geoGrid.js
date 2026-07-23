const EARTH_RADIUS_M = 6378137;

export function localToLatLon(origin, xM, yM, headingDeg = 0) {
  const heading = (headingDeg * Math.PI) / 180;

  const east = xM * Math.cos(heading) + yM * Math.sin(heading);
  const north = -xM * Math.sin(heading) + yM * Math.cos(heading);

  const dLat = north / EARTH_RADIUS_M;
  const dLon = east / (EARTH_RADIUS_M * Math.cos((origin.lat * Math.PI) / 180));

  return {
    lat: origin.lat + (dLat * 180) / Math.PI,
    lon: origin.lon + (dLon * 180) / Math.PI,
  };
}

export function latLonToLocal(origin, lat, lon, headingDeg = 0) {
  const dLat = ((lat - origin.lat) * Math.PI) / 180;
  const dLon = ((lon - origin.lon) * Math.PI) / 180;

  const north = dLat * EARTH_RADIUS_M;
  const east = dLon * EARTH_RADIUS_M * Math.cos((origin.lat * Math.PI) / 180);

  const heading = (headingDeg * Math.PI) / 180;

  return {
    x: east * Math.cos(heading) - north * Math.sin(heading),
    y: east * Math.sin(heading) + north * Math.cos(heading),
  };
}

export function getGridCell(local, config) {
  const cellW = config.widthM / config.cols;
  const cellH = config.heightM / config.rows;

  const out =
    local.x < 0 ||
    local.y < 0 ||
    local.x > config.widthM ||
    local.y > config.heightM;

  if (out) {
    return {
      out: true,
      label: "OUT",
      row: null,
      col: null,
    };
  }

  const col = Math.min(config.cols - 1, Math.floor(local.x / cellW));
  const row = Math.min(config.rows - 1, Math.floor(local.y / cellH));

  return {
    out: false,
    row,
    col,
    label: `${String.fromCharCode(65 + row)}${col + 1}`,
  };
}