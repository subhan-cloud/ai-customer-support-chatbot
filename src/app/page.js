
import ChatWindow from "../components/ChatWindow";


export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto h-[90vh] max-w-4xl overflow-hidden rounded-xl bg-white shadow-sm">
        <ChatWindow />
      </div>
    </div>
  );
}