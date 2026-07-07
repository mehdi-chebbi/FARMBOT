import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function CreateCrop({ setListUpdated, close }) {
  const [crop, setCrop] = useState({
    cropName: "",
    cropNameAr: "",
    cropNameFr: "",
  });
    const [errors, setErrors] = useState({});
  const [description, setDescription] = React.useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCrop((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({ ...prev, [name]: "" }));
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    let newErrors = {};
    if (!crop.cropName.trim()) newErrors.cropName = "Crop Name (EN) is required.";
    if (!crop.cropNameAr.trim()) newErrors.cropNameAr = "Crop Name (AR) is required.";
    if (!crop.cropNameFr.trim()) newErrors.cropNameFr = "Crop Name (FR) is required.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    api
      .post("/crops/create", {
        cropName: crop.cropName,
        cropNameAr: crop.cropNameAr,
        cropNameFr: crop.cropNameFr,
      })
      .then((response) => {
        console.log("Crop created successfully:", response.data);
         toast.success("Crop created successfully ✅", {
          position: "top-right",
          autoClose: 3000,
        });

        api.get("/crops/get-all").then((res) => {
          setListUpdated(res.data);
          close();
        });
      })
      .catch((error) => {
         toast.error("Error creating crop ❌", {
          position: "top-right",
          autoClose: 3000,
        });
        console.error("There was an error creating the crop!", error);
      });
  };
  return (
    <div className="p-2">
   
      <h4 className="text-center">CreateCrop</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
          <label>
            Crop Name (EN)<span className="text-danger">*</span>
          </label>
          <input
            type="text"
            name="cropName"
            className="form-control"
            value={crop.cropName}
            onChange={handleChange}
          />
       {errors.cropName && <small className="text-danger">{errors.cropName}</small>}
        </div>

        <div>
          <label>Crop Name (AR) <span className="text-danger">*</span></label>
          <input
            type="text"
            name="cropNameAr"
            className="form-control"
            value={crop.cropNameAr}
            onChange={handleChange}
          />
           {errors.cropNameAr && <small className="text-danger">{errors.cropNameAr}</small>}
        </div>

        <div>
          <label>Crop Name (FR) <span className="text-danger">*</span></label>
          <input
            type="text"
            name="cropNameFr"
            className="form-control"
            value={crop.cropNameFr}
            onChange={handleChange}
          />
            {errors.cropNameFr && <small className="text-danger">{errors.cropNameFr}</small>}
        </div>

        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            onSubmit={handleSubmit}
          >
            Create Crop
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
