export default function StatusTelemetry({ telemetry, connected }) {
  const battery = telemetry?.battery ?? null;
  const voltage = telemetry?.voltage ?? null;
  const armed = telemetry?.armed ?? false;
  const mode = telemetry?.mode ?? "-";

  const sogKnots = telemetry?.sog_knots ?? null;
  const sogKmh = telemetry?.sog_kmh ?? null;
  const cogDeg = telemetry?.cog_deg ?? null;

  const batteryStatus =
    battery === null
      ? "unknown"
      : battery < 20
        ? "critical"
        : battery < 40
          ? "warning"
          : "normal";

  return (
    <div className="bg-slate-100 border-4 border-teal-700 rounded-2xl p-4 sm:p-6 shadow-lg shadow-black/20">
      <DateTimeLine tsMs={telemetry?.ts_ms} />
      <div className="flex flex-wrap gap-3 justify-between items-center border-t-2 border-slate-300 pt-5 mt-2">
        <div>
          <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">
            Geo Tag Infos
          </h2>
        </div>
        <div
          className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm ${
            connected
              ? "bg-teal-700 text-white"
              : "bg-yellow-400 text-teal-900"
          }`}
        >
          {connected ? "WS CONNECTED" : "WS DISCONNECT"}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
        {/* SOG */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 py-3 px-5 flex flex-col justify-center">
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">SOG</p>

          <div className="mt-2 flex flex-wrap items-baseline gap-2 xl:gap-3">
            <div className="flex items-baseline gap-1 text-teal-800">
              <span className="text-2xl font-black">
                {formatValue(sogKnots)}
              </span>
              <span className="text-xs font-bold">kn</span>
            </div>

            <span className="text-sm font-bold text-gray-300 hidden xl:inline">/</span>

            <div className="flex items-baseline gap-1 text-teal-800">
              <span className="text-2xl font-black">{formatValue(sogKmh)}</span>
              <span className="text-xs font-bold">km/h</span>
            </div>
          </div>
        </div>

        {/* COG */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 py-3 px-5 flex flex-col justify-center">
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">COG</p>

          <div className="mt-2 flex flex-wrap items-baseline gap-1">
            <span className="text-2xl font-black text-teal-800">
              {formatValue(cogDeg)}
            </span>
            <span className="text-xs font-bold text-teal-800">deg</span>
          </div>
        </div>

        {/* BATTERY*/}
        <div className="sm:row-span-2 rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 p-5 overflow-hidden flex flex-col justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">
              Battery
            </p>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border-l-4 p-3 rounded-r-lg border-teal-600 bg-teal-50 text-teal-900 shadow-sm">
                <p className="text-[10px] font-bold tracking-widest uppercase opacity-70">Percent</p>

                <div className="flex flex-wrap items-baseline gap-1 mt-1">
                  <span className="text-xl font-black">
                    {formatValue(battery)}
                  </span>
                  <span className="text-sm font-bold">%</span>
                </div>
              </div>

              <div className="border-l-4 p-3 rounded-r-lg border-teal-600 bg-teal-50 text-teal-900 shadow-sm">
                <p className="text-[10px] font-bold tracking-widest uppercase opacity-70">
                  Voltage
                </p>

                <div className="flex flex-wrap items-baseline gap-1 mt-1">
                  <span className="text-xl font-black">
                    {formatValue(voltage)}
                  </span>
                  <span className="text-sm font-bold">V</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LATITUDE */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 py-3 px-5">
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">
            Lat
          </p>
          <div className="mt-1">
            <span className="text-xl font-black text-teal-800 break-words">
              {formatCoordinateMinuteOnly(telemetry?.lat, "lat")}
            </span>
          </div>
        </div>

        {/* LONGITUDE */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 py-3 px-5">
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">
            Lon
          </p>
          <div className="mt-1">
            <span className="text-xl font-black text-teal-800 break-words">
              {formatCoordinateMinuteOnly(telemetry?.lon, "lon")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DateTimeLine({ tsMs }) {
  const date = tsMs ? new Date(tsMs) : new Date();

  const day = date.toLocaleDateString("en-US", {
    weekday: "long",
  });

  const fullDate = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xl sm:text-2xl text-teal-800 py-3 text-center">
      <span>{day}</span>
      <span className="text-teal-800 hidden sm:inline">-</span>
      <span>{fullDate}</span>
      <span className="text-teal-800 hidden sm:inline">-</span>
      <span className="text-teal-800 font-bold">{time}</span>
    </div>
  );
}

function formatCoordinateMinuteOnly(value, type) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "-";
  }

  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const minutes = (absolute - degrees) * 60;

  let direction = "";

  if (type === "lat") {
    direction = value >= 0 ? "N" : "S";
  }

  if (type === "lon") {
    direction = value >= 0 ? "E" : "W";
  }

  return `${minutes.toFixed(4)}' ${direction}`;
}

function formatValue(value, precision) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "-";
  }

  if (typeof value === "number" && typeof precision === "number") {
    return value.toFixed(precision);
  }

  return value;
}
