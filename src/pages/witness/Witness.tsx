import { useState, useEffect } from "react";
import Table from "../../components/Table";
import { toastSuccess, toastError } from "../../utils/toast";

interface Witness {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
}

const STORAGE_KEY = "pak_motors_witnesses";

export default function Witness() {
  const [witnesses, setWitnesses] = useState<Witness[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load witnesses from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setWitnesses(parsed);
      } else {
        // Initialize with some sample data to make it look dynamic
        const sampleWitnesses: Witness[] = [
          {
            id: "1",
            name: "Ahmed Ali",
            phone: "+92 300 1234567",
            address: "Lahore, Pakistan",
            createdAt: new Date().toISOString(),
          },
          {
            id: "2",
            name: "Muhammad Hassan",
            phone: "+92 301 2345678",
            address: "Karachi, Pakistan",
            createdAt: new Date().toISOString(),
          },
        ];
        setWitnesses(sampleWitnesses);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleWitnesses));
      }
    } catch (error) {
      console.error("Error loading witnesses:", error);
      toastError("Failed to load witnesses");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save witnesses to localStorage whenever they change
  useEffect(() => {
    if (witnesses.length > 0 || isLoading === false) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(witnesses));
      } catch (error) {
        console.error("Error saving witnesses:", error);
      }
    }
  }, [witnesses, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toastError("Name is required");
      return;
    }

    setIsSubmitting(true);

    // Simulate API call delay for dynamic feel
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      const newWitness: Witness = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        createdAt: new Date().toISOString(),
      };

      setWitnesses((prev) => [newWitness, ...prev]);
      setFormData({ name: "", phone: "", address: "" });
      toastSuccess("Witness added successfully!");
    } catch (error) {
      toastError("Failed to add witness");
      console.error("Error adding witness:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this witness?")) {
      setWitnesses((prev) => prev.filter((w) => w.id !== id));
      toastSuccess("Witness deleted successfully");
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Witness Form */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">👤</span>
          <h2 className="text-xl font-semibold">Add New Witness</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Enter witness name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="text"
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Enter address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Adding...
                </>
              ) : (
                <>
                  <span>+</span>
                  Add Witness
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Witnesses Table */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📋</span>
            <h2 className="text-xl font-semibold">Witness Records</h2>
            <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
              {witnesses.length}
            </span>
          </div>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-2 text-gray-600">
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Loading witnesses...
            </div>
          </div>
        ) : witnesses.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-2">No witnesses found</p>
            <p className="text-sm">
              Add your first witness using the form above
            </p>
          </div>
        ) : (
          <Table
            columns={[
              {
                key: "name",
                header: "Name",
                render: (row: Witness) => (
                  <div className="font-medium text-gray-900">{row.name}</div>
                ),
              },
              {
                key: "phone",
                header: "Phone",
                render: (row: Witness) => (
                  <div className="text-gray-700">
                    {row.phone || <span className="text-gray-400">-</span>}
                  </div>
                ),
              },
              {
                key: "address",
                header: "Address",
                render: (row: Witness) => (
                  <div className="text-gray-700">
                    {row.address || <span className="text-gray-400">-</span>}
                  </div>
                ),
              },
              {
                key: "createdAt",
                header: "Created Date",
                render: (row: Witness) => {
                  if (!row.createdAt) return "-";
                  const date = new Date(row.createdAt);
                  return (
                    <div className="text-gray-600">
                      {date.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  );
                },
              },
              {
                key: "actions",
                header: "Actions",
                render: (row: Witness) => (
                  <button
                    onClick={() => handleDelete(row.id)}
                    className="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors font-medium text-sm"
                    title="Delete witness"
                  >
                    Delete
                  </button>
                ),
              },
            ]}
            data={witnesses}
            emptyText="No witnesses found. Add your first witness above."
          />
        )}
      </div>
    </div>
  );
}

