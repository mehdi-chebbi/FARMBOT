import React, { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Button, Modal, Box, TextField } from "@mui/material";
import { toast } from "react-toastify";
import CreateIrrigation from "./CreateIrrigation";
import EditIrrigation from "./EditIrrigation";
import api from "../../../constant/api";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const Irrigations = () => {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);

  const [selectedIrrigation, setSelectedIrrigation] = React.useState(null);

  // Fetch irrigations
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/irrigation/get-all");
      setRows(res.data);
    } catch (err) {
      toast.error("Failed to load irrigations");
    }
  };

  const handleClose = () => setOpen(false);
  const handleOpen = () => setOpen(true);

  const columns = [
    { field: "irrigationName", headerName: "Irrigation Name", flex: 1 },
    { field: "irrigationNameAr", headerName: "Irrigation Name (Ar)", flex: 1 },
    { field: "irrigationNameFr", headerName: "Irrigation Name (Fr)", flex: 1 },
    { field: "description", headerName: "Description", flex: 2 },
    {
      field: "actions",
      headerName: "Actions",
      width: 170,
      renderCell: (params) => (
        <div>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              handleOpen(params.row);
              setSelectedIrrigation(params.row);
            }}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            size="small"
            color="error"
            className="ms-2"
            onClick={() => {
              Swal.fire({
                title: "Are you sure?",
                text: "This action cannot be undone!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#d33",
                cancelButtonColor: "#3085d6",
                confirmButtonText: "Yes, delete it!",
              }).then((result) => {
                if (result.isConfirmed) {
                  api
                    .delete("/irrigation/" + params.row.irrigationId)
                    .then(() => {
                      // Show toast instead of SweetAlert OK
                      toast.success("Irrigation deleted successfully ✅");

                      // Refresh list
                      api.get("/irrigation/get-all").then((res) => {
                        setRows(res.data);
                      });
                    })
                    .catch((err) => {
                      toast.error("Could not delete crop ❌");
                      console.error(err);
                    });
                }
              });
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  // Export Irrigations
  const handleExport = () => {
    if (rows.length === 0) return toast.warning("No data to export");
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Irrigations");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "irrigations.xlsx");
  };

  // Download Template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        irrigationName: "",
        irrigationNameAr: "",
        irrigationNameFr: "",
        description: "",
        descriptionAr: "",
        descriptionFr: "",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "irrigations_template.xlsx");
  };

  // Import Excel
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];

      const rawData = XLSX.utils.sheet_to_json(ws, { defval: "" });

      const validRows = [];
      const invalidRows = [];

      rawData.forEach((row, index) => {
        const missingFields = [];
        const irrigationName = row["irrigationName"]?.toString().trim();
        const irrigationNameAr = row["irrigationNameAr"]?.toString().trim();
        const irrigationNameFr = row["irrigationNameFr"]?.toString().trim();
        const description = row["description"]?.toString().trim();
        const descriptionAr = row["descriptionAr"]?.toString().trim();
        const descriptionFr = row["descriptionFr"]?.toString().trim();

        if (!irrigationName) missingFields.push("irrigationName");
        if (!irrigationNameAr) missingFields.push("irrigationNameAr");
        if (!irrigationNameFr) missingFields.push("irrigationNameFr");
        if (!description) missingFields.push("description");
        if (!descriptionAr) missingFields.push("descriptionAr");
        if (!descriptionFr) missingFields.push("descriptionFr");

        if (missingFields.length > 0) {
          invalidRows.push({ row: index + 2, missing: missingFields });
        } else {
          validRows.push({
            irrigationName,
            irrigationNameAr,
            irrigationNameFr,
            description,
            descriptionAr,
            descriptionFr,
          });
        }
      });

      if (invalidRows.length > 0) {
        const invalidList = invalidRows
          .map((r) => `Row ${r.row}: Missing ${r.missing.join(", ")}`)
          .join("<br/>");
        Swal.fire({
          icon: "warning",
          title: "Invalid rows detected",
          html: invalidList,
          width: 500,
          scrollbarPadding: false,
        });
      }

      if (validRows.length === 0) {
        toast.warning("No valid irrigations to import ⚠️");
        return;
      }

      // Filter out duplicates based on irrigationName
      const newIrrigations = validRows.filter(
        (irrigation) =>
          !rows.some(
            (existing) =>
              existing.irrigationName.toLowerCase() ===
              irrigation.irrigationName.toLowerCase()
          )
      );

      if (newIrrigations.length === 0) {
        toast.info("No new valid irrigations to import ⚠️");
        return;
      }

      Promise.all(
        newIrrigations.map((irrigation) =>
          api.post("/irrigation/create", irrigation)
        )
      )
        .then(() => {
          // Refresh list
          api.get("/irrigation/get-all").then((res) => setRows(res.data));
          toast.success(
            `${newIrrigations.length} irrigations imported successfully ✅`
          );
        })
        .catch((err) => {
          console.error(err);
          toast.error("Error importing irrigations ❌");
        });
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="p-5">
      <div className="d-flex justify-content-end gap-2 mb-4">
        <Button
          variant="contained"
          color="primary"
          size="small"
          onClick={handleExport}
          className="me-2"
        >
          Export Excel
        </Button>
        <Button variant="outlined" component="label" size="small">
          Import Excel
          <input
            type="file"
            accept=".xlsx, .xls"
            hidden
            onChange={(e) => {
              handleImport(e);
              e.target.value = null; // reset input so the same file can be re-selected
            }}
          />
        </Button>
        <Button
          size="small"
          variant="outlined"
          color="info"
          onClick={handleDownloadTemplate}
        >
          Download Template
        </Button>

        <Button
          variant="contained"
          color="success"
          onClick={handleOpen}
          size="small"
        >
          Create Irrigation
        </Button>
      </div>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSize={5}
        rowsPerPageOptions={[5]}
        getRowId={(row) => row.irrigationId}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 7,
            },
          },
        }}
        pageSizeOptions={[7]}
        disableRowSelectionOnClick
      />

      {/* Modal */}
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            setOpen(false);
            setSelectedIrrigation(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {!selectedIrrigation ? (
            <CreateIrrigation
              setListUpdated={setRows}
              close={() => {
                setOpen(false);
                setSelectedIrrigation(null);
              }}
            />
          ) : (
            <EditIrrigation
              selectedIrrigation={selectedIrrigation}
              setListUpdated={setRows}
              close={() => {
                setOpen(false);
                setSelectedIrrigation(null);
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Irrigations;
