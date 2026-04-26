import React, { useState } from 'react';
import PurchaseForm from '../../components/PurchaseForm';
import PurchaseList from '../../components/PurchaseList';

const Purchase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'form' | 'list'>('form');

  return (
    <div className="space-y-6">
      <div>
        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {activeTab === 'form' && <PurchaseForm />}
          {activeTab === 'list' && <PurchaseList />}
        </div>
      </div>
    </div>
  );
};

export default Purchase;