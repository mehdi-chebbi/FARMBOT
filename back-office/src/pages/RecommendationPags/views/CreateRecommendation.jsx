import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";
import { setRef } from "@mui/material";

export default function CreateRecommendation({
  setRefreshList,
  close,
  substances,
  diseasesCrops,
}) {
  const [recommendation, setRecommendation] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (["substanceId", "diseaseCropId", "frequence", "dose"].includes(name)) {
      value = value === "" ? null : Number(value);
    }

    setRecommendation({ ...recommendation, [name]: value });
  };
  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();

    // Append numeric fields
    ["diseaseCropId", "substanceId", "frequence", "dose"].forEach((key) => {
      if (recommendation[key] !== undefined && recommendation[key] !== null) {
        formData.set(key, Number(recommendation[key]));
      }
    });

    // Append string fields
    ["recommendationText", "tasks","doseUnit"].forEach((key) => {
      if (recommendation[key]) {
        formData.set(key, recommendation[key]);
      }
    });

    // Append file if exists
    if (recommendation.file) {
      formData.append("file", recommendation.file);
    }

    api
      .post("/recommendations", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => {
        setRefreshList((prev) => !prev);
        close();
      })
      .catch((error) => console.error(error));
  };

  return (
    <div className="p-2">
      <h4 className="text-center">Create Recommendation</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
          <label>Disease Crop Name</label>
          <select
            required
            name="diseaseCropId"
            value={recommendation?.diseaseCropId}
            className="form-select"
            onChange={handleChange}
          >
            <option value="">select disease crop</option>
            {diseasesCrops.map((elem, i) => (
              <option value={elem.id}>
                {elem.Disease.diseaseName} {elem.crop.cropName}{" "}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Substance Name</label>
          <select
            required
            name="substanceId"
            value={recommendation?.substanceId}
            className="form-select"
            onChange={handleChange}
          >
            <option value="">select Substance</option>
            {substances.map((elem, i) => (
              <option value={elem.id}>{elem.substanceName}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Frequence</label>
          <input
            required
            type="number"
            name="frequence"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>dose</label>
          <input
            required
            type="number"
            name="dose"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>UNIT</label>
          <input
            required
            type="text"
            name="doseUnit"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Recommendation</label>
          <input
            required
            type="text"
            name="recommendationText"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Tasks</label>
          <input
            required
            type="text"
            name="tasks"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <div className="mt-2">
            <label>Upload File</label>
            <input
              type="file"
              name="file"
              className="form-control"
              onChange={(e) =>
                setRecommendation({
                  ...recommendation,
                  file: e.target.files[0],
                })
              }
            />
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            // onSubmit={handleSubmit}
          
          >
            Create Recommendation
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
