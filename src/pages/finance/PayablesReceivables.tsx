import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../../components/Logo";
import { usePersons } from "../../hooks/person";
import api from "../../config/api";

export default function PayablesReceivables() {
  const [modalOpen, setModalOpen] = useState(false);
  const [TakeCreditModal, setTakeCreditModal] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [creditData, setCreditData] = useState({
    personId: '',
    amount: '',
    description: '',
  });
  const {
    data: personsData,
    isLoading,
    error,
    refetch
  } = usePersons({
    page,
    limit,
  });

   const navigate = useNavigate();

  const goToCreditHistory = (personId:string) => {
    navigate(`/credit-history/${personId}`);
  };

  const persons = personsData?.data?.persons || [];
  const pagination = personsData?.data?.pagination || {
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  };

const handleGiveCredit = async (e: { preventDefault: () => void }) => {
  e.preventDefault();

  if (!creditData.personId || !creditData.amount) {
    alert("Please fill all fields");
    return;
  }

   const userId = localStorage.getItem("userId");

  if (!userId) {
    alert("User not logged in");
    return;
  }

  try {
    const response = await api.post("/api/persons/update-credit", {
      personId: creditData.personId,
      amount: Number(creditData.amount),
      description: creditData.description,
      type: !TakeCreditModal ? "GIVE" : "TAKE", // or "TAKE"
      userId: userId, // make sure you have the logged-in user ID
    });

    alert(response.data.message || "Credit given successfully!");
    refetch?.();
    setCreditData({ personId: "", amount: "", description: "" });
    setModalOpen(false);
  } catch (error: any) {
    console.error("Error giving credit:", error);
    alert(
      error.response?.data?.data || 
      error.response?.data?.message || 
      "Error giving credit. Please try again."
    );
  } finally {
  }
};

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-2xl p-6 shadow-lg flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-gray-300">Finance Central</p>
          <h2 className="text-3xl font-bold mt-2">Payables &amp; Receivables</h2>
          <p className="text-sm text-gray-200 mt-1">Monitor obligations and incoming cash at a glance.</p>
        </div>
        <Logo size="md" showText={false} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Manage Payables &amp; Receivables</h3>
            <p className="text-sm text-gray-500">Actionable list that helps you track payments.</p>
          </div>
          <button  onClick={() => {setModalOpen(true),setTakeCreditModal(false)}} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Give Creadit
          </button>
          <button  onClick={() => {setModalOpen(true),setTakeCreditModal(true)}} className="px-4 py-2 rounded-lg border border-gray-200 text-sm bg-red-500 text-white font-medium text-gray-700 hover:bg-red-600">
            Take Creadit
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Persons List</h2>
            <p className="text-gray-600 mt-1">
              Total persons: {pagination.total} | Page {pagination.page} of{" "}
              {pagination.pages}
            </p>
          </div>

          {isLoading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading persons...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-12">
              <p className="text-red-600">
                Error loading persons. Please try again.
              </p>
            </div>
          )}

          {!isLoading && !error && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CNIC
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone 1
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        givingCredit
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        takingCredit
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {persons.map((person) => (
                      <tr
                        key={person._id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {person.name || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {person.cnic || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {person.phone1 || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {person?.status || "N/A"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                          {person.givingCredit || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {person.takingCredit || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button onClick={()=> {goToCreditHistory(person._id)}}
                            className="text-blue-600 hover:text-blue-900 transition-colors"
                            title="View Details"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {(page - 1) * limit + 1} to{" "}
                    {Math.min(page * limit, pagination.total)} of{" "}
                    {pagination.total} results
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(pagination.pages, p + 1))
                      }
                      disabled={page === pagination.pages}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {!isLoading && !error && persons.length === 0 && (
            <div className="text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No persons found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating a new person.
              </p>
            </div>
          )}
        </div>
      </div>
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{!TakeCreditModal ? 'Give Credit':'Take Credit'}</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <form className="space-y-4" onSubmit={handleGiveCredit}>
              <div>
                <label className="text-sm font-medium text-gray-700">Select Person *</label>
                <select
                value={creditData.personId}
                onChange={(e) =>
                  setCreditData({ ...creditData, personId: e.target.value })
                }
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box',
                  backgroundColor: 'white',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
                onBlur={(e) => (e.target.style.borderColor = '#e5e7eb')}
                required
              >
                <option value="">Select a person</option>
                {[...persons]
                  .map((person) => (
                    <option key={person._id} value={person._id}>
                      {person.name} - {person.phone1}
                    </option>
                  ))}
              </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Amount (PKR) *</label>
                <input
                  value={creditData.amount}
                  onChange={(e) =>
                  setCreditData({ ...creditData, amount: e.target.value })}
                  type="text"
                  placeholder="Enter amount (e.g. 1,250,000)"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Desciption *</label>
                <textarea
                  value={creditData.description}
                  onChange={(e) => setCreditData({ ...creditData, description: e.target.value })}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Describe the allocation or reason"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
                >
                 Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

