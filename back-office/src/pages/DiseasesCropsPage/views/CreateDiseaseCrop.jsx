import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";

export default function CreateDiseaseCrop({
  setListUpdated,
  close,
  crops,
  diseases,
}) {
  const [diseaseCrop, setDiseaseCrop] = useState({irrigation:false});
  const navigate = useNavigate();

  const handleChange = (e) => {
      let { name, value } = e.target;
   if (["temperatureMin", "temperatureMax", "humidityMin", "humidityMax", "cropId", "diseaseId"].includes(name)) {
    value = value === "" ? null : Number(value);
  }

  // cast boolean
  if (name === "irrigation") {
    value = value === "true"; // string → boolean
  }

    setDiseaseCrop({ ...diseaseCrop, [name]: value });
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log(diseaseCrop);
    
    api
      .post("/disease-crops", diseaseCrop)
      .then((response) => {
        console.log("Crop created successfully:", response.data);
        api.get("/disease-crops").then((res) => {
          setListUpdated(res.data);
          close();
        });
      })
      .catch((error) => {
        console.error("There was an error creating the crop!", error);
      });
  };
  return (
    <div className="p-2">
      <h4 className="text-center">Create Disease Crop</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
          <label>Crop Name</label>
          <select
            required
            name="cropId"
            value={diseaseCrop?.cropId}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select crop</option>
            {crops.map((elem, i) => (
              <option value={elem.cropId}>{elem.cropName}</option>
            ))}
          </select>
        </div>
        <div>
          <label>disease Name</label>
          <select
            required
            name="diseaseId"
            value={diseaseCrop?.diseaseId}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select Disease</option>
            {diseases.map((elem, i) => (
              <option value={elem.diseaseId}>{elem.diseaseName}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Stage</label>
          <select
            required
            name="stage"
            value={diseaseCrop?.stage}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select Stage</option>
            {["init", "grow", "harvest", "late"].map((elem, i) => (
              <option value={elem}>{elem}</option>
            ))}
          </select>
        </div>
        <div>
          <label>temperature Min</label>
          <input
            required
            type="number"
            name="temperatureMin"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>temperature Max</label>
          <input
            required
            type="number"
            name="temperatureMax"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>humidity Min {"(%)"}</label>
          <input
            required
            
            type="number"
            name="humidityMin"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>humidity Max {"(%)"}</label>
          <input
            required
            type="number"
            max={100}
            name="humidityMax"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Irrigation</label>
          <select
            required
            name="irrigation"
            value={diseaseCrop?.irrigation}
            className="form-select"
            onChange={handleChange}
          >
            
            {[false,true].map((elem, i) => (
              <option value={elem}>{JSON.stringify(elem)}</option>
            ))}
          </select>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            onSubmit={handleSubmit}
          >
            Create disease Crop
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
