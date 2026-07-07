import React, { use, useEffect } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import Modal from "@mui/material/Modal";
import CreateRecommendation from "./CreateRecommendation";
import Button from "@mui/material/Button";
import EditRecommendation from "./EditRecommendation";
import { FaThumbsUp, FaThumbsDown } from "react-icons/fa";
import { Tooltip } from "@mui/material";
import { styled } from "@mui/material/styles";

const ScrollableTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))({
  "& .MuiTooltip-tooltip": {
    maxHeight: 800, // limit height
    overflowY: "auto", // make it scrollable
    backgroundColor: "#333", // optional custom color
    fontSize: "0.85rem",
  },
});
export default function RecommendationsList() {
  const [recommendations, setRecommendations] = React.useState([]);
  const [diseasesCrops, setDiseasesCrops] = React.useState([]);
  const [substances, setSubstances] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [refreshList, setRefreshList] = React.useState(false);
  const [selectedRecommendation, setSelectedRecommendation] =
    React.useState(null);
  const handleOpen = () => setOpen(true);
  useEffect(() => {
    api.get("/recommendations").then((res) => {
      setRecommendations(res.data);
    });
    api.get("/disease-crops").then((res) => {
      setDiseasesCrops(res.data);
    });
    api.get("/substances").then((res) => {
      setSubstances(res.data);
    });
  }, [refreshList]);

  // Export recommendations to Excel
  const handleExport = () => {
    if (recommendations.length === 0) return toast.warning("No data to export");

    // Convert IDs back to names
    const exportData = recommendations.map((r) => ({
      diseaseCrop:
        r.diseaseCrop?.Disease?.diseaseName +
        " " +
        r.diseaseCrop?.crop?.cropName,
      substance: r.Substance?.substanceName,
      frequence: r.frequence,
      dose: r.dose,
      recommendationText: r.recommendationText,
      tasks: r.tasks,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Recommendations");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([excelBuffer], { type: "application/octet-stream" }),
      "recommendations.xlsx"
    );
  };

  // Download template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        diseaseCrop: "",
        substance: "",
        frequence: "",
        dose: "",
        recommendationText: "",
        tasks: "",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([excelBuffer], { type: "application/octet-stream" }),
      "recommendations_template.xlsx"
    );
  };

  // Import Excel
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
        const seenKeys = new Set(); // to avoid duplicates in Excel

        rawData.forEach((row, index) => {
          const rowNumber = index + 2;
          const diseaseCropName = row["diseaseCrop"]?.toString().trim();
          const substanceName = row["substance"]?.toString().trim();
          const frequenceVal = row["frequence"]?.toString().trim();
          const doseVal = row["dose"]?.toString().trim();
          const recommendationText = row["recommendationText"]
            ?.toString()
            .trim();
          const tasks = row["tasks"]?.toString().trim();

          const missing = [];
          const invalid = [];

          // --- missing fields check ---
          if (!diseaseCropName) missing.push("diseaseCrop");
          if (!substanceName) missing.push("substance");
          if (!frequenceVal) missing.push("frequence");
          if (!doseVal) missing.push("dose");
          if (!recommendationText) missing.push("recommendationText");
          if (!tasks) missing.push("tasks");

          // --- validate names against DB ---
          let diseaseCrop, substance;
          if (diseaseCropName) {
            diseaseCrop = diseasesCrops.find(
              (dc) =>
                (
                  dc.Disease?.diseaseName +
                  " " +
                  dc.crop?.cropName
                ).toLowerCase() === diseaseCropName.toLowerCase()
            );
            if (!diseaseCrop) invalid.push("diseaseCrop");
          }
          if (substanceName) {
            substance = substances.find(
              (s) =>
                s.substanceName.toLowerCase() === substanceName.toLowerCase()
            );
            if (!substance) invalid.push("substance");
          }

          // --- numeric validation ---
          let frequence = null;
          if (frequenceVal) {
            frequence = Number(frequenceVal);
            if (isNaN(frequence) || frequence <= 0) invalid.push("frequence");
          }

          let dose = null;
          if (doseVal) {
            dose = Number(doseVal);
            if (isNaN(dose) || dose <= 0) invalid.push("dose");
          }

          // --- record invalid rows ---
          if (missing.length > 0 || invalid.length > 0) {
            invalidRows.push({ row: rowNumber, missing, invalid });
            return; // skip to next row
          }

          // --- prevent duplicates ---
          const key = `${diseaseCrop.id}-${substance.id}`;
          if (seenKeys.has(key)) return;
          if (
            recommendations.some(
              (r) =>
                r.diseaseCropId === diseaseCrop.id &&
                r.substanceId === substance.id
            )
          )
            return;

          seenKeys.add(key);

          validRows.push({
            diseaseCropId: diseaseCrop.id,
            substanceId: substance.id,
            frequence,
            dose,
            recommendationText,
            tasks,
          });
        });

        // --- show invalid rows ---
        if (invalidRows.length > 0) {
          const html = invalidRows
            .map((r) => {
              const msgs = [];
              if (r.missing.length > 0)
                msgs.push(`Missing fields: ${r.missing.join(", ")}`);
              if (r.invalid.length > 0)
                msgs.push(`Invalid fields: ${r.invalid.join(", ")}`);
              return `Row ${r.row}: ${msgs.join(" | ")}`;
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
          toast.warning("No new recommendations to import ⚠️");
          return;
        }

        // --- send valid rows to backend ---
        Promise.all(
          validRows.map((payload) => api.post("/recommendations", payload))
        )
          .then(() => {
            api
              .get("/recommendations")
              .then((res) => setRecommendations(res.data));
            toast.success(
              `${validRows.length} new recommendations imported successfully ✅`
            );
          })
          .catch((err) => {
            console.error("Import error:", err);
            toast.error("Error importing recommendations ❌");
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
      <div>Recommendations List</div>

      <div className="d-flex flex-wrap justify-content-end gap-2 mb-4">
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
          Create Recommendation
        </button>
      </div>

      <DataGrid
        rows={recommendations}
        getRowId={(row) => row?.id}
        columns={[
          // { field: "id", headerName: "ID", width: 70 },
          {
            field: "diseaseCrop",
            headerName: "disease Crop",
            width: 170,
            valueGetter: (row) => {
              return row?.crop.cropName + " " + row?.Disease?.diseaseName;
            },
          },
          {
            field: "Substance",
            headerName: "Substance",
            width: 130,
            valueGetter: (row) => row?.substanceName,
          },
          {
            field: "frequence",
            headerName: "frequence",
            width: 130,
          },
          {
            field: "dose",
            headerName: "Dose",
            width: 130,
          },
          {
            field: "doseUnit",
            headerName: "Unit",
            width: 130,
          },
          {
            field: "fileUrl",
            headerName: "File",
            width: 80,
            renderCell: (params) => {
              if (!params.value) return <span>-</span>;

              const fileUrl = `${process.env.REACT_APP_API_URL}${params.value}`;
              const ext = params.value.split(".").pop()?.toLowerCase();
              const isImage = ["jpg", "jpeg", "png", "gif"].includes(ext);
              const isPdf = ext === "pdf";

              const style = {
                width: 50,
                height: 50,
                borderRadius: 4,
                border: "1px solid #ccc",
                objectFit: "cover",
              };

              const handleClick = () => window.open(fileUrl, "_blank");

              if (isImage) {
                return (
                  <img
                    src={fileUrl}
                    alt="preview"
                    style={{ ...style, cursor: "pointer" }}
                    onClick={handleClick}
                  />
                );
              }

              if (isPdf) {
                return (
                  <div
                    style={{
                      position: "relative",
                      width: 50,
                      height: 50,
                      cursor: "pointer",
                    }}
                    onClick={handleClick}
                  >
                    <iframe
                      src={fileUrl}
                      style={{
                        width: "100%",
                        height: "100%",
                        pointerEvents: "none", // allow click to pass through to div
                        borderRadius: 4,
                        border: "1px solid #ccc",
                      }}
                      title="PDF preview"
                    />
                    {/* Optional: overlay a semi-transparent icon or border */}
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                      }}
                    />
                  </div>
                );
              }

              // Other file types
              return (
                <img
                  src="/file-icon.png"
                  alt="File"
                  style={{ ...style, cursor: "pointer" }}
                  onClick={handleClick}
                />
              );
            },
          },

          {
            field: "likes",
            headerName: "Likes",
            width: 120,
            renderCell: (params) => {
              const likeUsers = params.row.recommendationFeedbacks.filter(
                (f) => f.reaction === "LIKE"
              );

              const count = likeUsers.length;
              if (count === 0) return <span>-</span>;

              return (
                <ScrollableTooltip
                  title={
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      {likeUsers.map((f, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            marginBottom: 2,
                          }}
                        >
                          {f.User.profileImageUrl ? (
                            <img
                              src={`${process.env.REACT_APP_API_URL}${f.User.profileImageUrl}`}
                              alt={f.User.fullName}
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                backgroundColor: "#ccc",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 12,
                                fontWeight: "bold",
                                color: "#fff",
                              }}
                            >
                              {f.User.fullName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()}
                            </div>
                          )}
                          <span>
                            {f.User.fullName} –{" "}
                            {new Date(f.createdAt).toLocaleString("en-US", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  }
                  arrow
                  sx={{
                    "& .MuiTooltip-tooltip": {
                      backgroundColor: "#1E40AF",
                      color: "#fff",
                      fontSize: "0.75rem",
                      borderRadius: "8px",
                      padding: "8px",
                    },
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      cursor: "pointer",
                    }}
                  >
                    <FaThumbsUp color="green" size={15} />
                    <span>{count}</span>
                  </div>
                </ScrollableTooltip>
              );
            },
          },
          {
            field: "dislikes",
            headerName: "Dislikes",
            width: 140,
            renderCell: (params) => {
              const dislikeUsers = params.row.recommendationFeedbacks.filter(
                (f) => f.reaction === "DISLIKE"
              );

              const count = dislikeUsers.length;
              if (count === 0) return <span>-</span>;

              return (
                <ScrollableTooltip
                  title={
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      {dislikeUsers.map((f, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            marginBottom: 4,
                          }}
                        >
                          {f.User.profileImageUrl ? (
                            <img
                              src={`${process.env.REACT_APP_API_URL}${f.User.profileImageUrl}`}
                              alt={f.User.fullName}
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                backgroundColor: "#ccc",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 12,
                                fontWeight: "bold",
                                color: "#fff",
                              }}
                            >
                              {f.User.fullName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()}
                            </div>
                          )}
                          <span>
                            {f.User.fullName} –{" "}
                            {new Date(f.createdAt).toLocaleString("en-US", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  }
                  arrow
                  sx={{
                    "& .MuiTooltip-tooltip": {
                      backgroundColor: "#991B1B",
                      color: "#fff",
                      fontSize: "0.75rem",
                      borderRadius: "8px",
                      padding: "8px",
                    },
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      cursor: "pointer",
                    }}
                  >
                    <FaThumbsDown color="#C71B17" size={15} />
                    <span>{count}</span>
                  </div>
                </ScrollableTooltip>
              );
            },
          },
          {
            field: "seen",
            headerName: (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  fontSize: "12px",
                }}
              >
                <span style={{ fontWeight: "bold", fontSize: "14px" }}>
                  Seen
                </span>
                <span style={{ fontSize: "10px", color: "#666" }}>
                  (without reaction)
                </span>
              </div>
            ),
            width: 120,
            renderCell: (params) => {
              const seenUsers = params.row.recommendationFeedbacks.filter(
                (f) => f.reaction === "NOTHING"
              );
              const count = seenUsers.length;
              if (count === 0) return <span>-</span>;

              return (
                <ScrollableTooltip
                  title={
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      {seenUsers.map((f, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            marginBottom: 2,
                          }}
                        >
                          {f.User.profileImageUrl ? (
                            <img
                              src={`${process.env.REACT_APP_API_URL}${f.User.profileImageUrl}`}
                              alt={f.User.fullName}
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                backgroundColor: "#ccc",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 12,
                                fontWeight: "bold",
                                color: "#fff",
                              }}
                            >
                              {f.User.fullName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()}
                            </div>
                          )}
                          <span>
                            {f.User.fullName} –{" "}
                            {new Date(f.createdAt).toLocaleString("en-US", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  }
                  arrow
                  sx={{
                    "& .MuiTooltip-tooltip": {
                      color: "#fff",
                      fontSize: "0.75rem",
                      borderRadius: "8px",
                      padding: "8px",
                    },
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      cursor: "pointer",
                    }}
                  >
                    <span>✔</span>
                    <span>{count}</span>
                  </div>
                </ScrollableTooltip>
              );
            },
          },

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
                    handleOpen(true);

                    setSelectedRecommendation(params.row);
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
                      .delete("/recommendations/" + params.row.id)
                      .then((res) => {
                        api.get("/recommendations").then((res) => {
                          setRecommendations(res.data);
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
        // checkboxSelection
      />
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            setOpen(false);
            setSelectedRecommendation(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {!selectedRecommendation ? (
            <CreateRecommendation
              setListUpdated={setRecommendations}
              setRefreshList={setRefreshList}
              close={() => {
                setOpen(false);
                setSelectedRecommendation(null);
              }}
              substances={substances}
              diseasesCrops={diseasesCrops}
            />
          ) : (
            <EditRecommendation
              setListUpdated={setRecommendations}
              close={() => {
                setOpen(false);
                setSelectedRecommendation(null);
              }}
              substances={substances}
              diseasesCrops={diseasesCrops}
              recommendation={selectedRecommendation}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
