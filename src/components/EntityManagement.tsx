import { useState } from "react";
import { usePersons, useCreatePerson, usePersonById } from "../hooks/person";
import { toastSuccess, toastError } from "../utils/toast";

interface EntityManagementProps {
  mode?: "page" | "popup";
  isOpen?: boolean;
  onClose?: () => void;
}


export default function EntityManagement({ mode = "page", isOpen = false, onClose }: EntityManagementProps) {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(isOpen ?? false);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    cast: "",
    cnic: "",
    phone1: "",
    phone2: "",
    address: "",
    picture: "",
    signature: "",
    fingerprint: "",
  });

  const [, setFileInputs] = useState({
    pictureFile: null as File | null,
    signatureFile: null as File | null,
    fingerprintFile: null as File | null,
  });

  // Fetch persons with pagination and search
  const {
    data: personsData,
    isLoading,
    error,
  } = usePersons({
    page,
    limit,
    search: search || undefined,
  });

  // Fetch selected person details
  const { data: personData } = usePersonById(selectedPersonId);

  const createPersonMutation = useCreatePerson();

  const persons = personsData?.data?.persons || [];
  const pagination = personsData?.data?.pagination || {
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      const file = files[0];
      setFileInputs((prev) => ({
        ...prev,
        [name]: file,
      }));

      // For picture and signature, create a preview URL
      if (name === "pictureFile" || name === "signatureFile") {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData((prev) => ({
            ...prev,
            [name.replace("File", "")]: reader.result as string,
          }));
        };
        reader.readAsDataURL(file);
      } else if (name === "fingerprintFile") {
        // For fingerprint, read as base64
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData((prev) => ({
            ...prev,
            fingerprint: reader.result as string,
          }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Note: In a real application, you would upload files to a server first
      // and get back file paths/URLs. For now, we're using base64 data URLs.
      // You may need to implement a separate file upload endpoint.
      await createPersonMutation.mutateAsync({
        ...formData,
        // Only include fields that have values (all are optional)
        ...(formData.name && { name: formData.name }),
        ...(formData.fatherName && { fatherName: formData.fatherName }),
        ...(formData.cast && { cast: formData.cast }),
        ...(formData.cnic && { cnic: formData.cnic }),
        ...(formData.phone1 && { phone1: formData.phone1 }),
        ...(formData.phone2 && { phone2: formData.phone2 }),
        ...(formData.address && { address: formData.address }),
        ...(formData.picture && { picture: formData.picture }),
        ...(formData.signature && { signature: formData.signature }),
        ...(formData.fingerprint && { fingerprint: formData.fingerprint }),
      });

      toastSuccess("Person created successfully");
      onClose?.()
      setFormData({
        name: "",
        fatherName: "",
        cast: "",
        cnic: "",
        phone1: "",
        phone2: "",
        address: "",
        picture: "",
        signature: "",
        fingerprint: "",
      });
      setFileInputs({
        pictureFile: null,
        signatureFile: null,
        fingerprintFile: null,
      });
      setIsFormOpen(false);
    } catch (error: any) {
      toastError(error?.response?.data?.message || "Failed to create person");
    }
  };

  const handleView = (id: string) => {
    setSelectedPersonId(id);
    setIsViewModalOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormData({
      name: "",
      fatherName: "",
      cast: "",
      cnic: "",
      phone1: "",
      phone2: "",
      address: "",
      picture: "",
      signature: "",
      fingerprint: "",
    });
    setFileInputs({
      pictureFile: null,
      signatureFile: null,
      fingerprintFile: null,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const selectedPerson = personData?.data;

  return (
    <div className="space-y-6 h-full md:h-auto">
      {/* Header */}
      {mode === "page" &&
        <div className="flex justify-between items-center flex-wrap">
          <div className="mb-3 md:mb-0">
            <h1 className="text-3xl font-bold text-gray-900">
              Person Management
            </h1>
            <p className="text-gray-600 mt-2">Manage person enrollment records</p>
          </div>
          <button
            onClick={() => setIsFormOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span>Add Person</span>
          </button>
        </div>
      }

      {/* Search and Filters */}
      {mode === "page" &&
        <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200">
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by name, father name, cast, CNIC, phone, or address..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1); // Reset to first page on search
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      }

      {/* Create Person Form */}
      {isFormOpen && (
        <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Create New Person
            </h2>
            <button
              onClick={() => { handleCloseForm; onClose?.() }}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter person name"
                />
              </div>
              <div>
                <label
                  htmlFor="fatherName"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Father Name
                </label>
                <input
                  type="text"
                  id="fatherName"
                  name="fatherName"
                  value={formData.fatherName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter father name"
                />
              </div>
              <div>
                <label
                  htmlFor="cast"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Cast
                </label>
                <input
                  type="text"
                  id="cast"
                  name="cast"
                  value={formData.cast}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter cast"
                />
              </div>
              <div>
                <label
                  htmlFor="cnic"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  CNIC
                </label>
                <input
                  type="text"
                  id="cnic"
                  name="cnic"
                  value={formData.cnic}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="12345-1234567-1"
                />
              </div>
              <div>
                <label
                  htmlFor="phone1"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Phone 1
                </label>
                <input
                  type="text"
                  id="phone1"
                  name="phone1"
                  value={formData.phone1}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="03001234567"
                />
              </div>
              <div>
                <label
                  htmlFor="phone2"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Phone 2
                </label>
                <input
                  type="text"
                  id="phone2"
                  name="phone2"
                  value={formData.phone2}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="03121234567"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Enter address"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="pictureFile"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Picture
                </label>
                <input
                  type="file"
                  id="pictureFile"
                  name="pictureFile"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
                {formData.picture && (
                  <img
                    src={formData.picture}
                    alt="Preview"
                    className="mt-2 w-20 h-20 object-cover rounded"
                  />
                )}
              </div>
              <div>
                <label
                  htmlFor="signatureFile"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Signature
                </label>
                <input
                  type="file"
                  id="signatureFile"
                  name="signatureFile"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
                {formData.signature && (
                  <img
                    src={formData.signature}
                    alt="Signature Preview"
                    className="mt-2 w-20 h-20 object-cover rounded"
                  />
                )}
              </div>
              <div>
                <label
                  htmlFor="fingerprintFile"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Fingerprint
                </label>
                <input
                  type="file"
                  id="fingerprintFile"
                  name="fingerprintFile"
                  accept="*/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
                {formData.fingerprint && (
                  <p className="mt-2 text-xs text-gray-500">
                    Fingerprint loaded
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => { handleCloseForm; onClose?.() }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createPersonMutation.isPending}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {createPersonMutation.isPending
                  ? "Creating..."
                  : "Create Person"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Person Modal */}
      {isViewModalOpen && selectedPerson && (
        <div className="fixed inset-0 bg-[#121212]/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Person Details
              </h2>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedPersonId(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Name
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.name || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Father Name
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.fatherName || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Cast
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.cast || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    CNIC
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.cnic || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Phone 1
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.phone1 || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Phone 2
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.phone2 || "N/A"}
                  </p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-500">
                    Address
                  </label>
                  <p className="text-gray-900">
                    {selectedPerson.address || "N/A"}
                  </p>
                </div>
                {selectedPerson.picture && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Picture
                    </label>
                    <img
                      src={selectedPerson.picture}
                      alt="Person"
                      className="mt-2 w-32 h-32 object-cover rounded"
                    />
                  </div>
                )}
                {selectedPerson.signature && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Signature
                    </label>
                    <img
                      src={selectedPerson.signature}
                      alt="Signature"
                      className="mt-2 w-32 h-32 object-cover rounded"
                    />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Created At
                  </label>
                  <p className="text-gray-900">
                    {formatDate(selectedPerson.createdAt)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Updated At
                  </label>
                  <p className="text-gray-900">
                    {formatDate(selectedPerson.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persons Table */}
      {mode === "page" &&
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
                        Father Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CNIC
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone 1
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Address
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created At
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
                          {person.fatherName || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {person.cnic || "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {person.phone1 || "N/A"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                          <div className="truncate" title={person.address || ""}>
                            {person.address || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(person.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleView(person._id)}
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
      }
    </div>
  );
}
