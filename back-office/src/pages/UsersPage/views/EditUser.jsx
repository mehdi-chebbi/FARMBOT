import React, { useState } from "react";
import api from "../../../constant/api";
import { useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

export default function EditUser({ setListUpdated, close, user, roles }) {
  const {password,...rest}=user
  const [auxUser, setAuxUser] = useState(rest);
  const navigate = useNavigate();

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (["substanceId", "diseaseCropId", "frequence", "dose"].includes(name)) {
      value = value === "" ? null : Number(value);
    }

    setAuxUser({ ...auxUser, [name]: value });
  };
console.log(user,"user");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    let aux = { ...auxUser };
 
    console.log(aux);

    api
      .patch("/users/update-by-admin/" + auxUser.userId, aux)
      .then((response) => {
        console.log("Crop created successfully:", response.data);
        api.get("/users/all-users").then((res) => {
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
      <h4 className="text-center">Edit User</h4>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
        <div>
          <label>FullName</label>
          <input
            required
            value={auxUser.fullName}
            type="text"
            name="fullName"
            className="form-control"
            onChange={handleChange}
          />
        </div>

        <div>
          <label>email</label>
          <input
            required
            value={auxUser.email}
            type="email"
            name="email"
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Password</label>
          <input
            
            type="text"
            name="password"
            value={auxUser?.password}
            className="form-control"
            onChange={(e)=>{
                  const value = e.target.value;
                  
                  setAuxUser({ ...auxUser, password: value });
            }}
          />
        </div>
        <div>
          <label>Phone number</label>
          <PhoneInput
            placeholder="Enter phone number"
            value={auxUser.phoneNumber}
            onChange={(value)=>{
                  console.log(value);
                  
                  setAuxUser({ ...auxUser, phoneNumber: value });
            }}
            
            defaultCountry="TN" // كود الدولة الإفتراضي (تونس)
            international // يضيف + و country code
          />
        </div>
        <div>
          <label>Role</label>
          <select
            required
            name="role"
            value={auxUser?.role}
            className="form-select"
            onChange={handleChange}
          >
            {roles.map((elem, i) => (
              <option value={elem}>{elem}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Organization</label>
          <input
            required
            value={auxUser.organization}
            type="text"
            name="organization"
            className="form-control"
            onChange={handleChange}
          />
        </div>

        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            onSubmit={handleSubmit}
          >
            Save User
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
