import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function EditCrop({ setListUpdated, close, crop }) {
    const [cropData, setCropData] = useState({
    cropName: crop?.cropName || "",
    cropNameAr: crop?.cropNameAr || "",
    cropNameFr: crop?.cropNameFr || "",
  });
 const [errors, setErrors] = useState({});
  const [description, setDescription] = React.useState("");
  const navigate = useNavigate();
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCropData((prev) => ({ ...prev, [name]: value }));

    // clear error for this field when user types
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

   const handleSubmit = (e) => {
    e.preventDefault();  
    // validation
    let newErrors = {};
    if (!cropData.cropName.trim())
      newErrors.cropName = "Crop Name (EN) is required.";
    if (!cropData.cropNameAr.trim())
      newErrors.cropNameAr = "Crop Name (AR) is required.";
    if (!cropData.cropNameFr.trim())
      newErrors.cropNameFr = "Crop Name (FR) is required.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    api
      .patch("/crops/update-one/" + crop.cropId, cropData)
      .then((response) => {
        toast.success("Crop updated successfully ✅");
        api.get("/crops/get-all").then((res) => {
          setListUpdated(res.data);
          close();
        });
      })
      .catch((error) => {
        toast.error("Error updating crop ❌");
        console.error("There was an error updating the crop!", error);
      });
  };
  return (
    <div className="p-2">
      <h4 className="text-center">Edit Crop</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
           Crop Name (EN) <span className="text-danger">*</span>
          <input
            
            type="text"
            name="cropName"
            value={cropData.cropName}
            className="form-control"
            onChange={handleChange}
          />
                   {errors.cropName && (
            <small className="text-danger">{errors.cropName}</small>
          )}

        </div>

        <div>
          <label>    Crop Name (AR) <span className="text-danger">*</span></label>
          <input
            type="text"
            name="cropNameAr"
            value={cropData.cropNameAr}
            className="form-control"
            onChange={handleChange}
          />
            {errors.cropNameAr && (
            <small className="text-danger">{errors.cropNameAr}</small>
          )}
        </div>

        <div>
          <label> Crop Name (FR) <span className="text-danger">*</span></label>
          <input
            type="text"
            name="cropNameFr"
            value={cropData.cropNameFr}
            className="form-control"
            onChange={handleChange}
          />
          {errors.cropNameFr && (
            <small className="text-danger">{errors.cropNameFr}</small>
          )}
        </div>

        <div className="d-flex justify-content-end gap-2 mt-2">
          <button type="submit" className="btn btn-primary">
            Save Crop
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
