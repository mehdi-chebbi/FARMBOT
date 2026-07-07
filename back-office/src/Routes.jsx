import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Import page components

import CredentialsSignInPage from "./pages/Login";
import Auth from "./apps/Auth";
import Main from "./apps/Main";
import DiseasesPage from "./pages/DiseasesPage";
import CropsPage from "./pages/CropsPage";
import UsersPage from "./pages/UsersPage";
import UsersList from "./pages/UsersPage/views/UsersList";
import DiseaseList from "./pages/DiseasesPage/views/DiseaseList";
import CropsList from "./pages/CropsPage/views/CropList";

import DiseaseCropsPage from "./pages/DiseasesCropsPage";
import DiseaseCropsList from "./pages/DiseasesCropsPage/views/DiseaseCropList";
import SubstancePage from "./pages/SubstancePage";
import SubstancesList from "./pages/SubstancePage/views/SubstanceList";
import RecommendationsPage from "./pages/RecommendationPags";
import RecommendationsList from "./pages/RecommendationPags/views/RecommendationList";
import FeedbackMessages from "./pages/FeedbackMessages";
import IrrigationPage from "./pages/IrrigationPage";
import FeedbackList from "./pages/FeedbackMessages/views/FeedbackList";
import IrrigationList from "./pages/IrrigationPage/views/IrrigationList";
import PredictionFeedbackList from "./pages/PredictionFeedback/views/PredictionFeedbackList";
import PredictionFeedback from "./pages/PredictionFeedback";
import api from "./constant/api";

export const UserContext = React.createContext(null);
export async function getMe() {
  const token = localStorage.getItem("token");
  const res = await api.get(`/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
}
const AppRoutes = () => {
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (localStorage.getItem("token")) {
      getMe().then((userData) => {
        setUser(userData);
      });
    }
  }, []);
  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Router>
        <Routes>
          {user ? (
            <Route path="/" element={<Main user={user} setUser={setUser} />}>
              <Route index element={<div>Welcome to the Dashboard</div>} />
              <Route path="crops/*" element={<CropsPage />}>
                <Route index element={<CropsList />} />
              </Route>
              <Route path="diseases/*" element={<DiseasesPage />}>
                <Route index element={<DiseaseList />} />
              </Route>
              <Route path="diseases-crops/*" element={<DiseaseCropsPage />}>
                <Route index element={<DiseaseCropsList />} />
              </Route>
              <Route path="substances/*" element={<SubstancePage />}>
                <Route index element={<SubstancesList />} />
              </Route>
              <Route path="recommendation/*" element={<SubstancePage />}>
                <Route index element={<SubstancesList />} />
              </Route>
              <Route path="irrigations/*" element={<IrrigationPage />}>
                <Route index element={<IrrigationList />} />
              </Route>
              <Route path="recommendations/*" element={<RecommendationsPage />}>
                <Route index element={<RecommendationsList />} />
              </Route>
              <Route path="users/*" element={<UsersPage />}>
                <Route index element={<UsersList />} />
              </Route>
              <Route path="feedback-messages/*" element={<FeedbackMessages />}>
                <Route index element={<FeedbackList />} />
              </Route>
              <Route
                path="feedback-prediction/*"
                element={<PredictionFeedback />}
              >
                <Route index element={<PredictionFeedbackList />} />
              </Route>
            </Route>
          ) : (
            <Route path="/" element={<Auth />}>
              <Route index element={<CredentialsSignInPage />} />
            </Route>
          )}
        </Routes>
      </Router>
    </UserContext.Provider>
  );
};

export default AppRoutes;
