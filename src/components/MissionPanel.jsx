export default function MissionPanel({ mission }) {
  const gateCurrent = mission?.gate_current ?? 0;
  const gateTotal = mission?.gate_total ?? 10;

  const surfaceCurrent = mission?.surface_img_current ?? 0;
  const surfaceTotal = mission?.surface_img_total ?? 10;

  const underwaterCurrent = mission?.underwater_img_current ?? 0;
  const underwaterTotal = mission?.underwater_img_total ?? 10;

  const dockingCurrent = mission?.docking_current ?? 0;
  const dockingTotal = mission?.docking_total ?? 3;

  const state = mission?.state ?? "IDLE";

  return (
    <div className="bg-slate-100 rounded-2xl shadow-md shadow-teal-800 p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-extrabold text-gray-800">
            Mission Counter
          </h2>
        </div>

        <div
          className={`px-4 py-2 rounded-full text-sm font-bold ${
            state === "RUNNING"
              ? "bg-yellow-400 text-teal-800"
              : state === "COMPLETED"
                ? "bg-teal-800 text-white"
                : "bg-slate-300 text-teal-800"
          }`}
        >
          {state}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <BoxProgressCard
          title="Navigation Progress"
          value={gateCurrent}
          total={gateTotal}
          columns={5}
        />

        <BoxProgressCard
          title="Docking Progress"
          value={dockingCurrent}
          total={dockingTotal}
          columns={3}
        />

        <ImageProgressCard
          surfaceDone={surfaceCurrent > 0}
          underwaterDone={underwaterCurrent > 0}
          surfaceValue={surfaceCurrent}
          underwaterValue={underwaterCurrent}
        />
      </div>
    </div>
  );
}

function ImageProgressCard({
  surfaceDone,
  underwaterDone,
  surfaceValue,
  underwaterValue,
}) {
  return (
    <div className="col-span-2 rounded-xl border border-gray-200 bg-gray-50 shadow-md shadow-black/57 p-4">
      <p className="text-lg text-gray-500 font-semibold uppercase mb-4">
        Image Progress
      </p>

      <div className="grid grid-cols-2 gap-5">
        <ImageBox
          title="Surface"
          value={surfaceValue}
          active={surfaceDone}
          activeClass="bg-green-500 border-green-600 text-white"
        />

        <ImageBox
          title="Underwater"
          value={underwaterValue}
          active={underwaterDone}
          activeClass="bg-blue-500 border-blue-600 text-white"
        />
      </div>
    </div>
  );
}

function ImageBox({ title, value, active, activeClass }) {
  return (
    <div
      className={`h-24 rounded-xl py-24 border flex flex-col items-center justify-center transition-all duration-300 ${
        active ? activeClass : "bg-white border-gray-300 text-gray-400"
      }`}
    >
      <p className="text-lg font-extrabold uppercase">{title}</p>

      <p className="text-sm font-bold mt-1">
        {active ? "CAPTURED" : "WAITING"}
      </p>

      <p className="text-xs font-semibold mt-1 opacity-80">
        Count: {value ?? 0}
      </p>
    </div>
  );
}

function BoxProgressCard({ title, value, total, unit, columns = 5 }) {
  const safeValue = Math.min(value, total);

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 shadow-md shadow-black/57 p-4">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-lg text-gray-500 font-semibold uppercase">
            {title}
          </p>
        </div>

        <div className="text-xl font-extrabold text-teal-800">
          {safeValue}/{total}
        </div>
      </div>

      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: total }).map((_, index) => {
          const active = index < safeValue;

          return (
            <div
              key={index}
              className={`h-9 rounded-lg border flex items-center justify-center text-xs font-extrabold transition-all duration-300 ${
                active
                  ? "bg-teal-800 text-white shadow-sm"
                  : "bg-white border-2 border-teal-800 text-teal-800"
              }`}
            >
              {index + 1}
            </div>
          );
        })}
      </div>
    </div>
  );
}
