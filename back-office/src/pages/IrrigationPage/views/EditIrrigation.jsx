import React, { useState, useEffect } from "react";
import api from "../../../constant/api";
import { toast } from "react-toastify";

export default function EditIrrigation({ selectedIrrigation, setListUpdated, close }) {
  const [irrigation, setIrrigation] = useState({
    irrigationName: "",
    irrigationNameAr: "",
    irrigationNameFr: "",
    description: "",
    descriptionAr: "",
    descriptionFr: "",
  });

  const [errors, setErrors] = useState({});

  // Initialize the form with passed irrigation data
  useEffect(() => {
    if (selectedIrrigation) {
      setIrrigation(selectedIrrigation);
    }
  }, [selectedIrrigation]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIrrigation((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let newErrors = {};
    if (!irrigation.irrigationName.trim())
      newErrors.irrigationName = "Irrigation Name (EN) is required.";
    if (!irrigation.irrigationNameAr.trim())
      newErrors.irrigationNameAr = "Irrigation Name (AR) is required.";
    if (!irrigation.irrigationNameFr.trim())
      newErrors.irrigationNameFr = "Irrigation Name (FR) is required.";
    if (!irrigation.description.trim())
      newErrors.description = "Description (EN) is required.";
    if (!irrigation.descriptionAr.trim())
      newErrors.descriptionAr = "Description (AR) is required.";
    if (!irrigation.descriptionFr.trim())
      newErrors.descriptionFr = "Description (FR) is required.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    api
      .patch(`/irrigation/update/${irrigation.irrigationId}`, irrigation)
      .then(() => {
        toast.success("Irrigation updated successfully ✅");

        // Refresh list
        api.get("/irrigation/get-all").then((res) => {
          setListUpdated(res.data);
          close();
        });
      })
      .catch((err) => {
        toast.error("Error updating irrigation ❌");
        console.error(err);
      });
  };

  return (
    <div className="p-2">
      <h4 className="text-center">Edit Irrigation</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 mt-4">
        {/* Row 1: Names EN / AR / FR */}
        <div className="row">
          <div className="col-md-4">
            <label>
              Irrigation Name (EN)<span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="irrigationName"
              className="form-control"
              value={irrigation.irrigationName}
              onChange={handleChange}
            />
            {errors.irrigationName && (
              <small className="text-danger">{errors.irrigationName}</small>
            )}
          </div>

          <div className="col-md-4">
            <label>
              Irrigation Name (AR)<span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="irrigationNameAr"
              className="form-control"
              value={irrigation.irrigationNameAr}
              onChange={handleChange}
            />
            {errors.irrigationNameAr && (
              <small className="text-danger">{errors.irrigationNameAr}</small>
            )}
          </div>

          <div className="col-md-4">
            <label>
              Irrigation Name (FR)<span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="irrigationNameFr"
              className="form-control"
              value={irrigation.irrigationNameFr}
              onChange={handleChange}
            />
            {errors.irrigationNameFr && (
              <small className="text-danger">{errors.irrigationNameFr}</small>
            )}
          </div>
        </div>

        {/* Row 2: Descriptions EN / AR / FR */}
        <div className="row">
          <div className="col-md-6">
            <label>
              Description (EN)<span className="text-danger">*</span>
            </label>
            <textarea
              name="description"
              className="form-control"
              rows="2"
              value={irrigation.description}
              onChange={handleChange}
            />
            {errors.description && (
              <small className="text-danger">{errors.description}</small>
            )}
          </div>

          <div className="col-md-6">
            <label>
              Description (AR)<span className="text-danger">*</span>
            </label>
            <textarea
              name="descriptionAr"
              className="form-control"
              rows="2"
              value={irrigation.descriptionAr}
              onChange={handleChange}
            />
            {errors.descriptionAr && (
              <small className="text-danger">{errors.descriptionAr}</small>
            )}
          </div>

          <div className="col-md-12 mt-3">
            <label>
              Description (FR)<span className="text-danger">*</span>
            </label>
            <textarea
              name="descriptionFr"
              className="form-control"
              rows="2"
              value={irrigation.descriptionFr}
              onChange={handleChange}
            />
            {errors.descriptionFr && (
              <small className="text-danger">{errors.descriptionFr}</small>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="d-flex justify-content-end gap-2 mt-3">
          <button type="submit" className="btn btn-primary">
            Update Irrigation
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
