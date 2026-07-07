import React, { use, useEffect } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";

import Modal from "@mui/material/Modal";
import CreateSubstance from "./CreateSubstance.jsx";
import Button from "@mui/material/Button";
import EditSubstance from "./EditSubstance";

export default function SubstancesList() {
  const [substances, setSubstances] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [selectedSubstance, setSelectedSubstance] = React.useState(null);
  const handleOpen = () => setOpen(true);
  useEffect(() => {
    api.get("/substances/").then((res) => {
      setSubstances(res.data);
    });
  }, []);

  return (
    <div className="p-5">
      <div>SubstancesList</div>
      <div className="d-flex justify-content-end mb-2">
        <button className="btn btn-primary" onClick={handleOpen}>
          Create Substance
        </button>
      </div>
      <DataGrid
        rows={substances}
        getRowId={(row) => row?.id}
        columns={[
          { field: "id", headerName: "ID", width: 70 },
          { field: "substanceName", headerName: "Name", width: 130 },
          { field: "substanceDescription", headerName: "Description", width: 130 },
          // { field: "createdAt", headerName: "Created At", width: 130 },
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
                    handleOpen(params.row);
                    setSelectedSubstance(params.row);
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
                      .delete("/substances/delete/" + params.row.substanceId)
                      .then((res) => {
                        api.get("/substances/get-all").then((res) => {
                          setSubstances(res.data);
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
            setSelectedSubstance(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {!selectedSubstance ? (
            <CreateSubstance
              setListUpdated={setSubstances}
              close={() => {
                setOpen(false)
                setSelectedSubstance(null);
              }}
            />
          ) : (
            <EditSubstance
              setListUpdated={setSubstances}
              close={() => {setOpen(false)
                setSelectedSubstance(null);
              }}
              substance={selectedSubstance}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
