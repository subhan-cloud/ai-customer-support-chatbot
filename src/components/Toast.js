
function Toast({ message, type, onClose }) {
  return (
    <div
      className={`fixed right-5 top-5 z-50 rounded-lg px-4 py-3 text-white shadow-lg animate-[toastAnimation_0.3s_ease-out]
        ${ type === "success" ? "bg-green-500" : "bg-red-500" }`}
    >
      {message}
      <button
  onClick={onClose}
  className="ml-4 font-bold"
>
  ×
</button>
    </div>
  );
}

export default Toast;
