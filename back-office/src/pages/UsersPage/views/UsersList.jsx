import React, { use, useEffect } from "react";
import api from "../../../constant/api";
import { DataGrid } from "@mui/x-data-grid";

import Modal from "@mui/material/Modal";
// import CreateDisease from "./CreateDisease";
import Button from "@mui/material/Button";
import EditUser from "./EditUser";
// import EditDisease from "./EditDisease";

export default function UsersList() {
  const [users, setUsers] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState(null);
  const handleOpen = () => setOpen(true);
  useEffect(() => {
    api.get("/users/all-users").then((res) => {
      setUsers(res.data);
    });
  }, []);

  return (
    <div className="p-5">
      <div>UsersList</div>
      {/* <div className="d-flex justify-content-end mb-2">
        <button className="btn btn-primary" onClick={handleOpen}>
          Create Disease
        </button>
      </div> */}
      <DataGrid
        rows={users}
        getRowId={(row) => row?.userId}
        columns={[
          { field: "userId", headerName: "ID", width: 70 },
          { field: "fullName", headerName: "Name", width: 130,
            renderCell: (params) => params.value ? params.value : 'N/A'
           },
          { field: "email", headerName: "Email", width: 230,
             renderCell: (params) => params.value ? params.value : 'N/A'
          },
          { field: "role", headerName: "Role", width: 130 },
          {
            field: "phoneNumber",
            headerName: "Phone",
            width: 150,
            renderCell: (params) => (params.value ? params.value : "N/A"),
          },
          {
            field: "isConfirmed",
            headerName: "Status",
            width: 130,
            renderCell: (params) =>
              params.value ? "Activated" : "Disactivated",
          },
          {
            field: "actions",
            headerName: "Actions",
            width: 270,
            renderCell: (params) => (
              <div>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => {
                    handleOpen(true);

                    setSelectedUser(params.row);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  color="success"
                  className="ms-2"
                  onClick={() => {
                    api
                      .patch("/users/update-by-admin/" + params.row.userId, {
                        isConfirmed: true,
                      })
                      .then((res) => {
                        api.get("/users/all-users").then((res) => {
                          setUsers(res.data);
                        });
                      })
                      .catch((err) => console.log(err));
                  }}
                >
                  activate
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  color="error"
                  className="ms-2"
                  onClick={() => {
                    api
                      .patch("/users/update-by-admin/" + params.row.userId, {
                        isConfirmed: false,
                      })
                      .then((res) => {
                        api.get("/users/all-users").then((res) => {
                          setUsers(res.data);
                        });
                      })
                      .catch((err) => console.log(err));
                  }}
                >
                  disactivate
                </Button>
              </div>
            ),
          },
        ]}
        pageSize={10}
        rowsPerPageOptions={[10, 25, 50, 100]}
        checkboxSelection
      />
      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            setOpen(false);
            setSelectedUser(null);
          }
        }}
      >
        <div
          className="position-absolute top-50 start-50 translate-middle bg-white p-4 rounded"
          style={{ minWidth: "300px" }}
        >
          {/* {!selectedUser ? (
            <CreateDisease
              setListUpdated={setDiseases}
              close={() => {
                setOpen(false)
                setSelectedDisease(null);
              }}
            />
          ) : (*/}
          <EditUser
            setListUpdated={setUsers}
            close={() => {
              setOpen(false);
              setSelectedUser(null);
            }}
            roles={[
              "Farmer",
              "Agronomist",
              "Consultant",
              "Researcher",
              "Other",
            ]}
            user={selectedUser}
          />
          {/* )}  */}
        </div>
      </Modal>
    </div>
  );
}
