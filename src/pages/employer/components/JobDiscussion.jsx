import { FiSend } from "react-icons/fi";

const JobDiscussion = ({ messages, inputText, onInputChange, onSend }) => (
  <section className="bg-white border border-gray-100/50 shadow-sm rounded-3xl h-[350px] overflow-hidden flex flex-col justify-between">
    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between"><h3 className="text-xs font-bold text-gray-800">Job Project Discussion</h3><span className="text-[10px] text-green-500 font-semibold flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />Active Thread</span></div>
    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">{messages.map((message) => <div key={message.id} className={`flex flex-col ${message.isMe ? "items-end" : "items-start"}`}><div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${message.isMe ? "bg-[#016EA6] text-white rounded-tr-none" : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"}`}>{message.text}</div><span className="text-[8px] font-semibold text-gray-400 mt-1 px-1">{message.time}</span></div>)}</div>
    <form onSubmit={onSend} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2"><input type="text" value={inputText} onChange={(event) => onInputChange(event.target.value)} placeholder="Type message to candidate..." className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-xs outline-none focus:border-[#016EA6] focus:bg-white transition-all" /><button type="submit" className="p-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full shadow-xs transition-all active:scale-95 flex items-center justify-center shrink-0 cursor-pointer" aria-label="Send message"><FiSend className="w-3.5 h-3.5" /></button></form>
  </section>
);

export default JobDiscussion;
