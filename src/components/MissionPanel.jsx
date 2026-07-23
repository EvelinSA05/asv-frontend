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
    <div className="bg-slate-100 border-4 border-teal-700 rounded-2xl p-6 shadow-lg shadow-black/20">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">
            Mission Counter
          </h2>
        </div>

        <div
          className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm ${
            state === "RUNNING"
              ? "bg-yellow-400 text-teal-900"
              : state === "COMPLETED"
                ? "bg-teal-700 text-white"
                : "bg-slate-300 text-teal-800"
          }`}
        >
          {state}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
    <div className="col-span-2 rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 p-5">
      <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-4">
        Image Progress
      </p>

      <div className="grid grid-cols-2 gap-4">
        <ImageBox
          title="Surface"
          value={surfaceValue}
          active={surfaceDone}
          activeClass="bg-green-500 border-green-600 text-white shadow-sm"
        />

        <ImageBox
          title="Underwater"
          value={underwaterValue}
          active={underwaterDone}
          activeClass="bg-blue-500 border-blue-600 text-white shadow-sm"
        />
      </div>
    </div>
  );
}

function ImageBox({ title, value, active, activeClass }) {
  return (
    <div
      className={`py-4 rounded-xl border flex flex-col items-center justify-center transition-all duration-300 ${
        active ? activeClass : "bg-gray-50 border-gray-200 text-gray-400"
      }`}
    >
      <p className="text-sm font-bold tracking-widest uppercase">{title}</p>

      <p className="text-[10px] font-bold mt-1 tracking-widest uppercase opacity-80">
        {active ? "CAPTURED" : "WAITING"}
      </p>

      <p className="text-xs font-semibold mt-1 opacity-70">
        Count: {value ?? 0}
      </p>
    </div>
  );
}

function BoxProgressCard({ title, value, total, columns = 5 }) {
  const safeValue = Math.min(value, total);

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">
            {title}
          </p>
        </div>

        <div className="text-xl font-black text-teal-800">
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
              className={`h-8 rounded flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                active
                  ? "bg-teal-700 text-white shadow-sm"
                  : "bg-gray-50 border-2 border-teal-700 text-teal-800"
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
