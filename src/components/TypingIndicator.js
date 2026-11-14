function TypingIndicator() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3">
      <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500"></span>
      <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:150ms]"></span>
      <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:300ms]"></span>
    </div>
  );
}

export default TypingIndicator;