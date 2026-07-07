import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";

export default function CreateSubstance({ setListUpdated, close }) {
  const [auxSubstance, setAuxSubstance] = useState({});
  const navigate = useNavigate();
  const handleChange = (e) => {
    const { value, name } = e.target;
    setAuxSubstance({ ...auxSubstance, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    api
      .post("/substances", auxSubstance)
      .then((response) => {
        console.log("Substance created successfully:", response.data);
        api.get("/substances").then((res) => {
          setListUpdated(res.data);
          close();
        });
      })
      .catch((error) => {
        console.error("There was an error creating the substance!", error);
      });
  };
  return (
    <div className="p-2">
      <h4 className="text-center">CreateSubstance</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
          <label>Substance Name</label>
          <input
            required
            type="text"
            name="substanceName"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        {/* <div>
          <label>Description</label>
          <textarea name="substanceDescription" className="form-control"  onChange={handleChange} />
        </div> */}

        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            onSubmit={handleSubmit}
          >
            Create Substance
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => close()}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
