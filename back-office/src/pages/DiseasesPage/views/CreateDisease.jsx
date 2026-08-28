import React, { useState } from "react";
import api from "../../../constant/api";


export default function CreateDisease({ setListUpdated, close ,showToast}) {
  const [auxDisease, setAuxDisease] = useState({
    diseaseName: "",
    diseaseNameAr: "",
    diseaseNameFr: "",
    diseaseDescription: "",
    diseaseDescriptionAr: "",
    diseaseDescriptionFr: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { value, name } = e.target;
    setAuxDisease({ ...auxDisease, [name]: value });

    // Clear error as user types
    if (value.trim() !== "") {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    Object.keys(auxDisease).forEach((key) => {
      if (!auxDisease[key] || auxDisease[key].trim() === "") {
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
    // Create the disease
    await api.post("/diseases/create", auxDisease);

    // Refresh the list
    const res = await api.get("/diseases/get-all");
    setListUpdated(res.data);

    // Show toast before closing
    showToast("Disease created successfully!", "success");

    // Close the modal after a tiny delay (optional)
    setTimeout(() => close(), 100);
  } catch (error) {
    console.error("There was an error creating the disease!", error);
    showToast("Failed to create disease.", "error");
  }
};

  return (
    <div className="p-3">
      <h4 className="text-center mb-3">Create Disease</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
        {/* Row 1: Names */}
        <div className="d-flex gap-2 flex-wrap">
          {[
            { label: "Disease Name (EN)", name: "diseaseName" },
            { label: "Disease Name (AR)", name: "diseaseNameAr" },
            { label: "Disease Name (FR)", name: "diseaseNameFr" },
          ].map((field) => (
            <div className="flex-grow-1" key={field.name}>
              <label>{field.label}  <span className="text-danger">*</span></label>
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
             
              <label>{field.label}   <span className="text-danger">*</span> </label>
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
            Create Disease
          </button>
          <button type="button" className="btn btn-danger" onClick={() => close()}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
