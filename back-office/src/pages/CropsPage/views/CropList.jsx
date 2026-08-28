import React, { use, useEffect } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";
import { toast } from "react-toastify";

import Modal from "@mui/material/Modal";
import CreateCrop from "./CreateCrop";
import Button from "@mui/material/Button";
import EditCrop from "./EditCrop";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
export default function CropsList() {
  const [crops, setCrops] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [selectedCrop, setSelectedCrop] = React.useState(null);
  const handleOpen = () => setOpen(true);
  const fetchCrops = () => {
    api.get("/crops/get-all").then((res) => setCrops(res.data));
  };
  useEffect(() => {
    fetchCrops();
  }, []);

  const handleExport = () => {
    if (crops.length === 0) return toast.warning("No data to export");
    const ws = XLSX.utils.json_to_sheet(crops);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Crops");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "crops.xlsx");
  };
  // Import Excel
  const handleDownloadTemplate = () => {
  const templateData = [
    { cropName: "", cropNameAr: "", cropNameFr: "" }
  ];
  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Template");
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "crops_template.xlsx");
};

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
      const cropname = row["cropName"]?.toString().trim();
      const cropnamear = row["cropNameAr"]?.toString().trim();
      const cropnamefr = row["cropNameFr"]?.toString().trim();

      if (!cropname) missingFields.push("cropName");
      if (!cropnamear) missingFields.push("cropNameAr");
      if (!cropnamefr) missingFields.push("cropNameFr");

      if (missingFields.length > 0) {
        invalidRows.push({ row: index + 2, missing: missingFields }); // +2 because header is row 1
      } else {
        validRows.push({ cropname, cropnamear, cropnamefr });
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
      toast.warning("No valid crops to import ⚠️");
      return;
    }

    // Filter out duplicates based on cropName
    const newCrops = validRows.filter(
      (crop) =>
        !crops.some(
          (existing) =>
            existing.cropName.toLowerCase() === crop.cropname.toLowerCase()
        )
    );

    if (newCrops.length === 0) {
      toast.info("No new valid crops to import ⚠️");
      return;
    }

    Promise.all(
      newCrops.map((crop) =>
        api.post("/crops/create", {
          cropName: crop.cropname,
          cropNameAr: crop.cropnamear,
          cropNameFr: crop.cropnamefr,
        })
      )
    )
      .then(() => {
        fetchCrops();
        toast.success(`${newCrops.length} crops imported successfully ✅`);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error importing crops ❌");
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
      
        <Button variant="contained" color="success" onClick={handleOpen} size="small">
          Create Crop
        </Button>
      </div>

      <DataGrid
        rows={crops}
        getRowId={(row) => row?.cropId}
        columns={[
          { field: "cropId", headerName: "ID", width: 70 },
          { field: "cropName", headerName: "Name", width: 130 },
          { field: "cropNameAr", headerName: "Name Ar", width: 130 },
          { field: "cropNameFr", headerName: "Name Fr", width: 130 },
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
                    setSelectedCrop(params.row);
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
                          .delete("/crops/" + params.row.cropId)
                          .then(() => {
                            // Show toast instead of SweetAlert OK
                            toast.success("Crop deleted successfully ✅");

                            // Refresh list
                            api.get("/crops/get-all").then((res) => {
                              setCrops(res.data);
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
        ]}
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
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            setOpen(false);
            setSelectedCrop(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {!selectedCrop ? (
            <CreateCrop
              setListUpdated={setCrops}
              close={() => {
                setOpen(false);
                setSelectedCrop(null);
              }}
            />
          ) : (
            <EditCrop
              setListUpdated={setCrops}
              close={() => {
                setOpen(false);
                setSelectedCrop(null);
              }}
              crop={selectedCrop}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
