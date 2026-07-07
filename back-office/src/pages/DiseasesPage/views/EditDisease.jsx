import React, { useState, useEffect } from "react";
import api from "../../../constant/api";

import "react-toastify/dist/ReactToastify.css";

export default function EditDisease({ setListUpdated, close, disease,showToast }) {
  // Make sure to clone the object to avoid mutating props
  const [auxDisease, setAuxDisease] = useState({
    diseaseName: "",
    diseaseNameAr: "",
    diseaseNameFr: "",
    diseaseDescription: "",
    diseaseDescriptionAr: "",
    diseaseDescriptionFr: "",
    ...disease, // overwrite defaults with actual values
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setAuxDisease({
      diseaseName: disease.diseaseName || "",
      diseaseNameAr: disease.diseaseNameAr || "",
      diseaseNameFr: disease.diseaseNameFr || "",
      diseaseDescription: disease.diseaseDescription || "",
      diseaseDescriptionAr: disease.diseaseDescriptionAr || "",
      diseaseDescriptionFr: disease.diseaseDescriptionFr || "",
      diseaseId: disease.diseaseId,
    });
  }, [disease]);

  const handleChange = (e) => {
    const { value, name } = e.target;
    setAuxDisease({ ...auxDisease, [name]: value });

    if (value.trim() !== "") {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    Object.keys(auxDisease).forEach((key) => {
      if (
        key !== "diseaseId" &&
        (!auxDisease[key] || auxDisease[key].trim() === "")
      ) {
        newErrors[key] = "This field is required";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validate()) return;

  try {
    await api.patch("/diseases/update/" + auxDisease.diseaseId, auxDisease);
    const res = await api.get("/diseases/get-all");
    setListUpdated(res.data);
    showToast("Disease updated successfully!", "success");
    close(); // now safe
  } catch (error) {
    console.error(error);
    showToast("Failed to update disease.", "error");
  }
};

  return (
    <div className="p-3">
    
      <h4 className="text-center mb-3">Edit Disease</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
        {/* Row 1: Names */}
        <div className="d-flex gap-2 flex-wrap">
          {[
            { label: "Disease Name (EN)", name: "diseaseName" },
            { label: "Disease Name (AR)", name: "diseaseNameAr" },
            { label: "Disease Name (FR)", name: "diseaseNameFr" },
          ].map((field) => (
            <div className="flex-grow-1" key={field.name}>
              <label>{field.label}   <span className="text-danger">*</span></label>
              <input
                type="text"
                name={field.name}
                className={`form-control ${errors[field.name] ? "is-invalid" : ""}`}
                value={auxDisease[field.name]}
                onChange={handleChange}
              />
              {errors[field.name] && (
                <div className="invalid-feedback">{errors[field.name]}</div>
              )}
            </div>
          ))}
        </div>

        {/* Row 2: Descriptions */}
        <div className="d-flex gap-2 flex-wrap">
          {[
            { label: "Description (EN)", name: "diseaseDescription" },
            { label: "Description (AR)", name: "diseaseDescriptionAr" },
            { label: "Description (FR)", name: "diseaseDescriptionFr" },
          ].map((field) => (
            <div className="flex-grow-1" key={field.name}>
              <label>{field.label}   <span className="text-danger">*</span></label>
              <textarea
                name={field.name}
                className={`form-control ${errors[field.name] ? "is-invalid" : ""}`}
                value={auxDisease[field.name]}
                onChange={handleChange}
              />
              {errors[field.name] && (
                <div className="invalid-feedback">{errors[field.name]}</div>
              )}
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button type="submit" className="btn btn-primary">
            Save Disease
          </button>
          <button type="button" className="btn btn-danger" onClick={() => close()}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
