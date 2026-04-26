import { useEffect, useState } from "react";
import Table from "../../components/Table";
import { toastError, toastSuccess } from "../../utils/toast";
import { useCompanies, useCreateCompany } from "../../hooks/company";

export default function Companies() {
  const { data, isLoading, error } = useCompanies();
  const createCompany = useCreateCompany();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const companiesRaw = data?.data?.companies || [];
  // Map _id to id for Table component compatibility
  const companies = companiesRaw.map((c: any) => ({ ...c, id: c._id || c.id }));

  // Debug: log the response structure
  if (data) {
    console.log("Companies response:", data);
    console.log("Companies array:", companies);
  }
  if (error) {
    console.error("Companies fetch error:", error);
  }

  useEffect(() => {
    if (error) {
      const anyErr: any = error as any;
      const msg =
        anyErr?.response?.data?.data?.errors?.[0]?.message ||
        anyErr?.response?.data?.errors?.[0]?.message ||
        anyErr?.response?.data?.data?.message ||
        anyErr?.response?.data?.message ||
        anyErr?.message ||
        "Failed to load companies";
      toastError(msg);
    }
  }, [error]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold mb-4">Create Company</h2>
        <form
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const payload = {
                name: name.trim(),
                description: description.trim() || undefined,
              };
              const res = await createCompany.mutateAsync(payload);
              if (res?.success) {
                toastSuccess(res.message || "Company created successfully");
              } else {
                toastError(res?.message || "Failed to create company");
              }
              setName("");
              setDescription("");
            } catch (err: any) {
              const serverMessage =
                err?.response?.data?.data?.errors?.[0]?.message ||
                err?.response?.data?.errors?.[0]?.message ||
                err?.response?.data?.data?.message ||
                err?.response?.data?.message ||
                err?.message ||
                "Failed to create company";
              toastError(serverMessage);
              console.error(
                "Create company failed:",
                err?.response?.data || err
              );
            }
          }}
        >
          <input
            className="p-2 border rounded"
            placeholder="Company name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            className="p-2 border rounded"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button
            type="submit"
            className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
            disabled={createCompany.isPending}
          >
            {createCompany.isPending ? "Creating..." : "Create"}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Companies</h2>
        </div>
        {isLoading ? (
          <div className="text-gray-600">Loading...</div>
        ) : error ? (
          <div className="text-red-500">
            Error loading companies:{" "}
            {error instanceof Error ? error.message : "Unknown error"}
          </div>
        ) : companies.length === 0 ? (
          <div className="text-gray-500">No companies found.</div>
        ) : (
          <Table
            columns={[
              { key: "name", header: "Name" },
              { key: "description", header: "Description" },
              {
                key: "createdAt",
                header: "Created",
                render: (row: any) => {
                  if (!row.createdAt) return "-";
                  return new Date(row.createdAt).toLocaleDateString();
                },
              },
            ]}
            data={companies}
          />
        )}
      </div>
    </div>
  );
}
