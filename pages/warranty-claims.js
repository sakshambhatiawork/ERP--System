import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Search, Plus, AlertCircle, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function WarrantyClaims() {
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [stats, setStats] = useState(null);
  const [searchSerial, setSearchSerial] = useState('');
  const [foundSerial, setFoundSerial] = useState(null);
  const [claimForm, setClaimForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    issueType: 'defective',
    issueDescription: '',
    priority: 'medium',
  });

  useEffect(() => {
    fetchClaims();
    fetchStats();
  }, []);

  useEffect(() => {
    filterClaims();
  }, [claims, searchTerm, statusFilter]);

  const fetchClaims = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/warranty-claims');
      const data = await response.json();
      if (data.success) {
        setClaims(data.data);
      }
    } catch (error) {
      console.error('Error fetching claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/warranty-claims/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const filterClaims = () => {
    let filtered = claims;

    if (searchTerm) {
      filtered = filtered.filter(
        (claim) =>
          claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          claim.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          claim.customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((claim) => claim.status === statusFilter);
    }

    setFilteredClaims(filtered);
  };

  const getStatusBadge = (status) => {
    const config = {
      submitted: { color: 'bg-blue-100 text-blue-800', icon: Clock, text: 'Submitted' },
      under_review: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, text: 'Under Review' },
      approved: { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800', icon: XCircle, text: 'Rejected' },
      in_repair: { color: 'bg-orange-100 text-orange-800', icon: Clock, text: 'In Repair' },
      repaired: { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'Repaired' },
      replaced: { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'Replaced' },
      refunded: { color: 'bg-purple-100 text-purple-800', icon: CheckCircle, text: 'Refunded' },
      closed: { color: 'bg-gray-100 text-gray-800', icon: CheckCircle, text: 'Closed' },
    };

    const statusConfig = config[status] || config.submitted;
    const Icon = statusConfig.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
        <Icon size={14} />
        {statusConfig.text}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800',
    };

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colors[priority]}`}>
        {priority.toUpperCase()}
      </span>
    );
  };

  const handleViewDetails = async (claim) => {
    try {
      const response = await fetch(`http://localhost:5000/api/warranty-claims/${claim._id}`);
      const data = await response.json();
      if (data.success) {
        setSelectedClaim(data.data);
      }
    } catch (error) {
      console.error('Error fetching claim details:', error);
    }
  };

  const handleUpdateStatus = async (claimId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/warranty-claims/${claimId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus,
          performedBy: 'Admin',
          notes: `Status changed to ${newStatus}`
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchClaims();
        fetchStats();
        setSelectedClaim(null);
        alert('Status updated successfully!');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-semibold text-gray-800">Warranty Claims</h1>
                <p className="text-gray-600 text-sm mt-1">Manage warranty claims and resolutions</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-5 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-sm text-gray-600">Total Claims</div>
                <div className="text-2xl font-bold text-gray-900">{stats.totalClaims}</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-sm text-gray-600">Active</div>
                <div className="text-2xl font-bold text-blue-600">{stats.activeClaims}</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-sm text-gray-600">Approved</div>
                <div className="text-2xl font-bold text-green-600">{stats.approvedClaims}</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-sm text-gray-600">Completed</div>
                <div className="text-2xl font-bold text-purple-600">{stats.completedClaims}</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="text-sm text-gray-600">Avg Resolution</div>
                <div className="text-2xl font-bold text-gray-900">{stats.avgResolutionDays}d</div>
              </div>
            </div>
          )}

          {/* Create Claim Button and Filters */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="flex gap-4 items-center justify-between mb-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus size={20} />
                Create Warranty Claim
              </button>
            </div>
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by claim number, customer name, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="in_repair">In Repair</option>
                <option value="repaired">Repaired</option>
                <option value="replaced">Replaced</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Claims Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Claim #</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Serial / Product</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                        Loading claims...
                      </td>
                    </tr>
                  ) : filteredClaims.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                        No warranty claims found
                      </td>
                    </tr>
                  ) : (
                    filteredClaims.map((claim) => (
                      <tr key={claim._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-blue-600">{claim.claimNumber}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="font-medium text-gray-900">{claim.serialNumber?.serialNumber}</div>
                          <div className="text-xs text-gray-500">{claim.product?.name}</div>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="font-medium text-gray-900">{claim.customer.name}</div>
                          <div className="text-xs text-gray-500">{claim.customer.email}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          <div className="max-w-[200px] truncate" title={claim.issueDescription}>
                            {claim.issueType.replace(/_/g, ' ').toUpperCase()}
                          </div>
                        </td>
                        <td className="px-4 py-3">{getPriorityBadge(claim.priority)}</td>
                        <td className="px-4 py-3">{getStatusBadge(claim.status)}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleViewDetails(claim)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Claim Details Modal */}
          {selectedClaim && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedClaim.claimNumber}</h2>
                    <p className="text-gray-600">Warranty Claim Details</p>
                  </div>
                  <button
                    onClick={() => setSelectedClaim(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Claim Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedClaim.status)}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Priority</label>
                      <div className="mt-1">{getPriorityBadge(selectedClaim.priority)}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Product</label>
                      <p className="text-lg">{selectedClaim.product?.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Serial Number</label>
                      <p className="text-lg font-mono">{selectedClaim.serialNumber?.serialNumber}</p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Customer Information</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Name:</span> <span className="font-medium">{selectedClaim.customer.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Email:</span> <span className="font-medium">{selectedClaim.customer.email}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Phone:</span> <span className="font-medium">{selectedClaim.customer.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Issue Details */}
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2">Issue Description</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded">{selectedClaim.issueDescription}</p>
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Type:</span> {selectedClaim.issueType}
                    </div>
                  </div>

                  {/* Resolution */}
                  {selectedClaim.resolution !== 'none' && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-2">Resolution</h3>
                      <p className="text-sm text-gray-700">{selectedClaim.resolutionDetails || 'No details provided'}</p>
                      <div className="mt-2 text-sm">
                        <span className="font-medium">Type:</span> {selectedClaim.resolution}
                      </div>
                    </div>
                  )}

                  {/* Timeline */}
                  {selectedClaim.timeline && selectedClaim.timeline.length > 0 && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-3">Timeline</h3>
                      <div className="space-y-2">
                        {selectedClaim.timeline.map((event, index) => (
                          <div key={index} className="flex gap-3 text-sm">
                            <div className="text-gray-500 min-w-[140px]">
                              {new Date(event.date).toLocaleString()}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">{event.action}</p>
                              {event.notes && <p className="text-gray-600">{event.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="border-t pt-4 flex gap-3">
                    {selectedClaim.status === 'submitted' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(selectedClaim._id, 'under_review')}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Move to Review
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(selectedClaim._id, 'rejected')}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {selectedClaim.status === 'under_review' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(selectedClaim._id, 'approved')}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(selectedClaim._id, 'rejected')}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {selectedClaim.status === 'approved' && (
                      <button
                        onClick={() => handleUpdateStatus(selectedClaim._id, 'in_repair')}
                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                      >
                        Start Repair
                      </button>
                    )}
                    {selectedClaim.status === 'in_repair' && (
                      <button
                        onClick={() => handleUpdateStatus(selectedClaim._id, 'repaired')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Mark as Repaired
                      </button>
                    )}
                    {(selectedClaim.status === 'repaired' || selectedClaim.status === 'replaced') && (
                      <button
                        onClick={() => handleUpdateStatus(selectedClaim._id, 'closed')}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                      >
                        Close Claim
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Create Warranty Claim Modal */}
          {showCreateModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">Create Warranty Claim</h2>
                  <button
                    onClick={() => {
                      setShowCreateModal(false);
                      setFoundSerial(null);
                      setSearchSerial('');
                      setClaimForm({
                        customerName: '',
                        customerEmail: '',
                        customerPhone: '',
                        customerAddress: '',
                        issueType: 'defective',
                        issueDescription: '',
                        priority: 'medium',
                      });
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Step 1: Search Serial Number */}
                  {!foundSerial && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Serial Number <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={searchSerial}
                          onChange={(e) => setSearchSerial(e.target.value.toUpperCase())}
                          placeholder="Enter serial number or IMEI"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!searchSerial) return;
                            try {
                              const response = await fetch(
                                `http://localhost:5000/api/serial-numbers/search/${searchSerial}`
                              );
                              const data = await response.json();
                              if (data.success) {
                                setFoundSerial(data.data.serialNumber);
                                // Pre-fill customer info if available
                                if (data.data.serialNumber.customer) {
                                  setClaimForm(prev => ({
                                    ...prev,
                                    customerName: data.data.serialNumber.customer.name || '',
                                    customerEmail: data.data.serialNumber.customer.email || '',
                                    customerPhone: data.data.serialNumber.customer.phone || '',
                                  }));
                                }
                              } else {
                                alert('Serial number not found');
                              }
                            } catch (error) {
                              alert('Error searching serial number');
                            }
                          }}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          <Search size={20} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Show Serial Info and Claim Form */}
                  {foundSerial && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          const response = await fetch('http://localhost:5000/api/warranty-claims', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              serialNumberId: foundSerial._id,
                              customer: {
                                name: claimForm.customerName,
                                email: claimForm.customerEmail,
                                phone: claimForm.customerPhone,
                                address: claimForm.customerAddress,
                              },
                              issueType: claimForm.issueType,
                              issueDescription: claimForm.issueDescription,
                              priority: claimForm.priority,
                            }),
                          });

                          const data = await response.json();
                          if (data.success) {
                            alert(`Warranty claim ${data.data.claimNumber} created successfully!`);
                            setShowCreateModal(false);
                            setFoundSerial(null);
                            setSearchSerial('');
                            fetchClaims();
                            fetchStats();
                          } else {
                            alert(data.message || 'Failed to create claim');
                          }
                        } catch (error) {
                          console.error('Error creating claim:', error);
                          alert('Error creating claim');
                        }
                      }}
                      className="space-y-4"
                    >
                      {/* Serial Info Display */}
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-semibold mb-2">Serial Number Information</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><span className="text-gray-600">Serial:</span> <span className="font-medium">{foundSerial.serialNumber}</span></div>
                          <div><span className="text-gray-600">Product:</span> <span className="font-medium">{foundSerial.product?.name}</span></div>
                          <div><span className="text-gray-600">IMEI:</span> <span className="font-medium">{foundSerial.imei || 'N/A'}</span></div>
                          <div><span className="text-gray-600">Warranty:</span> <span className="font-medium">{foundSerial.warrantyDaysRemaining} days remaining</span></div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFoundSerial(null)}
                          className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                        >
                          Search different serial number
                        </button>
                      </div>

                      {/* Customer Information */}
                      <div>
                        <h3 className="font-semibold mb-3">Customer Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={claimForm.customerName}
                              onChange={(e) => setClaimForm({ ...claimForm, customerName: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Email <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="email"
                              required
                              value={claimForm.customerEmail}
                              onChange={(e) => setClaimForm({ ...claimForm, customerEmail: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Phone <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="tel"
                              required
                              value={claimForm.customerPhone}
                              onChange={(e) => setClaimForm({ ...claimForm, customerPhone: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Address
                            </label>
                            <input
                              type="text"
                              value={claimForm.customerAddress}
                              onChange={(e) => setClaimForm({ ...claimForm, customerAddress: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Issue Details */}
                      <div>
                        <h3 className="font-semibold mb-3">Issue Details</h3>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Issue Type <span className="text-red-500">*</span>
                            </label>
                            <select
                              required
                              value={claimForm.issueType}
                              onChange={(e) => setClaimForm({ ...claimForm, issueType: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="defective">Defective</option>
                              <option value="malfunction">Malfunction</option>
                              <option value="damaged">Damaged</option>
                              <option value="not_working">Not Working</option>
                              <option value="performance_issue">Performance Issue</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Priority <span className="text-red-500">*</span>
                            </label>
                            <select
                              required
                              value={claimForm.priority}
                              onChange={(e) => setClaimForm({ ...claimForm, priority: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                              <option value="critical">Critical</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Issue Description <span className="text-red-500">*</span>
                          </label>
                          <textarea
                            required
                            rows="4"
                            value={claimForm.issueDescription}
                            onChange={(e) => setClaimForm({ ...claimForm, issueDescription: e.target.value })}
                            placeholder="Please describe the issue in detail..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCreateModal(false);
                            setFoundSerial(null);
                            setSearchSerial('');
                          }}
                          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Create Claim
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
