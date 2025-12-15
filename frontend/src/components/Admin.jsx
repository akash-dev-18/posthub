import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { ShieldAlert, UserCheck } from 'lucide-react';

const AdminPanel = () => {
  const [email, setEmail] = useState('');
  
  // Roles Management States
  const [selectedRole, setSelectedRole] = useState('');
  const [availableRoles, setAvailableRoles] = useState([]); // List of roles from DB
  const [loadingRoles, setLoadingRoles] = useState(true);

  // New Role Creation States
  const [newRoleName, setNewRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');

  // 1. Page Load hote hi Roles fetch karo backend se
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await api.get('/roles/');
        setAvailableRoles(res.data);
        
        // Agar roles mile, to pehle wale ko default select karlo
        if (res.data.length > 0) {
            setSelectedRole(res.data[0].name);
        }
      } catch (err) {
        toast.error("Failed to load roles. Are you Admin?");
      } finally {
        setLoadingRoles(false);
      }
    };
    fetchRoles();
  }, []);

  // 2. User ko Promote karna
  const handlePromote = async (e) => {
    e.preventDefault();
    if (!selectedRole) return toast.error("Please select a role");

    try {
      await api.put(`/roles/promote?user_email=${email}&new_role=${selectedRole}`);
      toast.success(`User ${email} promoted to ${selectedRole}`);
      setEmail(''); // Clear input
    } catch (err) {
      toast.error(err.response?.data?.detail || "Action Failed!");
    }
  };

  // 3. Naya Role banana
  const handleCreateRole = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/roles/?role_name=${newRoleName}&description=${roleDesc}`);
      toast.success(`Role ${newRoleName} created!`);
      
      // List ko refresh karo taaki naya role turant dropdown me dikhe
      setAvailableRoles([...availableRoles, { name: newRoleName, id: "temp", description: roleDesc }]);
      setNewRoleName('');
      setRoleDesc('');
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create role");
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 grid md:grid-cols-2 gap-8 px-4">
      
      {/* --- Section 1: Promote User --- */}
      <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <UserCheck className="text-yellow-600"/> Change User Role
        </h3>
        <form onSubmit={handlePromote} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">User Email</label>
            <input 
                type="email" placeholder="akash@example.com" required
                className="w-full p-2 border rounded"
                value={email} onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-600 mb-1">Select New Role</label>
            <select 
                className="w-full p-2 border rounded bg-white"
                value={selectedRole} 
                onChange={(e) => setSelectedRole(e.target.value)}
                disabled={loadingRoles}
            >
                {loadingRoles ? (
                    <option>Loading...</option>
                ) : (
                    availableRoles.map((role) => (
                        <option key={role.id} value={role.name}>
                            {role.name}  {/* Dropdown me DB wale roles dikhenge */}
                        </option>
                    ))
                )}
            </select>
          </div>

          <button className="w-full bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600 font-semibold">
            Update Role
          </button>
        </form>
      </div>

      {/* --- Section 2: Create New Role --- */}
      <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShieldAlert className="text-purple-600"/> Create New Role
        </h3>
        <form onSubmit={handleCreateRole} className="space-y-4">
          <input 
            type="text" placeholder="Role Name (e.g., manager)" required
            className="w-full p-2 border rounded"
            value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)}
          />
          <input 
            type="text" placeholder="Description" required
            className="w-full p-2 border rounded"
            value={roleDesc} onChange={(e) => setRoleDesc(e.target.value)}
          />
          <button className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700 font-semibold">
            Create Role
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;