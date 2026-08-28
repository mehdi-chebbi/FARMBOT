import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AccountSetupLayout from '@/layouts/AccountSetupLayout';
import FarmLocationSetupPage from './pages/FarmLocationSetup';
import HomeScreen from './pages/Home';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ProfileSetup from './pages/ProfileSetup';
import FarmDetails from './pages/FarmDetails';
import CropParcel from './pages/CropParcel';
import ConfigurationPage from './pages/ConfigurationPage';
import Profile from './pages/Profile';
import Main from './apps/Main';
import Auth from './apps/Auth';
import Chat from './pages/Home/views/Chat';
import Prediction from './pages/Home/views/Prediction';
import Recommendation from './pages/Home/views/Recommendation';
import FarmSection from './pages/Home/sections/FarmSection';
import { getMe } from './api/auth';
import CodeConfirmationPage from './pages/CodeConfirmationPage';
import ForgetPass from './pages/ForgetPass';
import CodeConfirmationPhoneNumberPage from './pages/CodeConfirmationPhoneNumberPage';
import Privacy from './pages/Privacy';
import ResetPasswordPage from './pages/ResetPasswordPage';
export const userContext = React.createContext();

const AppRoutes = () => {
  const [user, setUser] = React.useState(null);
  const [openDrawer, setOpenDrawer] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) getMe().then((res) => setUser(res));
  }, []);

  return (
    <userContext.Provider value={{ user, setUser }}>
      <Router>
        <Routes>
          {user ? (
            <Route
              path="/"
              element={
                <Main
                  user={user}
                  setUser={setUser}
                  setOpenDrawer={setOpenDrawer}
                  openDrawer={openDrawer}
                />
              }
            >
              <Route
                path="/"
                element={<HomeScreen setOpenDrawer={setOpenDrawer} openDrawer={openDrawer} />}
              >
                <Route path=":farmId" element={<FarmSection />}>
                  <Route path="chat" element={<Chat user={user} />} />
                  <Route path="prediction" element={<Prediction />} />
                  <Route path="recommendation" element={<Recommendation user={user} />} />
                </Route>
              </Route>
              <Route path="profile" element={<Profile />} />
            </Route>
          ) : (
            <Route path="/" element={<Auth />}>
              <Route index element={<LoginPage />} />
              <Route path="signup" element={<SignUpPage />} />
              <Route path="code-confirmation" element={<CodeConfirmationPage />} />
              <Route path="confidentialite" element={<Privacy />} />
              <Route path="/forgot-password" element={<ForgetPass />} />
              <Route path="/reset-password"  element={<ResetPasswordPage />} />
              <Route
                path="code-confirmation-phone-number"
                element={<CodeConfirmationPhoneNumberPage />}
              />
            </Route>
          )}

          {user && user?.fullName ? (
            <Route path="/account-setup" element={<AccountSetupLayout />}>
              <Route index element={<FarmLocationSetupPage />} />
              <Route path="farm-details" element={<FarmDetails />} />
              <Route path="crop-parcels" element={<CropParcel />} />
              <Route path="configuration" element={<ConfigurationPage />} />
            </Route>
          ) : user ? (
            <Route path="/account-setup" element={<AccountSetupLayout />}>
              <Route index element={<ProfileSetup />} />
              <Route path="location" element={<FarmLocationSetupPage />} />
              <Route path="farm-details" element={<FarmDetails />} />
              <Route path="crop-parcels" element={<CropParcel />} />
              <Route path="configuration" element={<ConfigurationPage />} />
            </Route>
          ) : null}
        </Routes>
      </Router>
    </userContext.Provider>
  );
};

export default AppRoutes;
