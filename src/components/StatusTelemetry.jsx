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
    <div className="bg-slate-100 border-5 border-teal-700 rounded-2xl p-6 shadow-lg shadow-black/27">
      <DateTimeLine tsMs={telemetry?.ts_ms} />
      <div className="flex justify-between items-center border-t-2 border-slate-300 pt-6">
        <div>
          <h2 className="text-xl font-extrabold text-gray-800">
            Geo Tag Infos
          </h2>
        </div>
        <div
          className={`px-4 py-2 rounded-full text-sm font-bold ${
            connected
              ? "bg-teal-800 text-white"
              : "bg-yellow-300 text-teal-800"
          }`}
        >
          {connected ? "WS CONNECTED" : "WS DISCONNECTED"}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 my-4">
        {/* SOG */}
        <div className="rounded-xl border border-gray-200 bg-gray-100 shadow-md shadow-black/50 py-2 px-4 min-h-18">
          <p className="text-xl text-gray-500 font-semibold uppercase">SOG</p>

          <div className="mt-1 flex items-end gap-5">
            <div className="flex items-baseline gap-2 text-teal-800">
              <span className="text-3xl font-semibold">
                {formatValue(sogKnots)}
              </span>
              <span className="text-xl font-bold">kn</span>
            </div>

            <span className="text-xl font-bold text-teal-800">/</span>

            <div className="flex items-baseline gap-2 text-teal-800">
              <span className="text-3xl font-semibold">{formatValue(sogKmh)}</span>
              <span className="text-xl font-semibold">km/h</span>
            </div>
          </div>
        </div>

        {/* COG */}
        <div className="rounded-xl border border-gray-200 bg-gray-100 shadow-md shadow-black/50 py-2 px-4 min-h-18">
          <p className="text-xl text-gray-500 font-semibold uppercase">COG</p>

          <div className="flex items-baseline gap-2">
            <span className="text-[26px] font-semibold text-teal-800">
              {formatValue(cogDeg)}
            </span>
            <span className="text-xl font-semibold text-teal-800">deg</span>
          </div>
        </div>

        {/* BATTERY*/}
        <div className="row-span-2 rounded-xl border border-gray-200 bg-gray-100 shadow-md shadow-black/50 p-4 overflow-hidden flex flex-col justify-between">
          <div>
            <p className="text-xl text-gray-500 font-semibold uppercase">
              Battery
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="border-l-5 p-3 rounded-md border-teal-700 text-teal-800 shadow-md shadow-black/55">
                <p className="text-md font-bold uppercase">Percent</p>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-extrabold">
                    {formatValue(battery)}
                  </span>
                  <span className="text-lg font-bold">%</span>
                </div>
              </div>

              <div className="border-l-5 p-3 rounded-md border-teal-700 text-teal-800 shadow-md shadow-black/55">
                <p className="text-md font-bold uppercase">
                  Voltage
                </p>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-extrabold">
                    {formatValue(voltage)}
                  </span>
                  <span className="text-lg font-bold text-teal-800">V</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LATITUDE */}
        <div className="rounded-xl bg-gray-100 shadow shadow-black py-2 px-4 min-h-18">
          <p className="text-xl text-gray-500 font-semibold uppercase">
            Lat
          </p>

          <span className="text-[25px] font-semibold text-teal-800">
            {formatCoordinateMinuteOnly(telemetry?.lat, "lat")}
          </span>
        </div>

        {/* LONGITUDE */}
        <div className="rounded-xl bg-gray-100 shadow shadow-black py-2 px-4 min-h-18">
          <p className="text-xl text-gray-500 font-semibold uppercase">
            Lon
          </p>

          <span className="text-[25px] font-semibold text-teal-800">
            {formatCoordinateMinuteOnly(telemetry?.lon, "lon")}
          </span>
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
    <div className="flex items-center gap-4 text-2xl text-teal-800 py-3">
      <span>{day}</span>
      <span className="text-teal-800">-</span>
      <span>{fullDate}</span>
      <span className="text-teal-800">-</span>
      <span className="text-teal-800">{time}</span>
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
