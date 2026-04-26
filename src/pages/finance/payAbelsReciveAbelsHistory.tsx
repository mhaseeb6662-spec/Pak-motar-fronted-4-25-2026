import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../config/api";
import { usePersonById } from "../../hooks/person";

// Type for each credit history item
interface CreditHistoryItem {
  _id: string;
  takingCredit: number;
  givingCredit: number;
  description: string;
  balanceAmount: number;
  createdAt: string;
}

const CreditHistoryPage: React.FC = () => {
  const { personId } = useParams<{ personId: string }>();

  const [history, setHistory] = useState<CreditHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const {
    data: personData,
    isLoading: personLoading,
    error: personError,
  } = usePersonById(personId ?? "");

  // Fetch credit history
  useEffect(() => {
    if (!personId) return;
    fetchCreditHistory();
  }, [personId]);

  const fetchCreditHistory = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User not logged in");
      return;
    }
    try {
      setLoading(true);
      const res = await api.get("/api/persons/credit-history", {
        params: { userId, personId },
      });
      setHistory(res.data.data.history || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load credit history");
    } finally {
      setLoading(false);
    }
  };

  if (loading || personLoading) return <p style={styles.center}>Loading...</p>;
  if (error || personError) return <p style={styles.error}>{error || personError?.message}</p>;

  const person = personData?.data;

  return (
    <div style={styles.container}>
      {/* 👤 Person Details Card */}
      {person && (
        <div style={styles.personCard}>
          <h2 style={{ marginBottom: "10px" }}>{person.name}</h2>
          <div style={styles.personInfo}>
            <div><strong>Phone:</strong> {person.phone1}</div>
            <div><strong>CNIC:</strong> {person.cnic}</div>
            <div><strong>Status:</strong> {person.status}</div>
            <div><strong>Current Credit:</strong> { person.status !== 'Receivable' ? person.takingCredit : person.givingCredit}</div>
          </div>
        </div>
      )}

      {/* Credit History Table */}
      {history.length === 0 ? (
        <p style={styles.center}>No records found</p>
      ) : (
        <div style={styles.table}>
          <div style={{ ...styles.row, ...styles.headerRow }} className="w-fit md:w-full">
            <span className="min-w-[150px]">Date & Time</span>
            <span className="min-w-[150px]">Description</span>
            <span className="min-w-[150px]">Received</span>
            <span className="min-w-[150px]">Paid</span>
          </div>

          {history.map((item) => (
            <div key={item._id} style={styles.row} className="w-fit md:w-full">
              <span className="min-w-[150px]">
                {new Date(item.createdAt).toLocaleDateString()}{" "}
                {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span className="min-w-[150px]">{item.description || "-"}</span>
              <span className="min-w-[150px]" style={{ color: "green" }}>
                {item.takingCredit > 0 ? item.takingCredit : "-"}
              </span>
              <span className="min-w-[150px]" style={{ color: "red" }}>
                {item.givingCredit > 0 ? item.givingCredit : "-"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: "20px",
    maxWidth: "1000px",
    margin: "0 auto",
    fontFamily: "Arial, sans-serif",
  },
  personCard: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "15px 20px",
    marginBottom: "20px",
    backgroundColor: "#f9f9f9",
  },
  personInfo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "10px",
    fontSize: "14px",
  },
  heading: {
    marginBottom: "20px",
    fontSize: "22px",
    fontWeight: 600,
  },
  table: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    overflow: "auto",
    maxHeight: '500px'
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1.5fr 2fr 1fr 1fr",
    padding: "12px",
    borderBottom: "1px solid #eee",
    alignItems: "center",
    fontSize: "14px",
  },
  headerRow: {
    backgroundColor: "#f7f7f7",
    fontWeight: 600,
  },
  center: {
    textAlign: "center",
    marginTop: "40px",
  },
  error: {
    color: "red",
    textAlign: "center",
    marginTop: "40px",
  },
};

export default CreditHistoryPage;
