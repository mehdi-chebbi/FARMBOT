import React, { use, useEffect } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";
import { toast } from "react-toastify";
import Modal from "@mui/material/Modal";
import CreateDisease from "./CreateDisease";
import Button from "@mui/material/Button";
import EditDisease from "./EditDisease";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function DiseasesList() {
  const [diseases, setDiseases] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [selectedDisease, setSelectedDisease] = React.useState(null);
  const handleOpen = () => setOpen(true);

  const showToast = (message, type = "success") => {
    if (type === "success") toast.success(message);
    else if (type === "error") toast.error(message);
  };
  const fetchDiseases = () => {
  api.get("/diseases/get-all").then((res) => setDiseases(res.data));
};
useEffect(() => {
  fetchDiseases();
}, []);



const handleExport = () => {
  if (diseases.length === 0) {
    toast.warning("No data to export");
    return;
  }

  // Convert JSON to worksheet
  const ws = XLSX.utils.json_to_sheet(diseases);

  // Create a new workbook and append the worksheet
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Diseases");

  // Write workbook to a buffer
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });

  // Save as a file
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "diseases.xlsx");
};


const handleDownloadTemplate = () => {
  const templateData = [
    {
      diseaseName: "",
      diseaseNameAr: "",
      diseaseNameFr: "",
      diseaseDescription: "",
      diseaseDescriptionAr: "",
      diseaseDescriptionFr: "",
    },
  ];
  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Template");
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "diseases_template.xlsx");
};

const handleImport = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    const bstr = evt.target.result;
    const wb = XLSX.read(bstr, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];

    // Read sheet as JSON, using first row as headers
    const rawData = XLSX.utils.sheet_to_json(ws, { defval: "" });

    const requiredFields = [
      "diseaseName",
      "diseaseNameAr",
      "diseaseNameFr",
      "diseaseDescription",
      "diseaseDescriptionAr",
      "diseaseDescriptionFr",
    ];

    const validRows = [];
    const invalidRows = [];

    rawData.forEach((row, index) => {
      const missingFields = [];

      // Check each required field
      requiredFields.forEach((field) => {
        if (!row[field] || row[field].toString().trim() === "") {
          missingFields.push(field);
        }
      });

      if (missingFields.length > 0) {
        // Row number in Excel is index + 2 (first row = headers)
        invalidRows.push({ row: index + 2, missing: missingFields });
      } else {
        // Trim values
        const cleanRow = {};
        requiredFields.forEach((field) => {
          cleanRow[field] = row[field].toString().trim();
        });
        validRows.push(cleanRow);
      }
    });

    // Show invalid rows if any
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
      toast.warning("No valid diseases to import ⚠️");
      return;
    }

    // Filter duplicates
    const newDiseases = validRows.filter(
      (d) =>
        !diseases.some(
          (existing) =>
            existing.diseaseName.toLowerCase() === d.diseaseName.toLowerCase()
        )
    );

    if (newDiseases.length === 0) {
      toast.info("No new valid diseases to import ⚠️");
      return;
    }

    Promise.all(newDiseases.map((d) => api.post("/diseases/create", d)))
      .then(() => {
        fetchDiseases();
        toast.success(`${newDiseases.length} diseases imported successfully ✅`);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error importing diseases ❌");
      });
  };

  reader.readAsArrayBuffer(file);
};




  return (
     <div className="p-5">
      <div className="d-flex justify-content-end gap-2 mb-4">
        <Button variant="contained" color="primary" size="small" onClick={handleExport}>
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
              e.target.value = null;
            }}
          />
        </Button>
        <Button size="small" variant="outlined" color="info" onClick={handleDownloadTemplate}>
          Download Template
        </Button>
        <button className="btn btn-primary" onClick={handleOpen}>
          Create Disease
        </button>
      </div>
      <DataGrid
        rows={diseases}
        getRowId={(row) => row?.diseaseId}
        columns={[
          { field: "diseaseId", headerName: "ID", width: 70 },
          { field: "diseaseName", headerName: "Name", width: 130 },
          { field: "diseaseNameAr", headerName: "Name (Ar)", width: 130 },
          { field: "diseaseNameFr", headerName: "Name (Fr)", width: 130 },
          {
            field: "diseaseDescription",
            headerName: "Description",
            width: 130,
          },

          // { field: "createdAt", headerName: "Created At", width: 130 },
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
                    setSelectedDisease(params.row);
                  }}
                >
                  Edit
                </Button>

                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  className="ms-2"
                  onClick={async () => {
                    const result = await Swal.fire({
                      title: "Are you sure?",
                      text: "You won't be able to revert this!",
                      icon: "warning",
                      showCancelButton: true,
                      confirmButtonColor: "#3085d6",
                      cancelButtonColor: "#d33",
                      confirmButtonText: "Yes, delete it!",
                    });

                    if (result.isConfirmed) {
                      try {
                        await api.delete(
                          "/diseases/delete/" + params.row.diseaseId
                        );
                        const res = await api.get("/diseases/get-all");
                        setDiseases(res.data);
                        showToast("Disease deleted successfully!", "success");
                      } catch (err) {
                        console.error(err);
                        showToast("Failed to delete disease.", "error");
                      }
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            ),
          },
        ]}
        pageSize={5}
        rowsPerPageOptions={[5]}
      />
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            setOpen(false);
            setSelectedDisease(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {!selectedDisease ? (
            <CreateDisease
              setListUpdated={setDiseases}
              close={() => {
                setOpen(false);
                setSelectedDisease(null);
              }}
              showToast={showToast}
            />
          ) : (
            <EditDisease
              setListUpdated={setDiseases}
              close={() => {
                setOpen(false);
                setSelectedDisease(null);
              }}
              disease={selectedDisease}
              showToast={showToast}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
