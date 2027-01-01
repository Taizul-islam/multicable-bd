"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/AdminLayout";
import UserModal from "@/components/UserModal";
import DeleteUserModal from "@/components/DeleteUserModal";
import SuspendUserModal from "@/components/SuspendUserModal";
import UserDetailsModal from "@/components/UserDetailsModal";
import AssignPlanModal from "@/components/AssignPlanModal";
import { siteConfig } from "@/config/siteConfig";
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  updateAdminUserStatus,
  assignUserSubscription,
  AdminUser,
} from "@/utils/adminApi";

export default function UsersManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "customer">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
  const [suspendingUser, setSuspendingUser] = useState<AdminUser | null>(null);
  const [viewingUserId, setViewingUserId] = useState<number | null>(null);
  const [assigningUser, setAssigningUser] = useState<AdminUser | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const fetched = await fetchAdminUsers();
      if (Array.isArray(fetched)) {
        setUsers(fetched);
      }
    } catch {}
    setLoadingUsers(false);
  };

  const handleOpenAddUser = () => {
    setEditingUser(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (user: AdminUser) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };

  const handleOpenDeleteUser = (user: AdminUser) => {
    setDeletingUser(user);
  };

  const handleSaveUser = async (formData: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    is_admin: boolean;
    is_active: boolean;
  }) => {
    setStatusMessage(null);
    if (editingUser) {
      const res = await updateAdminUser(editingUser.id, formData);
      if (res.success && res.user) {
        const updated = res.user;
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        setStatusMessage(`User #${updated.id} (${updated.email}) updated successfully.`);
      } else {
        throw new Error(res.message || "Failed to update user");
      }
    } else {
      if (!formData.password) throw new Error("Password is required for new users.");
      const res = await createAdminUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || undefined,
        is_admin: formData.is_admin,
        is_active: formData.is_active,
      });
      if (res.success && res.user) {
        setUsers((prev) => [res.user!, ...prev]);
        setStatusMessage(`New user account ${res.user.email} created successfully!`);
      } else {
        throw new Error(res.message || "Failed to create user");
      }
    }
    loadUsers();
  };

  const handleDeleteConfirmed = async () => {
    if (!deletingUser) return;
    const res = await deleteAdminUser(deletingUser.id);
    if (res.success) {
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setStatusMessage(`User ${deletingUser.email} deleted successfully.`);
      setDeletingUser(null);
    } else {
      alert(res.message || "Failed to delete user.");
    }
  };

  const handleOpenSuspendUser = (user: AdminUser) => {
    setSuspendingUser(user);
  };

  const handleSuspendConfirmed = async () => {
    if (!suspendingUser) return;
    const newStatus = !suspendingUser.is_active;
    const res = await updateAdminUserStatus(suspendingUser.id, { is_active: newStatus });
    if (res.success && res.user) {
      const updatedUser = res.user;
      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      setStatusMessage(`User ${updatedUser.email} set to ${updatedUser.is_active ? "Active" : "Suspended"}`);
      setSuspendingUser(null);
    } else {
      alert(res.message || "Failed to update user active status.");
    }
  };

  const handleToggleUserAdmin = async (user: AdminUser) => {
    const newAdmin = !user.is_admin;
    const res = await updateAdminUserStatus(user.id, { is_admin: newAdmin });
    if (res.success && res.user) {
      const updatedUser = res.user;
      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      setStatusMessage(`User ${updatedUser.email} ${updatedUser.is_admin ? "granted Admin rights" : "demoted to Customer"}`);
    } else {
      alert(res.message || "Failed to update user role.");
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.phone && u.phone.includes(searchTerm));

    const matchesRole =
      roleFilter === "all" ? true : roleFilter === "admin" ? u.is_admin : !u.is_admin;

    const matchesStatus =
      statusFilter === "all" ? true : statusFilter === "active" ? u.is_active : !u.is_active;

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in pb-12">
        {/* Sticky Top Section */}
        <div className="sticky top-0 z-20 bg-[#0c1826]/95 backdrop-blur-md pt-2 pb-5 space-y-4 border-b border-slate-800/80 px-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <span>👥</span> User Account Management
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Create, edit, search, and manage system users, permissions, and security statuses.
              </p>
            </div>
            <button
              onClick={handleOpenAddUser}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
            >
              + Add New User
            </button>
          </div>

          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400">
              {statusMessage}
            </div>
          )}

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-3 rounded-2xl border border-slate-800">
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search by name, email, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              >
                <option value="all">ALL ROLES</option>
                <option value="admin">ADMINS ONLY</option>
                <option value="customer">CUSTOMERS ONLY</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              >
                <option value="all">ALL STATUSES</option>
                <option value="active">ACTIVE ONLY</option>
                <option value="suspended">SUSPENDED ONLY</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="px-2">
          {loadingUsers ? (
            <div className="py-24 text-center">
              <div className="w-10 h-10 border-4 border-[#00a3da] border-t-transparent rounded-full animate-spin mx-auto shadow-lg" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
              No matching user accounts found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-slate-900/40">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                    <th className="py-3.5 px-5">USER DETAILS</th>
                    <th className="py-3.5 px-5">PHONE</th>
                    <th className="py-3.5 px-5">ROLE</th>
                    <th className="py-3.5 px-5">STATUS</th>
                    <th className="py-3.5 px-5 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3.5">
                          {u.picture ? (
                            <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-700 relative shrink-0">
                              <Image src={u.picture} alt={u.name} fill unoptimized className="object-cover" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-[#00a3da]/20 text-[#00a3da] border border-[#00a3da]/30 flex items-center justify-center font-black text-sm shrink-0">
                              {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                            </div>
                          )}
                          <div>
                            <div className="font-black text-white flex items-center gap-2 text-sm">
                              {u.name}
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold text-[9px] uppercase border border-slate-700">
                                {u.provider || "email"}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {u.email} {u.created_at ? `• Joined ${new Date(u.created_at).toLocaleDateString()}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-5 font-mono text-slate-300">
                        {u.phone || "—"}
                      </td>

                      <td className="py-4 px-5">
                        {u.is_admin ? (
                          <span className="px-3 py-1 rounded-full bg-[#f58220]/20 text-[#f58220] border border-[#f58220]/30 text-[10px] font-extrabold uppercase tracking-wider">
                            ADMINISTRATOR
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-semibold uppercase tracking-wider">
                            CUSTOMER
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            ACTIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                            SUSPENDED
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setViewingUserId(u.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-purple-500/30 shadow-xs flex items-center gap-1"
                          >
                            <span>👁️</span> Details
                          </button>
                          <button
                            onClick={() => handleOpenEditUser(u)}
                            className="px-3.5 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-blue-500/30 shadow-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleOpenSuspendUser(u)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer border ${
                              u.is_active
                                ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border-amber-500/30"
                                : "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/30"
                            }`}
                          >
                            {u.is_active ? "Suspend" : "Activate"}
                          </button>
                          <button
                            onClick={() => handleToggleUserAdmin(u)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer border ${
                              u.is_admin
                                ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                                : "bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border-orange-500/30"
                            }`}
                          >
                            {u.is_admin ? "Demote" : "Make Admin"}
                          </button>
                          <button
                            onClick={() => handleOpenDeleteUser(u)}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-rose-500/30 shadow-xs"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* User Add/Edit Modal */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSave={handleSaveUser}
        userToEdit={editingUser}
      />

      {/* Delete User Modal */}
      {deletingUser && (
        <DeleteUserModal
          isOpen={Boolean(deletingUser)}
          onClose={() => setDeletingUser(null)}
          onConfirm={handleDeleteConfirmed}
          userToDelete={deletingUser}
        />
      )}

      {/* Suspend User Modal */}
      {suspendingUser && (
        <SuspendUserModal
          isOpen={Boolean(suspendingUser)}
          onClose={() => setSuspendingUser(null)}
          onConfirm={handleSuspendConfirmed}
          userToSuspend={suspendingUser}
        />
      )}

      {/* User Full Details Modal */}
      <UserDetailsModal
        isOpen={Boolean(viewingUserId)}
        onClose={() => setViewingUserId(null)}
        userId={viewingUserId}
        onAssignPlan={(u) => setAssigningUser(u)}
        onEditUser={(u) => handleOpenEditUser(u)}
        onSuspendUser={(u) => handleOpenSuspendUser(u)}
        onToggleAdmin={(u) => handleToggleUserAdmin(u)}
      />

      {/* Assign Plan Modal */}
      {assigningUser && (
        <AssignPlanModal
          isOpen={Boolean(assigningUser)}
          onClose={() => setAssigningUser(null)}
          onAssign={async (formData) => {
            const res = await assignUserSubscription(formData);
            if (res.success) {
              setStatusMessage(`Plan successfully assigned to ${assigningUser.email}!`);
              setAssigningUser(null);
              loadUsers();
            } else {
              throw new Error("Failed to assign plan");
            }
          }}
          users={users}
          preselectedUserId={assigningUser.id}
        />
      )}
    </AdminLayout>
  );
}
