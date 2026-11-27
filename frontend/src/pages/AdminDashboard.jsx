import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUsers, FaCar, FaUserShield, FaChartLine, FaClock,
  FaPlus, FaEdit, FaTrash, FaSearch, FaFilter,
  FaEye, FaBan, FaCheck, FaTimes, FaArrowUp,
  FaArrowDown, FaUser, FaEnvelope, FaCalendar,
  FaBars, FaTimes as FaTimesIcon, FaChevronLeft,
  FaChevronRight, FaInfoCircle, FaCheckCircle,
  FaTimesCircle, FaMinus, FaPlus as FaPlusIcon,
  FaMotorcycle, FaTruck, FaChartPie, FaPercentage
} from 'react-icons/fa';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import '../styles/AdminDashboard.css';

const API_URL = 'http://localhost:5001/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [pendingVehicles, setPendingVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch stats
      const statsRes = await fetch(`${API_URL}/admin/stats`, { headers });
      const statsData = await statsRes.json();
      setStats(statsData);

      // Fetch users
      const usersRes = await fetch(`${API_URL}/admin/users`, { headers });
      const usersData = await usersRes.json();
      setUsers(usersData.users || []);

      // Fetch all vehicles
      const vehiclesRes = await fetch(`${API_URL}/admin/vehicles`, { headers });
      const vehiclesData = await vehiclesRes.json();
      setVehicles(vehiclesData.vehicles || []);

      // Fetch pending vehicles
      const pendingRes = await fetch(`${API_URL}/admin/vehicles/pending`, { headers });
      const pendingData = await pendingRes.json();
      setPendingVehicles(pendingData.vehicles || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowModal(true);
    setShowRejectInput(false);
    setRejectionReason('');
  };

  const handleApprove = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to approve this vehicle?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/admin/vehicles/${vehicleId}/verify`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        alert('Vehicle approved successfully!');
        setShowModal(false);
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error approving vehicle:', error);
      alert('Failed to approve vehicle');
    }
  };

  const handleReject = async (vehicleId) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/admin/vehicles/${vehicleId}/reject`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: rejectionReason })
      });

      if (response.ok) {
        alert('Vehicle rejected successfully!');
        setShowModal(false);
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error rejecting vehicle:', error);
      alert('Failed to reject vehicle');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user and all their vehicles?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setUsers(users.filter(u => u._id !== userId));
        alert('User deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/admin/vehicles/${vehicleId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setVehicles(vehicles.filter(v => v._id !== vehicleId));
        alert('Vehicle deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      alert('Failed to delete vehicle');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    navigate('/admin/login');
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { icon: FaClock, label: 'Pending', className: 'pending' },
      approved: { icon: FaCheckCircle, label: 'Approved', className: 'approved' },
      rejected: { icon: FaTimesCircle, label: 'Rejected', className: 'rejected' }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <span className={`status-badge ${config.className}`}>
        <Icon /> {config.label}
      </span>
    );
  };

  const getTypeEmoji = (type) => {
    const emojis = { car: '🚗', bike: '🏍️', truck: '🚛' };
    return emojis[type] || '🚗';
  };

  const getTypeIcon = (type) => {
    const icons = { car: FaCar, bike: FaMotorcycle, truck: FaTruck };
    return icons[type] || FaCar;
  };

  const getTypeColor = (type) => {
    const colors = { 
      car: '#f97316', 
      bike: '#3b82f6', 
      truck: '#10b981' 
    };
    return colors[type] || '#f97316';
  };

  const getTypeGradient = (type) => {
    const gradients = { 
      car: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2), rgba(234, 88, 12, 0.05))',
      bike: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(37, 99, 235, 0.05))',
      truck: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.05))'
    };
    return gradients[type] || gradients.car;
  };

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         v.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === '' || v.type === filterType;
    const matchesStatus = filterStatus === '' || v.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Prepare chart data
  const chartData = stats?.stats?.vehiclesByType?.map(item => ({
    name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    value: item.count,
    color: getTypeColor(item._id)
  })) || [];

  const COLORS = ['#f97316', '#3b82f6', '#10b981'];

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <FaUserShield className="sidebar-icon" />
          <h2>Admin Panel</h2>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>
        <nav className="sidebar-nav">
          <button 
            className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FaChartLine />
            <span className="link-label">Dashboard</span>
          </button>
          <button 
            className={`sidebar-link ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <FaUsers />
            <span className="link-label">Users</span>
            <span className="badge">{users.length}</span>
          </button>
          <button 
            className={`sidebar-link ${activeTab === 'vehicles' ? 'active' : ''}`}
            onClick={() => setActiveTab('vehicles')}
          >
            <FaCar />
            <span className="link-label">Vehicles</span>
            <span className="badge">{vehicles.length}</span>
          </button>
          <button 
            className={`sidebar-link ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            <FaClock />
            <span className="link-label">Pending</span>
            <span className="badge" style={{ background: '#eab308' }}>
              {pendingVehicles.length}
            </span>
          </button>
          <button 
            className="sidebar-link logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {/* Header */}
        <div className="admin-header">
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          <div className="admin-user">
            <span>👋 Welcome, Admin</span>
            <div className="admin-avatar">A</div>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && stats && (
          <motion.div 
            className="dashboard-tab"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon users"><FaUsers /></div>
                <div className="stat-info">
                  <h3>Total Users</h3>
                  <p>{stats.stats?.totalUsers || 0}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon vehicles"><FaCar /></div>
                <div className="stat-info">
                  <h3>Total Vehicles</h3>
                  <p>{stats.stats?.totalVehicles || 0}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon admins"><FaUserShield /></div>
                <div className="stat-info">
                  <h3>Admins</h3>
                  <p>{stats.stats?.totalAdmins || 0}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon pending"><FaClock /></div>
                <div className="stat-info">
                  <h3>Pending</h3>
                  <p>{stats.stats?.pendingVehicles || 0}</p>
                </div>
              </div>
            </div>

            {/* Pending Requests Section */}
            <div className="pending-section">
              <div className="section-title">
                <FaClock /> Pending Verification Requests
                <span className="pending-count">{pendingVehicles.length}</span>
              </div>
              {pendingVehicles.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1rem' }}>
                  No pending requests. All vehicles are verified! 🎉
                </p>
              ) : (
                pendingVehicles.map(vehicle => (
                  <div key={vehicle._id} className="pending-request-item">
                    <div className="request-info">
                      <span className="request-title">{vehicle.title}</span>
                      <span className="request-meta">
                        <span>{getTypeEmoji(vehicle.type)} {vehicle.type}</span>
                        <span>👤 {vehicle.userId?.name || 'Unknown'}</span>
                        <span>📧 {vehicle.userId?.email || 'No email'}</span>
                        <span>📅 {new Date(vehicle.createdAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                    <div className="request-actions">
                      <button 
                        className="btn-view"
                        onClick={() => handleViewVehicle(vehicle)}
                        title="View Details"
                      >
                        <FaEye />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Attractive Vehicles by Type Section */}
            <div className="vehicles-by-type-section">
              <div className="section-header-with-icon">
                <h2>
                  <FaChartPie className="section-icon" />
                  Vehicles by Type
                </h2>
                <span className="section-subtitle">Distribution across categories</span>
              </div>

              <div className="type-stats-grid">
                {stats.stats?.vehiclesByType?.map((type, index) => {
                  const TypeIcon = getTypeIcon(type._id);
                  const color = getTypeColor(type._id);
                  const gradient = getTypeGradient(type._id);
                  const total = stats.stats?.totalVehicles || 1;
                  const percentage = Math.round((type.count / total) * 100);
                  
                  return (
                    <motion.div
                      key={type._id}
                      className="type-stat-card"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.15 }}
                      whileHover={{ 
                        y: -8,
                        boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                      }}
                      style={{ background: gradient }}
                    >
                      <div className="type-stat-icon" style={{ color: color }}>
                        <TypeIcon />
                      </div>
                      <div className="type-stat-content">
                        <div className="type-stat-header">
                          <span className="type-stat-name" style={{ color: color }}>
                            {type._id.charAt(0).toUpperCase() + type._id.slice(1)}
                          </span>
                          <span className="type-stat-emoji">{getTypeEmoji(type._id)}</span>
                        </div>
                        <div className="type-stat-number">{type.count}</div>
                        <div className="type-stat-bar-container">
                          <motion.div 
                            className="type-stat-bar"
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                            style={{ background: color }}
                          />
                        </div>
                        <div className="type-stat-percentage">
                          <FaPercentage className="percentage-icon" style={{ color: color }} />
                          {percentage}% of total
                        </div>
                      </div>
                      <div className="type-stat-glow" style={{ background: color }} />
                    </motion.div>
                  );
                })}
              </div>

              {/* Pie Chart Section */}
              {chartData.length > 0 && (
                <motion.div 
                  className="chart-container"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  <div className="chart-header">
                    <h3>
                      <FaChartPie /> Distribution Chart
                    </h3>
                    <span className="chart-total">
                      Total: {stats.stats?.totalVehicles || 0} vehicles
                    </span>
                  </div>
                  <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={100}
                          innerRadius={60}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {chartData.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.color}
                              stroke="rgba(255,255,255,0.1)"
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            background: '#1e293b', 
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '8px',
                            color: '#e2e8f0'
                          }}
                          formatter={(value, name) => [`${value} vehicles`, name]}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          height={36}
                          formatter={(value) => (
                            <span style={{ color: '#e2e8f0', fontSize: '0.85rem' }}>
                              {value}
                            </span>
                          )}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <motion.div 
            className="users-tab"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="table-toolbar">
              <div className="search-box">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Vehicles</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter(u => 
                      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="vehicle-cell">
                            <div className="user-avatar">
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <span>{user.name}</span>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>{user.vehicleCount || 0}</td>
                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-delete"
                              onClick={() => handleDeleteUser(user._id)}
                              title="Delete User"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <motion.div 
            className="vehicles-tab"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="table-toolbar">
              <div className="search-box">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search vehicles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="filter-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="car">Car</option>
                <option value="bike">Bike</option>
                <option value="truck">Truck</option>
              </select>
              <select 
                className="filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Owner</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map((vehicle) => (
                    <tr key={vehicle._id}>
                      <td>
                        <div className="vehicle-cell">
                          {vehicle.images?.[0] ? (
                            <img src={vehicle.images[0]} alt={vehicle.title} />
                          ) : (
                            <div className="vehicle-placeholder">{getTypeEmoji(vehicle.type)}</div>
                          )}
                          <span className="vehicle-name">{vehicle.title}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`type-badge ${vehicle.type}`}>
                          {getTypeEmoji(vehicle.type)} {vehicle.type}
                        </span>
                      </td>
                      <td>₹{vehicle.price?.toLocaleString('en-IN')}</td>
                      <td>{vehicle.userId?.name || 'Unknown'}</td>
                      <td>{getStatusBadge(vehicle.status)}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-view"
                            onClick={() => handleViewVehicle(vehicle)}
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          <button 
                            className="btn-delete"
                            onClick={() => handleDeleteVehicle(vehicle._id)}
                            title="Delete Vehicle"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Pending Tab */}
        {activeTab === 'pending' && (
          <motion.div 
            className="pending-tab"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="table-toolbar">
              <div className="search-box">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search pending vehicles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Owner</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingVehicles
                    .filter(v => 
                      v.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      v.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((vehicle) => (
                      <tr key={vehicle._id}>
                        <td>
                          <div className="vehicle-cell">
                            {vehicle.images?.[0] ? (
                              <img src={vehicle.images[0]} alt={vehicle.title} />
                            ) : (
                              <div className="vehicle-placeholder">{getTypeEmoji(vehicle.type)}</div>
                            )}
                            <span className="vehicle-name">{vehicle.title}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`type-badge ${vehicle.type}`}>
                            {getTypeEmoji(vehicle.type)} {vehicle.type}
                          </span>
                        </td>
                        <td>₹{vehicle.price?.toLocaleString('en-IN')}</td>
                        <td>{vehicle.userId?.name || 'Unknown'}</td>
                        <td>{new Date(vehicle.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-view"
                              onClick={() => handleViewVehicle(vehicle)}
                              title="View Details"
                            >
                              <FaEye />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>

      {/* Vehicle Detail Modal */}
      <AnimatePresence>
        {showModal && selectedVehicle && (
          <motion.div 
            className="vehicle-detail-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>
                  <FaInfoCircle /> Vehicle Details
                  {getStatusBadge(selectedVehicle.status)}
                </h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>
                  <FaTimesIcon />
                </button>
              </div>

              <div className="modal-body">
                <div className="vehicle-detail-grid">
                  <div className="detail-image-section">
                    {selectedVehicle.images && selectedVehicle.images.length > 0 ? (
                      <>
                        <img 
                          src={selectedVehicle.images[0]} 
                          alt={selectedVehicle.title} 
                        />
                        {selectedVehicle.images.length > 1 && (
                          <div className="detail-thumbnails">
                            {selectedVehicle.images.slice(1, 5).map((img, idx) => (
                              <img key={idx} src={img} alt={`Thumbnail ${idx + 1}`} />
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{ 
                        height: 200, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        background: '#0f172a',
                        borderRadius: '12px',
                        fontSize: '4rem',
                        color: '#334155'
                      }}>
                        {getTypeEmoji(selectedVehicle.type)}
                      </div>
                    )}
                  </div>

                  <div className="detail-info">
                    <h3 className="vehicle-title">{selectedVehicle.title}</h3>
                    <div className="vehicle-price">₹{selectedVehicle.price?.toLocaleString('en-IN')}</div>
                    
                    <div className="detail-meta">
                      <div className="detail-meta-item">
                        <span className="label">Type</span>
                        <span className="value">{getTypeEmoji(selectedVehicle.type)} {selectedVehicle.type}</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="label">Year</span>
                        <span className="value">{selectedVehicle.year || 'N/A'}</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="label">Mileage</span>
                        <span className="value">{selectedVehicle.mileage || '0'} km</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="label">Location</span>
                        <span className="value">{selectedVehicle.location || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="detail-owner">
                      <div className="detail-owner-avatar">
                        {selectedVehicle.userId?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div className="detail-owner-info">
                        <div className="name">{selectedVehicle.userId?.name || 'Unknown'}</div>
                        <div className="email">{selectedVehicle.userId?.email || 'No email'}</div>
                      </div>
                    </div>

                    <div className="vehicle-description">
                      <strong style={{ color: '#e2e8f0' }}>Description:</strong>
                      <p>{selectedVehicle.description || 'No description provided'}</p>
                    </div>

                    {selectedVehicle.status === 'rejected' && selectedVehicle.rejectionReason && (
                      <div style={{ 
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        borderRadius: '8px',
                        border: '1px solid rgba(239, 68, 68, 0.2)'
                      }}>
                        <strong style={{ color: '#ef4444' }}>Rejection Reason:</strong>
                        <p style={{ color: '#94a3b8', marginTop: '0.3rem' }}>{selectedVehicle.rejectionReason}</p>
                      </div>
                    )}

                    {selectedVehicle.status === 'pending' && (
                      <div className="rejection-input">
                        <label>Rejection Reason (if rejecting)</label>
                        <textarea
                          placeholder="Enter reason for rejection..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {selectedVehicle.status === 'pending' && (
                  <div className="modal-actions">
                    <button 
                      className="btn-approve"
                      onClick={() => handleApprove(selectedVehicle._id)}
                    >
                      <FaCheck /> Approve Vehicle
                    </button>
                    <button 
                      className="btn-reject"
                      onClick={() => handleReject(selectedVehicle._id)}
                    >
                      <FaTimes /> Reject Vehicle
                    </button>
                    <button 
                      className="btn-close-modal"
                      onClick={() => setShowModal(false)}
                    >
                      Close
                    </button>
                  </div>
                )}

                {selectedVehicle.status !== 'pending' && (
                  <div className="modal-actions">
                    <button 
                      className="btn-close-modal"
                      onClick={() => setShowModal(false)}
                      style={{ width: '100%' }}
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
