import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";

export default function EditRecommendation({
  setListUpdated,
  close,
  recommendation,
  substances,
  diseasesCrops,
}) {
  const [auxRecommendation, setAuxRecommendation] = useState({
  ...recommendation,
  file: null,       // for new upload
  fileUrl: recommendation.fileUrl || null, // existing file
});
const [file, setFile] = useState(null); 
  const navigate = useNavigate();
  console.log(auxRecommendation);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (["substanceId", "diseaseCropId", "frequence", "dose"].includes(name)) {
      value = value === "" ? null : Number(value);
    }

    setAuxRecommendation({ ...auxRecommendation, [name]: value });
  };
  console.log(recommendation);

 const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();

    // Append numeric fields
    ["diseaseCropId", "substanceId", "frequence", "dose"].forEach((key) => {
      if (auxRecommendation[key] !== undefined && auxRecommendation[key] !== null) {
        formData.set(key, Number(auxRecommendation[key]));
      }
    });

    // Append string fields
    ["recommendationText", "tasks","doseUnit"].forEach((key) => {
      if (auxRecommendation[key]) {
        formData.set(key, auxRecommendation[key]);
      }
    });

    // Append file if new file selected
    if (file) {
      formData.append("file", file);
    }
console.log(formData.keys());

    api
      .patch(`/recommendations/${auxRecommendation.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((response) => {
        api.get("/recommendations").then((res) => {
          setListUpdated(res.data);
          close();
        });
      })
      .catch((error) => {
        console.error("Error updating recommendation:", error);
      });
  };
  return (
    <div className="p-2">
      <h4 className="text-center">Edit Crop</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
       <div>
          <label>Disease Crop Name</label>
          <select
            required
            name="diseaseCropId"
            value={auxRecommendation?.diseaseCropId}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select disease crop</option>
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
            value={auxRecommendation?.substanceId}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select Substance</option>
            {substances.map((elem, i) => (
              <option value={elem.id}>{elem.substanceName}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Frequence</label>
          <input
            required
            value={auxRecommendation.frequence}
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
            value={auxRecommendation.dose}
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
            value={auxRecommendation?.doseUnit}
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Recommendation</label>
          <input
            required
            value={auxRecommendation.recommendationText}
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
            value={auxRecommendation.tasks}
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div className="mt-2">
          <label>Upload File</label>
          <input
            type="file"
            name="file"
            className="form-control"
            onChange={(e) => setFile(e.target.files[0])}
          />
          {auxRecommendation.fileUrl && !file && (
            <p>
              Current file:{" "}
              <a
                href={`${process.env.REACT_APP_API_URL}${auxRecommendation.fileUrl}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View
              </a>
            </p>
          )}
        </div>
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            onSubmit={handleSubmit}
          >
            Save Recommendation
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              close();
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
