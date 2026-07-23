export default function CameraCard({ title, src }) {
  return (
    <div className="bg-gray-100 rounded-2xl p-4">
      <div className="text-gray-500 font-medium rounded-md px-2 py-1 inline-block mb-3">
        {title}
      </div>

      <div className="bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
        {src ? (
          <img src={src} alt={title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-white font-semibold">camera bos</span>
        )}
      </div>
    </div>
  );
}
