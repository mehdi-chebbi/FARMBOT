import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";

export default function EditCrop({ setListUpdated, close, diseaseCrop,crops,diseases }) {
 const [auxDiseaseCrop,setAuxDiseaseCrop]=useState(diseaseCrop)
  const navigate = useNavigate();
  console.log(auxDiseaseCrop);
  
  const handleChange = (e) => {
     let { name, value } = e.target;
   if (["temperatureMin", "temperatureMax", "humidityMin", "humidityMax", "cropId", "diseaseId"].includes(name)) {
    value = value === "" ? null : Number(value);
  }

  // cast boolean
  if (name === "irrigation") {
    value = value === "true"; //  string → boolean
  }
    setAuxDiseaseCrop({...auxDiseaseCrop,[name]:value});
  };
  console.log(diseaseCrop);
  

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    let dc={...auxDiseaseCrop}
    delete dc.Disease
    delete dc.crop
    console.log(dc);
    
    api
      .patch("/disease-crops/"+auxDiseaseCrop.id, dc)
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
      <h4 className="text-center">Edit Crop</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
          <label>Crop Name</label>
          <select
            required
            name="cropId"
            value={auxDiseaseCrop?.cropId}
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
            value={auxDiseaseCrop?.diseaseId}
            className="form-select"
            onChange={handleChange}
          >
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
            value={auxDiseaseCrop?.stage}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select Disease</option>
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
              value={auxDiseaseCrop?.temperatureMin}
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
            value={auxDiseaseCrop?.temperatureMax}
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
            value={auxDiseaseCrop?.humidityMin}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>humidity Max {"(%)"}</label>
          <input
            required
            type="number"
            name="humidityMax"
            max={100}
            className="form-control"
            value={auxDiseaseCrop?.humidityMax}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Irrigation</label>
          <select
            required
            name="irrigation"
            value={auxDiseaseCrop?.irrigation}
            className="form-select"
            onChange={handleChange}
          >
            <option value={null}>select Disease</option>
            {[true,false].map((elem, i) => (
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
            Save Crop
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
