import { useEffect, useState } from "react";
import axios from "axios";
import { DataGrid } from "@mui/x-data-grid";
import { Avatar, Box, Typography } from "@mui/material";
import { FaThumbsUp, FaThumbsDown, FaMinusCircle } from "react-icons/fa";
import dayjs from "dayjs";
import api from "../../../constant/api";

export default function PredictionFeedbackList() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const res = await api.get(`/predictions/latest`);
        setRows(res.data);
      } catch (err) {
        console.error("Error fetching latest predictions:", err);
      }
    };
    fetchPredictions();
  }, []);

  const columns = [
    {
      field: "predictionDate",
      headerName: "Date / Time",

      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.row.predictionDate
            ? dayjs(params.row.predictionDate).format("YYYY/MM/DD HH:mm")
            : "-"}
        </Typography>
      ),
    },
    {
      field: "user",
      headerName: "User",
      flex: 1.5,
      sortable: false,
      renderCell: (params) => {
        const user = params.row.user;
        console.log(user, "uu");

        return (
          <Box
            alignItems="center"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <Avatar
              src={
                user?.avatar
                  ? `${process.env.REACT_APP_API_URL}${user.avatar}`
                  : undefined
              }
            >
              {!user?.avatar && user?.fullName ? user.fullName[0] : null}
            </Avatar>
            <Box display="flex" flexDirection="column" justifyContent="center">
              <Typography variant="body2" fontWeight={500} lineHeight={1.1}>
                {user?.fullName || "-"}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                lineHeight={1.1}
              >
                {user?.email || "N/A"}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: "farmName",
      headerName: "Farm",
      flex: 1.2,
      renderCell: (params) => (
        <Typography variant="body2">{params.row.farmName || "-"}</Typography>
      ),
    },
    {
      field: "diseaseCrop",
      headerName: "Crop / Disease",
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.row.diseaseCrop || "No disease detected"}
        </Typography>
      ),
    },
    {
      field: "reaction",
      headerName: "Reaction",
      flex: 1,
      renderCell: (params) => {
        const r = params.row.reaction;
        if (r === "LIKE") {
          return (
            <Box display="flex" alignItems="center" gap={0.5} color="green">
              <FaThumbsUp /> Like
            </Box>
          );
        } else if (r === "DISLIKE") {
          return (
            <Box display="flex" alignItems="center" gap={0.5} color="#7C0000">
              <FaThumbsDown /> Dislike
            </Box>
          );
        } else {
          return (
            <Box display="flex" alignItems="center" gap={0.5} color="gray">
              <FaMinusCircle /> No reaction
            </Box>
          );
        }
      },
    },
  ];

  return (
    <Box sx={{ height: "80vh", width: "100%", p: 2 }}>
      <Typography variant="h5" fontWeight="bold" mb={2}>
        Latest Predictions
      </Typography>

      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        pageSizeOptions={[5, 10, 20]}
        initialState={{
          pagination: { paginationModel: { pageSize: 10, page: 0 } },
        }}
        sx={{
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "#f3f4f6",
            fontWeight: "bold",
          },
          "& .MuiDataGrid-cell": {
            alignItems: "center",
          },
        }}
      />
    </Box>
  );
}
