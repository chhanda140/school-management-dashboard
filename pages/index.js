import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Home() {
  const [schools, setSchools] = useState([]);
  const [newSchool, setNewSchool] = useState({ name: "", location: "", students: "" });
  const [search, setSearch] = useState("");

  // Fetch schools
  const fetchSchools = async () => {
    const res = await fetch("/api/schools");
    const data = await res.json();
    setSchools(data);
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  // Add School
  const handleAddSchool = async () => {
    if (!newSchool.name || !newSchool.location || !newSchool.students) return;

    const res = await fetch("/api/schools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newSchool.name,
        location: newSchool.location,
        students: parseInt(newSchool.students, 10),
      }),
    });

    if (res.ok) {
      setNewSchool({ name: "", location: "", students: "" });
      fetchSchools();
    }
  };

  // Delete School
  const handleDeleteSchool = async (id) => {
    await fetch(`/api/schools?id=${id}`, { method: "DELETE" });
    fetchSchools();
  };

  // Save Edit
  const handleSaveEdit = async (school) => {
    const res = await fetch(`/api/schools?id=${school.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: school.name,
        location: school.location,
        students: parseInt(school.students, 10),
      }),
    });

    if (res.ok) {
      fetchSchools();
    }
  };

  // Filter Schools
  const filteredSchools = schools.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white py-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center">🏫 School Management Dashboard</h1>
      </header>

      {/* Main */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Add School Form */}
        <div className="bg-white shadow-md rounded-2xl p-6 mb-8 max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">➕ Add New School</h2>
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="School Name"
              value={newSchool.name}
              onChange={(e) => setNewSchool({ ...newSchool, name: e.target.value })}
              className="flex-1 px-3 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Location"
              value={newSchool.location}
              onChange={(e) => setNewSchool({ ...newSchool, location: e.target.value })}
              className="flex-1 px-3 py-2 border rounded-lg"
            />
            <input
              type="number"
              placeholder="Students"
              value={newSchool.students}
              onChange={(e) => setNewSchool({ ...newSchool, students: e.target.value })}
              className="flex-1 px-3 py-2 border rounded-lg"
            />
            <button
              onClick={handleAddSchool}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-8">
          <input
            type="text"
            placeholder="🔍 Search by name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg shadow-sm"
          />
        </div>

        {/* School List */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredSchools.length > 0 ? (
            filteredSchools.map((school) => (
              <div
                key={school.id}
                className="bg-white shadow-md rounded-2xl p-6 hover:shadow-xl transition flex flex-col justify-between"
              >
                {school.isEditing ? (
                  <div>
                    <input
                      type="text"
                      value={school.name}
                      onChange={(e) =>
                        setSchools((prev) =>
                          prev.map((s) =>
                            s.id === school.id ? { ...s, name: e.target.value } : s
                          )
                        )
                      }
                      className="w-full px-3 py-2 border rounded-lg mb-2"
                    />
                    <input
                      type="text"
                      value={school.location}
                      onChange={(e) =>
                        setSchools((prev) =>
                          prev.map((s) =>
                            s.id === school.id ? { ...s, location: e.target.value } : s
                          )
                        )
                      }
                      className="w-full px-3 py-2 border rounded-lg mb-2"
                    />
                    <input
                      type="number"
                      value={school.students}
                      onChange={(e) =>
                        setSchools((prev) =>
                          prev.map((s) =>
                            s.id === school.id ? { ...s, students: e.target.value } : s
                          )
                        )
                      }
                      className="w-full px-3 py-2 border rounded-lg mb-2"
                    />

                    <button
                      onClick={() => handleSaveEdit(school)}
                      className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 mr-2"
                    >
                      💾 Save
                    </button>
                    <button
                      onClick={() =>
                        setSchools((prev) =>
                          prev.map((s) =>
                            s.id === school.id ? { ...s, isEditing: false } : s
                          )
                        )
                      }
                      className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
                    >
                      ❌ Cancel
                    </button>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">{school.name}</h2>
                    <p className="text-gray-600">📍 {school.location}</p>
                    <p className="text-gray-600">👩‍🎓 Students: {school.students}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() =>
                          setSchools((prev) =>
                            prev.map((s) =>
                              s.id === school.id ? { ...s, isEditing: true } : s
                            )
                          )
                        }
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteSchool(school.id)}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500">No schools found 🚫</p>
          )}
        </div>

        {/* Chart */}
        <div className="bg-white shadow-md rounded-2xl p-6 mt-10 max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold mb-4 text-center">📊 Students per School</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={schools}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="#3B82F6" name="Number of Students" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-4 text-center mt-10">
        <p>Made with ❤️ using Next.js & Recharts</p>
      </footer>
    </div>
  );
}