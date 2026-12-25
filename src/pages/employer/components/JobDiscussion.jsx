import { FiSend, FiUser } from "react-icons/fi";

const formatMessageTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const JobDiscussion = ({
  professionalName,
  currentUserId,
  messages,
  messagesLoading,
  messagesError,
  conversationError,
  isConversationLoading,
  sendingMessage,
  inputText,
  onInputChange,
  onSend,
}) => (
  <section className="flex min-h-[350px] flex-col overflow-hidden rounded-[22px] border border-gray-100 bg-white md:bg-[#f9f9f9]">
    <header className="border-b border-gray-100 px-5 py-4">
      <h3 className="text-sm font-bold text-gray-900">Message box</h3>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-[#016EA6]">
          {professionalName ? (
            <span className="text-xs font-bold">{professionalName.charAt(0).toUpperCase()}</span>
          ) : (
            <FiUser className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
        <div>
          <p className="text-xs font-bold text-gray-800">{professionalName || "Assigned professional"}</p>
          <p className="text-[10px] text-gray-400">Project conversation</p>
        </div>
      </div>
    </header>
    <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4 md:bg-[#f9f9f9]">
      {(isConversationLoading || messagesLoading) && (
        <p className="text-center text-[11px] font-medium text-gray-400">Loading conversation...</p>
      )}
      {(conversationError || messagesError) && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-[11px] leading-5 text-rose-700">
          {conversationError || messagesError}
        </p>
      )}
      {!isConversationLoading && !messagesLoading && !conversationError && !messagesError && messages.length === 0 && (
        <p className="pt-8 text-center text-[11px] leading-5 text-gray-400">
          No messages yet. Send the professional a project update.
        </p>
      )}
      {messages.map((message) => {
        const isMe = String(message.senderId) === String(currentUserId);
        const content = message.content || message.message || message.text || "";
        return (
          <article key={message.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
            <p className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${isMe ? "rounded-tr-sm bg-[#016EA6] text-white" : "rounded-tl-sm border border-gray-100 bg-white text-gray-700"}`}>
              {content}
            </p>
            <time className="mt-1 px-1 text-[9px] text-gray-400">
              {formatMessageTime(message.createdAt || message.sentAt || message.time)}
            </time>
          </article>
        );
      })}
    </div>
    <form onSubmit={onSend} className="flex items-center gap-2 border-t border-gray-100 p-3">
      <input
        type="text"
        value={inputText}
        onChange={(event) => onInputChange(event.target.value)}
        placeholder="Write a message..."
        disabled={isConversationLoading || sendingMessage || Boolean(conversationError)}
        className="min-w-0 flex-1 rounded-full border border-gray-100 bg-gray-50 px-4 py-2.5 text-xs outline-none transition focus:border-[#016EA6] focus:bg-white disabled:opacity-60"
      />
      <button
        type="submit"
        aria-label="Send message"
        disabled={!inputText.trim() || isConversationLoading || sendingMessage || Boolean(conversationError)}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#016EA6] text-white transition hover:bg-[#015582] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FiSend className="h-3.5 w-3.5" />
      </button>
    </form>
  </section>
);

export default JobDiscussion;
