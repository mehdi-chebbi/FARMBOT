import React, { use, useEffect } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";

import Modal from "@mui/material/Modal";
import CreateDiseaseCrop from "./CreateDiseaseCrop";
import Button from "@mui/material/Button";
import EditDiseaseCrop from "./EditDiseaseCrop";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function DiseaseCropsList() {
  const [diseaseCrops, setDiseaseCrops] = React.useState([]);
  const [crops, setCrops] = React.useState([]);
  const [diseases, setDiseases] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [selectedDiseaseCrop, setSelectedDiseaseCrop] = React.useState(null);
  
  const handleOpen = () => setOpen(true);

  const fetchDiseaseCrops = () => {
    api.get("/disease-crops").then((res) => setDiseaseCrops(res.data));
  };

  useEffect(() => {
    fetchDiseaseCrops();
    api.get("/crops/get-all").then((res) => {
      setCrops(res.data);
    });
    api.get("/diseases/get-all").then((res) => {
      setDiseases(res.data);
    });
  }, []);

  const handleExport = () => {
    if (diseaseCrops.length === 0) {
      toast.warning("No data to export");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(diseaseCrops);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DiseaseCrops");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "disease_crops.xlsx");
  };

  const handleDownloadTemplate = () => {
    const templateData = [
  {
    cropName: "",
    diseaseName: "",
    temperatureMin: "",
    temperatureMax: "",
    humidityMin: "",
    humidityMax: "",
    irrigation: "",
    stage: "",
  },
];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "disease_crops_template.xlsx");
  };
const handleImport = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rawData = XLSX.utils.sheet_to_json(ws, { defval: "" });

      const validRows = [];
      const invalidRows = [];
      const seenKeys = new Set();

      const validStages = ["init", "grow", "harvest", "late"];

      rawData.forEach((row, index) => {
        const rowNumber = index + 2;
        const cropName = row["cropName"]?.toString().trim();
        const diseaseName = row["diseaseName"]?.toString().trim();
        const temperatureMin = row["temperatureMin"]?.toString().trim();
        const temperatureMax = row["temperatureMax"]?.toString().trim();
        const humidityMin = row["humidityMin"]?.toString().trim();
        const humidityMax = row["humidityMax"]?.toString().trim();
        const stage = row["stage"]?.toString().trim();
        const irrigationVal = row["irrigation"]?.toString().trim();

        const missing = [];
        const invalid = [];

        // --- check empty cells only for missing ---
        if (cropName === "") missing.push("cropName");
        if (diseaseName === "") missing.push("diseaseName");
        if (temperatureMin === "") missing.push("temperatureMin");
        if (temperatureMax === "") missing.push("temperatureMax");
        if (humidityMin === "") missing.push("humidityMin");
        if (humidityMax === "") missing.push("humidityMax");
        if (stage === "") missing.push("stage");
        if (irrigationVal === "") missing.push("irrigation");

        // --- only check DB if value exists ---
        let crop, disease;
        if (cropName !== "") {
          crop = crops.find(c => c.cropName?.trim().toLowerCase() === cropName.toLowerCase());
          if (!crop) invalid.push("cropName");
        }
        if (diseaseName !== "") {
          disease = diseases.find(d => d.diseaseName?.trim().toLowerCase() === diseaseName.toLowerCase());
          if (!disease) invalid.push("diseaseName");
        }

        // --- validate stage if exists ---
        if (stage !== "" && !validStages.includes(stage.toLowerCase())) invalid.push("stage");

        // --- validate irrigation if exists ---
        if (irrigationVal !== "") {
          const irrigationLower = irrigationVal.toLowerCase();
          const irrigationValid =
            irrigationVal === "1" ||
            irrigationVal === "0" ||
            ["true", "false", "yes", "no", "y", "n"].includes(irrigationLower);
          if (!irrigationValid) invalid.push("irrigation");
        }

        if (missing.length > 0 || invalid.length > 0) {
          invalidRows.push({ row: rowNumber, missing, invalid });
          return;
        }

        // --- numeric parsing ---
        const parsedTempMin = Number(temperatureMin);
        const parsedTempMax = Number(temperatureMax);
        const parsedHumMin = Number(humidityMin);
        const parsedHumMax = Number(humidityMax);

        // --- normalize irrigation ---
        const irrigation =
          irrigationVal === "1" ||
          irrigationVal === 1 ||
          ["true", "yes", "y"].includes(irrigationVal.toLowerCase());

        // --- get IDs ---
        const cropId = Number(crop.cropId ?? crop.id);
        const diseaseId = Number(disease.diseaseId ?? disease.id);
        const key = `${cropId}-${diseaseId}`;

        if (seenKeys.has(key)) return; // skip duplicate in Excel
        if (diseaseCrops.some(dc => dc.cropId === cropId && dc.diseaseId === diseaseId)) return; // skip existing in DB

        seenKeys.add(key);

        validRows.push({
          cropId,
          diseaseId,
          temperatureMin: parsedTempMin,
          temperatureMax: parsedTempMax,
          humidityMin: parsedHumMin,
          humidityMax: parsedHumMax,
          irrigation,
          stage: stage.toLowerCase(),
        });
      });

      // --- show invalid rows ---
      if (invalidRows.length > 0) {
        const html = invalidRows
          .map(r => {
            let msg = [];
            if (r.missing.length > 0) msg.push(`Missing fields: ${r.missing.join(", ")}`);
            if (r.invalid.length > 0) msg.push(`Invalid fields: ${r.invalid.join(", ")}`);
            return `Row ${r.row}: ${msg.join(" | ")}`;
          })
          .join("<br/>");

        Swal.fire({
          icon: "warning",
          title: "Invalid rows detected",
          html,
          width: 700,
          scrollbarPadding: false,
        });
      }

      if (validRows.length === 0) {
        toast.warning("No new disease-crops to import ⚠️");
        return;
      }

      Promise.all(validRows.map(payload => api.post("/disease-crops", payload)))
        .then(() => {
          fetchDiseaseCrops();
          toast.success(`${validRows.length} new disease-crops imported successfully ✅`);
        })
        .catch(err => {
          console.error("Import error:", err);
          toast.error("Error importing disease-crops ❌");
        });
    } catch (err) {
      console.error("Import failed:", err);
      toast.error("Failed to read file");
    }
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
              e.target.value = null;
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
        <button className="btn btn-primary" onClick={handleOpen}>
          Create Disease Crops
        </button>
      </div>
      <DataGrid
        rows={diseaseCrops}
        getRowId={(row) => row?.id}
        columns={[
          { field: "id", headerName: "ID", width: 70 },
          {
            field: "crop",
            headerName: "Crop",
            width: 70,
            valueGetter: (row) => row?.cropName,
          },
          {
            field: "Disease",
            headerName: "Disease",
            width: 70,
            valueGetter: (row) => row?.diseaseName,
          },
          {
            field: "temperatureMin",
            headerName: "temperature Min",
            width: 130,
          },
          {
            field: "temperatureMax",
            headerName: "temperature Max",
            width: 130,
          },
          { field: "humidityMin", headerName: "humidity Min (%)", width: 130 },
          { field: "humidityMax", headerName: "humidity Max (%)", width: 130 },
          { field: "irrigation", headerName: "Irrigation", width: 130 },
          { field: "stage", headerName: "Stage", width: 130 },

          {
            field: "actions",
            headerName: "Actions",
            width: 150,
            renderCell: (params) => (
              <div>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    handleOpen(true);

                    setSelectedDiseaseCrop(params.row);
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
                    api
                      .delete("/disease-crops/" + params.row.id)
                      .then((res) => {
                        api.get("/disease-crops").then((res) => {
                          setDiseaseCrops(res.data);
                        });
                      })
                      .catch((err) => console.log(err));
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
        checkboxSelection
      />
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            setOpen(false);
            setSelectedDiseaseCrop(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {!selectedDiseaseCrop ? (
            <CreateDiseaseCrop
              setListUpdated={setDiseaseCrops}
              close={() => {
                setOpen(false);
                setSelectedDiseaseCrop(null);
              }}
              crops={crops}
              diseases={diseases}
            />
          ) : (
            <EditDiseaseCrop
              setListUpdated={setDiseaseCrops}
              close={() => {
                setOpen(false);
                setSelectedDiseaseCrop(null);
              }}
              crops={crops}
              diseases={diseases}
              diseaseCrop={selectedDiseaseCrop}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
