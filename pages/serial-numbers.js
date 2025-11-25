import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Search, Filter, Plus, Package, AlertCircle, CheckCircle, Clock, Wrench, Trash2 } from 'lucide-react';

export default function SerialNumbers() {
  const [serialNumbers, setSerialNumbers] = useState([]);
  const [filteredSerials, setFilteredSerials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [warrantyFilter, setWarrantyFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSerial, setSelectedSerial] = useState(null);
  const [products, setProducts] = useState([]);
  const [newSerials, setNewSerials] = useState([{ serialNumber: '', imei: '', location: '', purchasePrice: '' }]);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    fetchSerialNumbers();
    fetchProducts();
    fetchLocations();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products?isSerialTracked=true');
      const data = await response.json();
      if (data.success) {
        setProducts(data.data.filter(p => p.isSerialTracked));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/locations');
      const data = await response.json();
      if (data.success) {
        setLocations(data.data);
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  useEffect(() => {
    filterSerialNumbers();
  }, [serialNumbers, searchTerm, statusFilter, warrantyFilter]);

  const fetchSerialNumbers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/serial-numbers');
      const data = await response.json();
      if (data.success) {
        setSerialNumbers(data.data);
      }
    } catch (error) {
      console.error('Error fetching serial numbers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSerialNumbers = () => {
    let filtered = serialNumbers;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (serial) =>
          serial.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          serial.imei?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          serial.product?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((serial) => serial.status === statusFilter);
    }

    // Warranty filter
    if (warrantyFilter !== 'all') {
      filtered = filtered.filter((serial) => serial.warrantyStatus === warrantyFilter);
    }

    setFilteredSerials(filtered);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      in_stock: { color: 'bg-green-100 text-green-800', icon: Package, text: 'In Stock' },
      sold: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle, text: 'Sold' },
      returned: { color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle, text: 'Returned' },
      in_repair: { color: 'bg-orange-100 text-orange-800', icon: Wrench, text: 'In Repair' },
      defective: { color: 'bg-red-100 text-red-800', icon: AlertCircle, text: 'Defective' },
      warranty_claim: { color: 'bg-purple-100 text-purple-800', icon: Clock, text: 'Warranty Claim' },
    };

    const config = statusConfig[status] || statusConfig.in_stock;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon size={14} />
        {config.text}
      </span>
    );
  };

  const getWarrantyBadge = (warrantyStatus, daysRemaining) => {
    const warrantyConfig = {
      active: { color: 'bg-green-100 text-green-800', text: `Active (${daysRemaining}d)` },
      expiring_soon: { color: 'bg-yellow-100 text-yellow-800', text: `Expiring Soon (${daysRemaining}d)` },
      expired: { color: 'bg-red-100 text-red-800', text: 'Expired' },
      no_warranty: { color: 'bg-gray-100 text-gray-800', text: 'No Warranty' },
    };

    const config = warrantyConfig[warrantyStatus] || warrantyConfig.no_warranty;

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const handleViewDetails = async (serial) => {
    try {
      const response = await fetch(`http://localhost:5000/api/serial-numbers/${serial._id}`);
      const data = await response.json();
      if (data.success) {
        setSelectedSerial(data.data);
      }
    } catch (error) {
      console.error('Error fetching serial details:', error);
    }
  };

  const handleDelete = async (serialId, serialNumber) => {
    if (!confirm(`Are you sure you want to delete serial number ${serialNumber}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/serial-numbers/${serialId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (data.success) {
        alert('Serial number deleted successfully!');
        fetchSerialNumbers();
      } else {
        alert(data.message || 'Failed to delete serial number');
      }
    } catch (error) {
      console.error('Error deleting serial number:', error);
      alert('Error deleting serial number');
    }
  };

  const stats = {
    total: serialNumbers.length,
    inStock: serialNumbers.filter((s) => s.status === 'in_stock').length,
    sold: serialNumbers.filter((s) => s.status === 'sold').length,
    inRepair: serialNumbers.filter((s) => s.status === 'in_repair').length,
    expiringWarranties: serialNumbers.filter((s) => s.warrantyStatus === 'expiring_soon').length,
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
                <h1 className="text-3xl font-semibold text-gray-800">Serial Number Tracking</h1>
                <p className="text-gray-600 text-sm mt-1">Track individual items with serial numbers and warranties</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">

          {/* Stats Cards */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-sm text-gray-600">Total Items</div>
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-sm text-gray-600">In Stock</div>
              <div className="text-2xl font-bold text-green-600">{stats.inStock}</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-sm text-gray-600">Sold</div>
              <div className="text-2xl font-bold text-blue-600">{stats.sold}</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-sm text-gray-600">In Repair</div>
              <div className="text-2xl font-bold text-orange-600">{stats.inRepair}</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="text-sm text-gray-600">Expiring Soon</div>
              <div className="text-2xl font-bold text-yellow-600">{stats.expiringWarranties}</div>
            </div>
          </div>

          {/* Filters and Add Button */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="flex gap-4 items-center justify-between mb-4">
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus size={20} />
                Add Serial Numbers
              </button>
            </div>
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by serial number, IMEI, or product..."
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
                <option value="in_stock">In Stock</option>
                <option value="sold">Sold</option>
                <option value="returned">Returned</option>
                <option value="in_repair">In Repair</option>
                <option value="defective">Defective</option>
                <option value="warranty_claim">Warranty Claim</option>
              </select>
              <select
                value={warrantyFilter}
                onChange={(e) => setWarrantyFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Warranties</option>
                <option value="active">Active</option>
                <option value="expiring_soon">Expiring Soon</option>
                <option value="expired">Expired</option>
                <option value="no_warranty">No Warranty</option>
              </select>
            </div>
          </div>

          {/* Serial Numbers Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Serial Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IMEI</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Warranty</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                        Loading serial numbers...
                      </td>
                    </tr>
                  ) : filteredSerials.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                        No serial numbers found
                      </td>
                    </tr>
                  ) : (
                    filteredSerials.map((serial) => (
                      <tr key={serial._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{serial.serialNumber}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div>{serial.product?.name}</div>
                          <div className="text-xs text-gray-500">{serial.product?.sku}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{serial.imei || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{serial.location}</td>
                        <td className="px-6 py-4">{getStatusBadge(serial.status)}</td>
                        <td className="px-6 py-4">
                          {getWarrantyBadge(serial.warrantyStatus, serial.warrantyDaysRemaining)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {serial.customer?.name || '-'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleViewDetails(serial)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              View Details
                            </button>
                            <button
                              onClick={() => handleDelete(serial._id, serial.serialNumber)}
                              className="text-red-600 hover:text-red-800"
                              title="Delete serial number"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details Modal */}
          {selectedSerial && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">Serial Number Details</h2>
                  <button
                    onClick={() => setSelectedSerial(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Serial Number</label>
                      <p className="text-lg font-semibold">{selectedSerial.serialNumber.serialNumber}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedSerial.serialNumber.status)}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Product</label>
                      <p className="text-lg">{selectedSerial.serialNumber.product?.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">IMEI</label>
                      <p className="text-lg">{selectedSerial.serialNumber.imei || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Location</label>
                      <p className="text-lg">{selectedSerial.serialNumber.location}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Warranty Status</label>
                      <div className="mt-1">
                        {getWarrantyBadge(
                          selectedSerial.serialNumber.warrantyStatus,
                          selectedSerial.serialNumber.warrantyDaysRemaining
                        )}
                      </div>
                    </div>
                  </div>

                  {selectedSerial.serialNumber.customer && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-2">Customer Information</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-600">Name:</span> {selectedSerial.serialNumber.customer.name}
                        </div>
                        <div>
                          <span className="text-gray-600">Email:</span> {selectedSerial.serialNumber.customer.email}
                        </div>
                        <div>
                          <span className="text-gray-600">Phone:</span> {selectedSerial.serialNumber.customer.phone}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedSerial.warrantyClaims && selectedSerial.warrantyClaims.length > 0 && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-2">Warranty Claims</h3>
                      <div className="space-y-2">
                        {selectedSerial.warrantyClaims.map((claim) => (
                          <div key={claim._id} className="bg-gray-50 p-3 rounded">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">{claim.claimNumber}</p>
                                <p className="text-sm text-gray-600">{claim.issueDescription}</p>
                              </div>
                              <span className={`px-2 py-1 rounded text-xs ${
                                claim.status === 'closed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {claim.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Add Serial Numbers Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">Add Serial Numbers</h2>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setNewSerials([{ serialNumber: '', imei: '', location: '', purchasePrice: '' }]);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const productId = e.target.product.value;
                    const location = e.target.location.value;

                    if (!productId) {
                      alert('Please select a product');
                      return;
                    }

                    const serialsToCreate = newSerials
                      .filter((s) => s.serialNumber.trim())
                      .map((s) => ({
                        product: productId,
                        serialNumber: s.serialNumber.toUpperCase(),
                        imei: s.imei || undefined,
                        location: location,
                        purchasePrice: parseFloat(s.purchasePrice) || 0,
                      }));

                    if (serialsToCreate.length === 0) {
                      alert('Please enter at least one serial number');
                      return;
                    }

                    try {
                      const response = await fetch('http://localhost:5000/api/serial-numbers', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ serialNumbers: serialsToCreate }),
                      });

                      const data = await response.json();

                      if (data.success) {
                        alert(`Successfully added ${data.count} serial number(s)!`);
                        setShowAddModal(false);
                        setNewSerials([{ serialNumber: '', imei: '', location: '', purchasePrice: '' }]);
                        fetchSerialNumbers();
                      } else {
                        alert(data.message || 'Failed to add serial numbers');
                      }
                    } catch (error) {
                      console.error('Error adding serial numbers:', error);
                      alert('Error adding serial numbers');
                    }
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="product"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Product</option>
                        {products.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.name} ({product.sku})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="location"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Location</option>
                        {locations.map((loc) => (
                          <option key={loc._id} value={loc.name}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-medium text-gray-700">Serial Numbers</label>
                      <button
                        type="button"
                        onClick={() =>
                          setNewSerials([...newSerials, { serialNumber: '', imei: '', location: '', purchasePrice: '' }])
                        }
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        + Add Row
                      </button>
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {newSerials.map((serial, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Serial Number"
                            value={serial.serialNumber}
                            onChange={(e) => {
                              const updated = [...newSerials];
                              updated[index].serialNumber = e.target.value;
                              setNewSerials(updated);
                            }}
                            className="col-span-4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                          />
                          <input
                            type="text"
                            placeholder="IMEI (optional)"
                            value={serial.imei}
                            onChange={(e) => {
                              const updated = [...newSerials];
                              updated[index].imei = e.target.value;
                              setNewSerials(updated);
                            }}
                            className="col-span-4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                          />
                          <input
                            type="number"
                            placeholder="Purchase Price"
                            value={serial.purchasePrice}
                            onChange={(e) => {
                              const updated = [...newSerials];
                              updated[index].purchasePrice = e.target.value;
                              setNewSerials(updated);
                            }}
                            className="col-span-3 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => setNewSerials(newSerials.filter((_, i) => i !== index))}
                            className="col-span-1 text-red-600 hover:text-red-800"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        setNewSerials([{ serialNumber: '', imei: '', location: '', purchasePrice: '' }]);
                      }}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Add Serial Numbers
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
