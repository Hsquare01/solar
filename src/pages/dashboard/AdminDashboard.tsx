import { useEffect, useState } from "react";
import api from "../../lib/api";

type Query = {
  _id: string;
  name: string;
  phone: string;
  email: string;
  projectType: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function AdminDashboard() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const res = await api.get("/queries"); // ✅ your GET API
      setQueries(res.data.data);
    } catch (err) {
      console.error("Error fetching queries");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      
      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* STATS */}
      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Total Queries</h3>
          <p className="text-2xl font-bold mt-2">{queries.length}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">New Leads</h3>
          <p className="text-2xl font-bold mt-2">
            {queries.filter(q => q.status === "new").length}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Converted</h3>
          <p className="text-2xl font-bold mt-2">
            {queries.filter(q => q.status === "converted").length}
          </p>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow p-6 overflow-x-auto">
        <h2 className="text-xl font-semibold mb-4">All Queries</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b">
                <th className="py-2">Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Project</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {queries.map((q) => (
                <tr key={q._id} className="border-b hover:bg-gray-50">
                  <td className="py-2">{q.name}</td>
                  <td>{q.phone}</td>
                  <td>{q.email}</td>
                  <td>{q.projectType}</td>

                  {/* STATUS */}
                  <td>
                    <span
                      className={`px-2 py-1 text-sm rounded 
                        ${q.status === "new" && "bg-yellow-100 text-yellow-700"}
                        ${q.status === "contacted" && "bg-blue-100 text-blue-700"}
                        ${q.status === "converted" && "bg-green-100 text-green-700"}
                      `}
                    >
                      {q.status}
                    </span>
                  </td>

                  <td>
                    {new Date(q.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}