import React, { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ApiTest() {
  const [productsData, setProductsData] = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    testApis();
  }, []);

  const testApis = async () => {
    try {
      // Test Products API
      const productsResponse = await fetch(`${API_URL}/products`);
      const productsJson = await productsResponse.json();
      setProductsData(productsJson);

      // Test Sales API
      const salesResponse = await fetch(`${API_URL}/sales`);
      const salesJson = await salesResponse.json();
      setSalesData(salesJson);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API Test Page</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8">
          {/* Products API Response */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Products API Response</h2>
            <div className="bg-gray-50 p-4 rounded overflow-auto">
              <pre className="text-sm">
                {productsData ? JSON.stringify(productsData, null, 2) : 'Loading...'}
              </pre>
            </div>
            {productsData && (
              <div className="mt-4 p-4 bg-blue-50 rounded">
                <p><strong>Type:</strong> {typeof productsData}</p>
                <p><strong>Is Array:</strong> {Array.isArray(productsData) ? 'Yes' : 'No'}</p>
                {productsData.data && (
                  <>
                    <p><strong>Has 'data' property:</strong> Yes</p>
                    <p><strong>Data is Array:</strong> {Array.isArray(productsData.data) ? 'Yes' : 'No'}</p>
                    <p><strong>Data length:</strong> {productsData.data?.length || 0}</p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Sales API Response */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Sales API Response</h2>
            <div className="bg-gray-50 p-4 rounded overflow-auto">
              <pre className="text-sm">
                {salesData ? JSON.stringify(salesData, null, 2) : 'Loading...'}
              </pre>
            </div>
            {salesData && (
              <div className="mt-4 p-4 bg-blue-50 rounded">
                <p><strong>Type:</strong> {typeof salesData}</p>
                <p><strong>Is Array:</strong> {Array.isArray(salesData) ? 'Yes' : 'No'}</p>
                {salesData.data && (
                  <>
                    <p><strong>Has 'data' property:</strong> Yes</p>
                    <p><strong>Data is Array:</strong> {Array.isArray(salesData.data) ? 'Yes' : 'No'}</p>
                    <p><strong>Data length:</strong> {salesData.data?.length || 0}</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={testApis}
          className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Refresh API Test
        </button>
      </div>
    </div>
  );
}
