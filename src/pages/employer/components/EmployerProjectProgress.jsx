import { FiImage } from "react-icons/fi";
import JobDiscussion from "./JobDiscussion";

const mediaUrl = (item) => item?.url || item?.mediaUrl || item?.media_url || item?.media?.url;

const EmployerProjectProgress = ({
  gallery,
  isGalleryLoading,
  galleryError,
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
  <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
    <section className="overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Progress Gallery</h3>
          <p className="mt-1 text-xs text-gray-400">Project photos and videos shared by the professional</p>
        </div>
        <span className="rounded-full bg-sky-50 px-3 py-1 text-[10px] font-bold text-[#016EA6]">
          {gallery.length} {gallery.length === 1 ? "file" : "files"}
        </span>
      </div>
      {gallery.length ? (
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-5">
          {gallery.map((item, index) => {
            const url = mediaUrl(item);
            const type = item?.mimeType || item?.contentType || item?.type || "";
            const isVideo = type.startsWith("video/") || /\.(mp4|webm|mov)(?:$|\?)/i.test(url || "");
            return (
              <article
                key={item.id || item.mediaId || url || index}
                className="overflow-hidden rounded-xl border border-gray-100 bg-slate-50"
              >
                {url && isVideo ? (
                  <video src={url} controls className="aspect-[4/3] w-full object-cover" aria-label={item.caption || "Project progress video"} />
                ) : url ? (
                  <img src={url} alt={item.caption || "Project progress"} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center text-gray-400">
                    <FiImage className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
                {item.caption && <p className="truncate px-3 py-2 text-[10px] font-medium text-gray-500">{item.caption}</p>}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="m-4 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-slate-50/70 px-5 text-center sm:m-5">
          <FiImage className="mb-3 h-7 w-7 text-gray-300" aria-hidden="true" />
          <p className="text-xs font-semibold text-gray-600">
            {isGalleryLoading ? "Loading project updates..." : galleryError || "No progress updates yet"}
          </p>
          {!isGalleryLoading && !galleryError && (
            <p className="mt-1 max-w-xs text-[11px] leading-5 text-gray-400">
              Files uploaded for this assignment will appear here.
            </p>
          )}
        </div>
      )}
    </section>
    <JobDiscussion
      professionalName={professionalName}
      currentUserId={currentUserId}
      messages={messages}
      messagesLoading={messagesLoading}
      messagesError={messagesError}
      conversationError={conversationError}
      isConversationLoading={isConversationLoading}
      sendingMessage={sendingMessage}
      inputText={inputText}
      onInputChange={onInputChange}
      onSend={onSend}
    />
  </div>
);

export default EmployerProjectProgress;
