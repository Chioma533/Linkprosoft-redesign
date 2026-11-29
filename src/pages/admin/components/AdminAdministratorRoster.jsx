import { Trash2, UserPlus } from "lucide-react";

const AdminAdministratorRoster = ({
  admins,
  isLoading,
  onDelete,
  showAddModal,
  onShowAddModal,
  onCloseAddModal,
  form,
  onFormChange,
  onSubmit,
}) => (
  <>
    <section className="bg-white border border-gray-100 rounded-2xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-gray-50 pb-4 mb-4">
          <div><h3 className="text-sm font-bold text-gray-900">Administrator Roles</h3><p className="text-xs text-gray-400">Roster of accounts with system credentials</p></div>
          <button onClick={onShowAddModal} className="p-2 bg-sky-50 text-[#016EA6] hover:bg-sky-100/60 rounded-xl transition-all cursor-pointer border border-sky-100" title="Add Admin"><UserPlus className="w-4 h-4" /></button>
        </div>
        <div className="space-y-4">
          {isLoading && <p className="py-6 text-center text-xs text-gray-400">Loading administrators...</p>}
          {!isLoading && admins.length === 0 && <p className="py-6 text-center text-xs text-gray-400">No administrator accounts found.</p>}
          {admins.filter((admin) => admin.active !== false).map((admin) => (
            <div key={admin.id} className="flex items-start justify-between p-3.5 border border-gray-50 rounded-xl hover:bg-gray-50/30 transition-colors">
              <div className="flex items-start gap-2.5"><div className="w-8 h-8 rounded-full bg-blue-50 text-[#016EA6] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">{admin.name.charAt(0)}</div><div><h4 className="text-xs font-bold text-gray-800">{admin.name}</h4><p className="text-[9px] text-gray-400 font-medium mt-0.5">{admin.email}</p><span className="inline-block mt-1 bg-gray-50 text-[9px] px-1.5 py-0.5 rounded border border-gray-100 font-bold text-gray-500">{admin.role}</span></div></div>
              <div className="flex flex-col items-end gap-2 text-right"><span className="text-[8px] text-gray-400 font-semibold uppercase">{admin.lastActive}</span>{admin.role !== "Super Admin" && <button onClick={() => onDelete(admin.id, admin.name)} className="text-gray-400 hover:text-rose-600 transition-colors cursor-pointer" title="Revoke access"><Trash2 className="w-3.5 h-3.5" /></button>}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {showAddModal && (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl border border-gray-100">
          <h3 className="text-base font-bold text-gray-900">Add Administrator</h3>
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="block text-xs font-bold text-gray-500">Full Name<input type="text" required value={form.name} onChange={(event) => onFormChange("name", event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6]" placeholder="e.g. Samuel Alex" /></label>
            <label className="block text-xs font-bold text-gray-500">Email Address<input type="email" required value={form.email} onChange={(event) => onFormChange("email", event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6]" placeholder="alex@linkprosoft.com" /></label>
            <label className="block text-xs font-bold text-gray-500">Initial Password<input type="password" required value={form.password} onChange={(event) => onFormChange("password", event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6]" placeholder="8+ chars, uppercase, number, symbol" /></label>
            <label className="block text-xs font-bold text-gray-500">Permission Role<select value={form.role} onChange={(event) => onFormChange("role", event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6] bg-white font-medium"><option>Super Admin</option><option>Verification Officer</option><option>Payments Manager</option><option>Dispute Moderator</option><option>Support Staff</option></select></label>
            <div className="flex gap-2 pt-2"><button type="button" onClick={onCloseAddModal} className="flex-1 py-2 text-xs font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">Cancel</button><button type="submit" className="flex-1 py-2 text-xs font-bold text-white bg-[#016EA6] hover:bg-[#061EA6] rounded-xl transition-colors">Create Admin</button></div>
          </form>
        </div>
      </div>
    )}
  </>
);

export default AdminAdministratorRoster;
