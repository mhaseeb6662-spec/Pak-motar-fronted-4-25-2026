import React, { useState } from "react";

export type DynamicField = {
  id: string;
  name: string;
  type: "text" | "checkbox";
  value: string | boolean;
  section?: string;
};

interface DynamicFieldsManagerProps {
  fields: DynamicField[];
  onChange: (fields: DynamicField[]) => void;
  sectionKey: string;
  buttonText?: string;
  modalTitle?: string;
  className?: string;
}

type SavedFieldTemplate = {
  id: string;
  name: string;
  type: "text" | "checkbox";
};

const SAVED_FIELDS_STORAGE_KEY = "purchase-custom-field-templates";

const DynamicFieldsManager: React.FC<DynamicFieldsManagerProps> = ({
  fields,
  onChange,
  sectionKey,
  buttonText = "+ Add Custom Fields",
  modalTitle = "Add Custom Fields",
  className = "",
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFieldType, setNewFieldType] = useState<"text" | "checkbox" | "">("");
  const [newFieldName, setNewFieldName] = useState("");
  const [tempFields, setTempFields] = useState<DynamicField[]>([]);
  const [savedTemplates, setSavedTemplates] = useState<SavedFieldTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const sectionFields = fields.filter((f) => f.section === sectionKey);

  const loadSavedTemplates = () => {
    try {
      const raw = localStorage.getItem(SAVED_FIELDS_STORAGE_KEY);
      if (!raw) {
        setSavedTemplates([]);
        return;
      }
      const parsed = JSON.parse(raw) as SavedFieldTemplate[];
      if (Array.isArray(parsed)) {
        setSavedTemplates(parsed);
      } else {
        setSavedTemplates([]);
      }
    } catch {
      setSavedTemplates([]);
    }
  };

  const saveTemplates = (templates: SavedFieldTemplate[]) => {
    setSavedTemplates(templates);
    localStorage.setItem(SAVED_FIELDS_STORAGE_KEY, JSON.stringify(templates));
  };

  const openModal = () => {
    loadSavedTemplates();
    setIsModalOpen(true);
  };

  const handleAddField = () => {
    if (!newFieldName || !newFieldType) return;

    const newField: DynamicField = {
      id: Date.now().toString(),
      name: newFieldName,
      type: newFieldType,
      value: newFieldType === "checkbox" ? false : "",
      section: sectionKey,
    };

    setTempFields([...tempFields, newField]);
    setNewFieldName("");
    setNewFieldType("");
  };

  const handleAddSelectedTemplate = () => {
    if (!selectedTemplateId) return;
    const selected = savedTemplates.find((t) => t.id === selectedTemplateId);
    if (!selected) return;
    const newField: DynamicField = {
      id: `${Date.now()}-${Math.random()}`,
      name: selected.name,
      type: selected.type,
      value: selected.type === "checkbox" ? false : "",
      section: sectionKey,
    };
    setTempFields((prev) => [...prev, newField]);
    setSelectedTemplateId("");
  };

  const handleRemoveTempField = (id: string) => {
    setTempFields(tempFields.filter((f) => f.id !== id));
  };

  const handleSave = () => {
    if (tempFields.length === 0) return;
    onChange([...fields, ...tempFields]);

    const templatesToSave = tempFields.map((field) => ({
      id: `${field.type}-${field.name.trim().toLowerCase()}`,
      name: field.name,
      type: field.type,
    }));
    const merged = [...savedTemplates];
    templatesToSave.forEach((template) => {
      const exists = merged.some((t) => t.id === template.id);
      if (!exists) merged.push(template);
    });
    saveTemplates(merged);

    setTempFields([]);
    setIsModalOpen(false);
  };

  const handleRemoveField = (id: string) => {
    onChange(fields.filter((f) => f.id !== id));
  };

  const handleFieldValueChange = (id: string, value: string | boolean) => {
    onChange(
      fields.map((f) => (f.id === id ? { ...f, value } : f))
    );
  };

  const handleSubmitWithoutSaving = () => {
    const draftField =
      newFieldName && newFieldType
        ? [
            {
              id: `${Date.now()}-${Math.random()}`,
              name: newFieldName,
              type: newFieldType,
              value: newFieldType === "checkbox" ? false : "",
              section: sectionKey,
            } as DynamicField,
          ]
        : [];
    if (tempFields.length === 0 && draftField.length === 0) {
      closeModal();
      return;
    }
    onChange([...fields, ...tempFields, ...draftField]);
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTempFields([]);
    setNewFieldName("");
    setNewFieldType("");
    setSelectedTemplateId("");
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-sky-600 text-white font-medium rounded-lg shadow-md hover:from-blue-600 hover:to-sky-700 transform hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {buttonText}
      </button>

      {sectionFields.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sectionFields.map((field) => (
            <div
              key={field.id}
              className="group relative bg-white border-2 border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200"
            >
              <button
                type="button"
                onClick={() => handleRemoveField(field.id)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center hover:bg-red-600 shadow-sm"
              >
                ×
              </button>

              {field.type === "checkbox" ? (
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={field.value as boolean}
                      onChange={(e) =>
                        handleFieldValueChange(field.id, e.target.checked)
                      }
                      className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                    />
                  </div>
                  <span className="font-medium text-gray-700">{field.name}</span>
                </label>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {field.name}
                  </label>
                  <input
                    type="text"
                    value={field.value as string}
                    onChange={(e) =>
                      handleFieldValueChange(field.id, e.target.value)
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder={`Enter ${field.name}`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          ></div>
          
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-gradient-to-r from-blue-500 to-sky-600 px-6 py-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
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
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                {modalTitle}
              </h3>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Field Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all duration-200 ${
                      newFieldType === "text"
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="fieldType"
                      value="text"
                      checked={newFieldType === "text"}
                      onChange={() => setNewFieldType("text")}
                      className="sr-only"
                    />
                    <svg
                      className="w-8 h-8 mx-auto mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    <span className="font-medium">Text Input</span>
                  </label>

                  <label
                    className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all duration-200 ${
                      newFieldType === "checkbox"
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="fieldType"
                      value="checkbox"
                      checked={newFieldType === "checkbox"}
                      onChange={() => setNewFieldType("checkbox")}
                      className="sr-only"
                    />
                    <svg
                      className="w-8 h-8 mx-auto mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="font-medium">Checkbox</span>
                  </label>
                </div>
              </div>

              {savedTemplates.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Select Existing Field
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => setSelectedTemplateId(e.target.value)}
                      className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    >
                      <option value="">Select from list</option>
                      {savedTemplates.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name} ({template.type})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddSelectedTemplate}
                      disabled={!selectedTemplateId}
                      className="px-4 py-3 bg-blue-100 text-blue-700 font-semibold rounded-xl hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              {newFieldType && (
                <div className="mb-6 animate-in slide-in-from-top-2 duration-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Field Name
                  </label>
                  <input
                    type="text"
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    placeholder="e.g., Insurance Number"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    onKeyPress={(e) => e.key === "Enter" && handleAddField()}
                  />
                </div>
              )}

              {newFieldType && newFieldName && (
                <button
                  type="button"
                  onClick={handleAddField}
                  className="w-full mb-6 py-3 bg-blue-100 text-blue-700 font-semibold rounded-xl hover:bg-blue-200 transition-colors flex items-center justify-center gap-2"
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
                  Add to List
                </button>
              )}

              {tempFields.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                    Fields to Add ({tempFields.length})
                  </h4>
                  <div className="space-y-2">
                    {tempFields.map((field) => (
                      <div
                        key={field.id}
                        className="flex items-center justify-between bg-gradient-to-r from-gray-50 to-gray-100 p-3 rounded-lg border border-gray-200"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2 py-1 text-xs font-bold rounded ${
                              field.type === "text"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-purple-100 text-purple-700"
                            }`}
                          >
                            {field.type.toUpperCase()}
                          </span>
                          <span className="font-medium text-gray-700">
                            {field.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveTempField(field.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors"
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
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-50 px-6 py-4 flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 py-2.5 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitWithoutSaving}
                className="flex-1 py-2.5 bg-white border-2 border-blue-500 text-blue-600 font-medium rounded-xl hover:bg-blue-50 transition-colors"
              >
                Submit
              </button>
              {tempFields.length > 0 && (
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-500 to-sky-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-sky-700 shadow-md transform hover:scale-[1.02] transition-all"
                >
                  Save {tempFields.length} Field{tempFields.length > 1 ? "s" : ""}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DynamicFieldsManager;