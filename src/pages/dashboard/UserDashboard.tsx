import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function UserPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-gray-100">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-black text-white flex flex-col p-6">
        <h2 className="text-2xl font-bold text-yellow-400 mb-8">
          Solar Portal
        </h2>

        <nav className="space-y-4">
          <button className="block w-full text-left hover:text-yellow-400">
            Dashboard
          </button>
          <button className="block w-full text-left hover:text-yellow-400">
            My Referrals
          </button>
          <button className="block w-full text-left hover:text-yellow-400">
            Earnings
          </button>
          <button className="block w-full text-left hover:text-yellow-400">
            Profile
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="mt-auto bg-red-500 py-2 rounded-lg hover:bg-red-600"
        >
          Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-6">
        
        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Welcome, {user?.email}</h1>
        </div>

        {/* STATS */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Total Referrals</h3>
            <p className="text-2xl font-bold mt-2">12</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Total Earnings</h3>
            <p className="text-2xl font-bold mt-2">₹25,000</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Pending Leads</h3>
            <p className="text-2xl font-bold mt-2">5</p>
          </div>
        </div>

        {/* REFERRAL LINK */}
        <div className="bg-white p-6 rounded-xl shadow mb-6">
          <h3 className="text-lg font-semibold mb-3">Your Referral Link</h3>

          <div className="flex gap-2">
            <input
              type="text"
              value={`https://yourdomain.com/register?ref=${user?.id}`}
              readOnly
              className="flex-1 px-4 py-2 border rounded-lg"
            />
            <button
              onClick={() =>
                navigator.clipboard.writeText(
                  `https://yourdomain.com/register?ref=${user?.id}`
                )
              }
              className="bg-yellow-400 px-4 py-2 rounded-lg font-semibold"
            >
              Copy
            </button>
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>

          <ul className="space-y-3">
            <li className="border-b pb-2">User A joined using your referral</li>
            <li className="border-b pb-2">₹2000 earned from referral</li>
            <li className="border-b pb-2">User B registered</li>
          </ul>
        </div>

      </main>
    </div>
  );
}