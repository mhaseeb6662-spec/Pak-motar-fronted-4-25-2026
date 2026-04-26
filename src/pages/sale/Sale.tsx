import React, { useState } from "react";
import SaleForm from "../../components/SaleForm";
import SaleList from "../../components/SaleList";

const Sale: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"form" | "list">("form");

  return (
    <div className="space-y-6">
      <div>
        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {activeTab === "form" && <SaleForm />}
          {activeTab === "list" && <SaleList />}
        </div>
      </div>
    </div>
  );
};

export default Sale;