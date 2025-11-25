import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  TrendingUp,
  User,
  Mail,
  Phone,
  MapPin,
  LogOut,
  Settings,
  X,
  FileText,
  ShoppingBag
} from 'lucide-react';
import { useRouter } from 'next/router';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const Sidebar = () => {
  const router = useRouter();
  const currentPath = router.pathname;
  const [showProfile, setShowProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'Admin User',
    role: 'admin',
    email: 'admin@erp.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA'
  });
  const [originalData, setOriginalData] = useState({});

  // Load profile from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setProfileData(profile);
      setOriginalData(profile);
    }
  }, []);

  const ArrowRightLeft = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );

  const Hash = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
    </svg>
  );

  const ShieldCheck = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Package, label: 'Inventory', path: '/products' },
    { icon: ShoppingCart, label: 'Sales', path: '/sales' },
    { icon: FileText, label: 'Quotations', path: '/quotations' },
    { icon: ShoppingBag, label: 'Purchase Orders', path: '/purchase-orders' },
    { icon: User, label: 'Suppliers', path: '/suppliers' },
    { icon: MapPin, label: 'Locations', path: '/locations' },
    { icon: ArrowRightLeft, label: 'Transfers', path: '/transfers' },
    { icon: TrendingUp, label: 'Reports', path: '/reports' },
    { icon: Hash, label: 'Serial Numbers', path: '/serial-numbers' },
    { icon: ShieldCheck, label: 'Warranty Claims', path: '/warranty-claims' },
  ];

  const handleNavigation = (path) => {
    router.push(path);
  };

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem('authToken');

      if (!token) {
        alert('Session expired. Please login again.');
        router.push('/');
        return;
      }

      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileData.name,
          phone: profileData.phone,
          location: profileData.location,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Failed to update profile');
        return;
      }

      // Update localStorage with new data
      const updatedProfile = {
        name: data.data.name,
        role: data.data.role,
        email: data.data.email,
        phone: data.data.phone,
        location: data.data.location,
      };

      localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      setProfileData(updatedProfile);
      setOriginalData(updatedProfile);
      setIsEditing(false);

      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile. Please try again.');
      console.error('Profile update error:', error);
    }
  };

  const handleCancelEdit = () => {
    setProfileData(originalData);
    setIsEditing(false);
  };

  return (
    <>
      {/* Logo - Above Sidebar */}
      <div className="fixed top-0 left-0 z-20 bg-white px-6 py-6 w-64 flex items-center gap-3">
        <div className="bg-white p-2.5 rounded-xl">
          <div className="grid grid-cols-2 gap-1">
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
          </div>
        </div>
        <h1 className="text-lg font-bold text-gray-900">ERP System</h1>
      </div>

      <div className="w-64 bg-black fixed left-0 flex flex-col" style={{ top: '88px', height: 'calc(100vh - 88px)', borderTopRightRadius: '48px' }}>
        {/* Navigation Menu */}
        <nav className="flex-1 px-4 pt-8 overflow-y-auto">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <button
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all mb-2 ${isActive
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-gray-300 hover:bg-gray-900'
                  }`}
              >
                <Icon className="w-5 h-5" strokeWidth={2.5} />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Profile Section at Bottom */}
        <div className="p-4 border-t border-gray-900">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-900 transition-all group"
          >
            <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white font-semibold border-2 border-gray-700">
              {profileData.name.charAt(0)}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-white">{profileData.name}</p>
              <p className="text-xs text-gray-400">{profileData.role}</p>
            </div>
            <User className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
          </button>
        </div>
      </div>

      {/* Profile Sidebar Overlay */}
      {showProfile && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-30 z-40 transition-opacity"
            onClick={() => setShowProfile(false)}
          />

          {/* Profile Panel */}
          <div className="fixed left-64 top-0 h-full w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto">
            {/* Profile Header */}
            <div className="bg-gradient-to-br from-gray-900 to-black p-6 relative">
              <button
                onClick={() => { setShowProfile(false); setIsEditing(false); }}
                className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>

              <div className="text-center pt-4">
                <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3 shadow-lg border-4 border-gray-700">
                  {profileData.name.charAt(0)}
                </div>
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => handleProfileChange('name', e.target.value)}
                      className="text-xl font-bold text-white bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-center w-full border border-white/20 focus:outline-none focus:border-white/40 placeholder-gray-400"
                      placeholder="Full Name"
                    />
                    <p className="text-sm text-gray-300 capitalize">{profileData.role}</p>
                  </div>
                ) : (
                  <>
                    <h3 className="text-xl font-bold text-white">{profileData.name}</h3>
                    <p className="text-gray-300 text-sm mt-1 capitalize">{profileData.role}</p>
                  </>
                )}
              </div>
            </div>

            {/* Profile Details */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-800">Profile Information</h4>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              {/* Email */}
              <div className={`flex items-center gap-3 p-4 rounded-xl transition-all bg-gray-50`}>
                <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 mb-1">Email</p>
                  <p className="text-sm font-medium text-gray-800">{profileData.email}</p>
                  <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                </div>
              </div>

              {/* Phone */}
              <div className={`flex items-center gap-3 p-4 rounded-xl transition-all ${isEditing ? 'bg-gray-50 border-2 border-blue-200 shadow-sm' : 'bg-gray-50'}`}>
                <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 mb-1">Phone</p>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => handleProfileChange('phone', e.target.value)}
                      className="text-sm font-medium text-gray-800 w-full border-0 outline-none bg-transparent focus:text-blue-600"
                      placeholder="+1 234 567 8900"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-800">{profileData.phone}</p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className={`flex items-center gap-3 p-4 rounded-xl transition-all ${isEditing ? 'bg-gray-50 border-2 border-blue-200 shadow-sm' : 'bg-gray-50'}`}>
                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 mb-1">Location</p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profileData.location}
                      onChange={(e) => handleProfileChange('location', e.target.value)}
                      className="text-sm font-medium text-gray-800 w-full border-0 outline-none bg-transparent focus:text-blue-600"
                      placeholder="City, Country"
                    />
                  ) : (
                    <p className="text-sm font-medium text-gray-800">{profileData.location}</p>
                  )}
                </div>
              </div>

              {/* Save/Cancel Buttons (shown when editing) */}
              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleCancelEdit}
                    className="flex-1 px-4 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200 bg-white space-y-2">
              <button className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left">
                <Settings className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-800">Settings</span>
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('isLoggedIn');
                  localStorage.removeItem('userProfile');
                  localStorage.removeItem('authToken');
                  localStorage.removeItem('userEmail');
                  router.push('/');
                }}
                className="w-full flex items-center gap-3 p-3 hover:bg-red-50 rounded-lg transition-colors text-left"
              >
                <LogOut className="w-5 h-5 text-red-600" />
                <span className="text-sm font-medium text-red-600">Logout</span>
              </button>
            </div>
          </div>
        </>
      )
      }
    </>
  );
};

export default Sidebar;
