import React, { useEffect, useState } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";

export default function FeedbackList() {
  const [users, setUsers] = useState([]);

  // 🔹 Fetch feedback counts depuis backend
  const fetchUsers = async () => {
    try {
      const res = await api.get("/chatbot/feedback/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="p-5">
      <h2 className="text-xl font-bold mb-4">Feedback List</h2>

      <DataGrid
        rows={users}
        getRowId={(row) => row.userId}
        columns={[
          { field: "userId", headerName: "ID", width: 70 },
          { field: "fullName", headerName: "Name", width: 150 },
          { field: "email", headerName: "Email", width: 230 },
          { field: "role", headerName: "Role", width: 150 },
          { field: "like", headerName: "Likes", width: 120 },
          { field: "dislike", headerName: "Dislikes", width: 120 },
        ]}
        pageSize={10}
        rowsPerPageOptions={[10]}
      />
    </div>
  );
}
