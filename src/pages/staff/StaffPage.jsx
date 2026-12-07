import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, ShieldCheck, UserCog } from 'lucide-react';
import {
  assignUserRole,
  createStaffAccount,
  fetchStaffAndRoles,
  removeUserRole,
  toggleRolePermission,
  updateUserProfileAdmin,
} from '../../services/staffService';
import { useAuth } from '../../context/AuthContext';
import { titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  Modal,
  PageHeader,
  SearchFilterBar,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

const STAFF_AND_ADMIN_ROLE_KEYS = new Set([
  'super_admin',
  'admin',
  'manager',
  'order_handler',
  'delivery_staff',
]);

export function StaffPage() {
  const { user: currentUser, isSuperAdmin } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('accounts'); // 'accounts' | 'matrix'
  const [accountFilter, setAccountFilter] = useState('staff'); // 'staff' | 'all'
  const [search, setSearch] = useState('');
  const [data, setData] = useState({ users: [], roles: [], permissions: [], rolePermissions: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit User Modal
  const [editUser, setEditUser] = useState(null);
  const [userForm, setUserForm] = useState({
    full_name: '',
    phone: '',
    is_active: true,
    is_staff: false,
    notes: '',
  });
  const [newRoleId, setNewRoleId] = useState('');
  const [saving, setSaving] = useState(false);
  const [removingRoleId, setRemovingRoleId] = useState(null);

  // Add Staff Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    roleId: '',
    notes: '',
  });
  const [creatingStaff, setCreatingStaff] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchStaffAndRoles();
      setData(res);
      setEditUser((prev) =>
        prev ? res.users.find((u) => u.id === prev.id) || null : null
      );
    } catch (err) {
      setError(err.message || 'Unable to load staff and role records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const assignableRoles = useMemo(
    () =>
      data.roles.filter((r) => {
        if (!isSuperAdmin && (r.role_key === 'super_admin' || r.role_key === 'admin')) return false;
        return r.role_key !== 'customer';
      }),
    [data.roles, isSuperAdmin]
  );

  const staffRolesForMatrix = useMemo(
    () =>
      data.roles.filter((r) =>
        ['manager', 'order_handler', 'delivery_staff'].includes(r.role_key)
      ),
    [data.roles]
  );

  const filteredUsers = useMemo(() => {
    return data.users.filter((u) => {
      const hasStaffOrAdminRole = u.assigned_roles.some((ur) =>
        STAFF_AND_ADMIN_ROLE_KEYS.has(ur.role?.role_key)
      );
      if (accountFilter === 'staff' && !u.is_staff && !hasStaffOrAdminRole) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          (u.full_name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.phone || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data.users, accountFilter, search]);

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    if (editUser.id === currentUser?.id && !userForm.is_active) {
      toast.error('You cannot deactivate your own currently signed-in administrator account.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfileAdmin(editUser.id, userForm);
      if (newRoleId) {
        await assignUserRole(editUser.id, newRoleId, {
          isActive: true,
          assignedBy: currentUser?.id || null,
          removeCustomerRole: true,
        });
      }
      toast.success('Account and roles updated.');
      setEditUser(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to update staff account.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveRole = async (ur) => {
    const isSelf = editUser?.id === currentUser?.id;
    const isOwnAdminRole =
      isSelf && (ur.role?.role_key === 'super_admin' || ur.role?.role_key === 'admin');
    if (isOwnAdminRole) {
      toast.error('You cannot remove your own Administrator role while signed in.');
      return;
    }

    setRemovingRoleId(ur.id);
    try {
      await removeUserRole(ur.id);
      toast.success(`Removed "${ur.role?.display_name || 'role'}".`);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to remove role.');
    } finally {
      setRemovingRoleId(null);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    if (addForm.password.length < 8) {
      toast.error('Temporary password must be at least 8 characters long.');
      return;
    }
    if (!addForm.roleId) {
      toast.error('Please select a staff role.');
      return;
    }

    setCreatingStaff(true);
    try {
      const res = await createStaffAccount({
        ...addForm,
        assignedBy: currentUser?.id || null,
      });
      toast.success(
        res.needsEmailConfirmation
          ? `Staff account created for ${addForm.email}. Confirm email in Supabase Dashboard or ask them to check their inbox.`
          : `Staff account created and assigned for ${addForm.email}.`
      );
      setAddModalOpen(false);
      setAddForm({ fullName: '', email: '', phone: '', password: '', roleId: '', notes: '' });
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to create staff account.');
    } finally {
      setCreatingStaff(false);
    }
  };

  const isAllowedMatrix = (roleId, permId) =>
    data.rolePermissions.some(
      (rp) => rp.role_id === roleId && rp.permission_id === permId && rp.is_allowed
    );

  const handleTogglePermission = async (role, perm) => {
    const current = isAllowedMatrix(role.id, perm.id);
    try {
      await toggleRolePermission(role.id, perm.id, !current, currentUser?.id || null);
      toast.success(
        `${perm.permission_key} ${!current ? 'granted' : 'revoked'} for ${role.display_name}.`
      );
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to update permission.');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Role-Based Access Control"
        title="Staff & Role Management"
        description="Admin-side management of staff accounts, role assignments, and configurable permission matrix. The separate Staff Panel is scheduled for a later phase."
        actions={
          <Button
            onClick={() => {
              const defaultRole =
                assignableRoles.find((r) => r.role_key === 'order_handler')?.id ||
                assignableRoles[0]?.id ||
                '';
              setAddForm({
                fullName: '',
                email: '',
                phone: '',
                password: '',
                roleId: defaultRole,
                notes: '',
              });
              setAddModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Staff Member
          </Button>
        }
      />

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('accounts')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'accounts' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <UserCog className="h-4 w-4" />
          Staff &amp; Admin Accounts ({filteredUsers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('matrix')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'matrix' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Configurable Permission Matrix
        </button>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading accounts and permissions..." />
      ) : tab === 'accounts' ? (
        <>
          <SearchFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search by name, email, or phone..."
          >
            <SelectInput
              aria-label="Filter account type"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="sm:w-52"
            >
              <option value="staff">Staff &amp; Admins Only</option>
              <option value="all">All Registered Accounts</option>
            </SelectInput>
          </SearchFilterBar>

          <Card padding="p-0 overflow-hidden">
            {filteredUsers.length === 0 ? (
              <EmptyState
                icon={UserCog}
                title="No Matching Accounts"
                description="Add a new staff member or switch filter to All Registered Accounts to promote an existing user."
              />
            ) : (
              <div className="divide-y divide-brand-border">
                {filteredUsers.map((u) => {
                  const hasAdminOrStaff = u.assigned_roles.some((ur) =>
                    STAFF_AND_ADMIN_ROLE_KEYS.has(ur.role?.role_key)
                  );
                  const visibleRoles = u.assigned_roles.filter(
                    (ur) => !(hasAdminOrStaff && ur.role?.role_key === 'customer')
                  );

                  return (
                    <div
                      key={u.id}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-brand-ink">
                            {u.full_name || 'Unnamed User'}
                          </span>
                          <Badge tone={u.is_active ? 'success' : 'error'}>
                            {u.is_active ? 'Active' : 'Deactivated'}
                          </Badge>
                          {u.is_staff && <Badge tone="blush">Staff</Badge>}
                          {u.id === currentUser?.id && <Badge tone="neutral">You</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs text-brand-muted">
                          {u.email} {u.phone ? `· ${u.phone}` : ''}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {visibleRoles.map((ur) => (
                            <Badge key={ur.id} tone="neutral">
                              {ur.role?.display_name || titleCaseEnum(ur.role?.role_key)}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditUser(u);
                          setUserForm({
                            full_name: u.full_name || '',
                            phone: u.phone || '',
                            is_active: u.is_active !== false,
                            is_staff: Boolean(u.is_staff),
                            notes: u.notes || '',
                          });
                          setNewRoleId('');
                        }}
                      >
                        Manage Account &amp; Roles
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card padding="p-0 overflow-hidden">
          <div className="overflow-x-auto p-4 sm:p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                  <th className="py-2.5 pr-4">Permission</th>
                  <th className="py-2.5 pr-4">Module</th>
                  {staffRolesForMatrix.map((role) => (
                    <th key={role.id} className="px-3 py-2.5 text-center">
                      {role.display_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {data.permissions.map((perm) => (
                  <tr key={perm.id}>
                    <td className="py-2.5 pr-4">
                      <p className="font-semibold text-brand-ink">{perm.permission_key}</p>
                      <p className="text-[11px] text-brand-muted">{perm.description}</p>
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge tone="neutral">{perm.module_name}</Badge>
                    </td>
                    {staffRolesForMatrix.map((role) => (
                      <td key={role.id} className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Grant ${perm.permission_key} to ${role.display_name}`}
                          checked={isAllowedMatrix(role.id, perm.id)}
                          onChange={() => handleTogglePermission(role, perm)}
                          className="h-4 w-4 cursor-pointer accent-[#A85F68]"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Manage Account & Roles Modal */}
      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={`Manage Account: ${editUser?.email || ''}`}
      >
        {editUser && (
          <form onSubmit={handleSaveUser} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Full Name">
                <TextInput
                  value={userForm.full_name}
                  onChange={(e) => setUserForm((p) => ({ ...p, full_name: e.target.value }))}
                />
              </FormField>
              <FormField label="Phone">
                <TextInput
                  value={userForm.phone}
                  onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </FormField>
            </div>

            <ToggleSwitch
              checked={userForm.is_active}
              disabled={editUser.id === currentUser?.id}
              onChange={(v) => setUserForm((p) => ({ ...p, is_active: v }))}
              label="Account Active"
              description={
                editUser.id === currentUser?.id
                  ? 'You cannot deactivate your own currently active session.'
                  : 'Deactivating immediately blocks admin/staff access via RLS.'
              }
            />
            <ToggleSwitch
              checked={userForm.is_staff}
              onChange={(v) => setUserForm((p) => ({ ...p, is_staff: v }))}
              label="Mark as Bakery Staff"
            />

            <div className="space-y-2 rounded-xl border border-brand-border bg-white p-3.5">
              <p className="text-xs font-semibold text-brand-cocoa">Current Assigned Roles</p>
              <div className="flex flex-wrap gap-2">
                {editUser.assigned_roles.map((ur) => {
                  const isPriv =
                    ur.role?.role_key === 'super_admin' || ur.role?.role_key === 'admin';
                  const isSelfAdmin = editUser.id === currentUser?.id && isPriv;
                  const canRemove = (isSuperAdmin || !isPriv) && !isSelfAdmin;
                  return (
                    <Badge key={ur.id} tone="blush" className="px-3 py-1">
                      <span>{ur.role?.display_name || titleCaseEnum(ur.role?.role_key)}</span>
                      {canRemove && (
                        <button
                          type="button"
                          disabled={removingRoleId === ur.id}
                          aria-label={`Remove ${ur.role?.display_name} role`}
                          onClick={() => handleRemoveRole(ur)}
                          className="ml-1 font-bold hover:text-error disabled:opacity-40"
                        >
                          ×
                        </button>
                      )}
                    </Badge>
                  );
                })}
              </div>

              <FormField label="Assign Role">
                <SelectInput value={newRoleId} onChange={(e) => setNewRoleId(e.target.value)}>
                  <option value="">Select role to assign...</option>
                  {assignableRoles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.display_name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>

            <FormField label="Internal Notes">
              <TextArea
                rows={2}
                value={userForm.notes}
                onChange={(e) => setUserForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </FormField>

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditUser(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add Staff Member Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Staff Member"
        subtitle="Creates a Supabase Auth account, enables staff access, and assigns the selected role."
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Full Name" required>
              <TextInput
                required
                value={addForm.fullName}
                onChange={(e) => setAddForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="e.g., Ananya Rao"
              />
            </FormField>
            <FormField label="Phone Number">
              <TextInput
                value={addForm.phone}
                onChange={(e) => setAddForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 ..."
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Work Email" required>
              <TextInput
                type="email"
                required
                value={addForm.email}
                onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="staff@butterandbloom.in"
              />
            </FormField>
            <FormField label="Temporary Password" required hint="Minimum 8 characters.">
              <TextInput
                type="password"
                required
                value={addForm.password}
                onChange={(e) => setAddForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 8 characters"
              />
            </FormField>
          </div>

          <FormField label="Assigned Role" required>
            <SelectInput
              required
              value={addForm.roleId}
              onChange={(e) => setAddForm((p) => ({ ...p, roleId: e.target.value }))}
            >
              <option value="">Select staff role...</option>
              {assignableRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.display_name}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField label="Notes (Optional)">
            <TextArea
              rows={2}
              value={addForm.notes}
              onChange={(e) => setAddForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creatingStaff}>
              Create Staff Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
