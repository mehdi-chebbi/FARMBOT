import { useContext } from "react";

import { AppProvider } from "@toolpad/core/AppProvider";
import { SignInPage } from "@toolpad/core/SignInPage";
import { useTheme } from "@mui/material/styles";
import { getMe, UserContext } from "../Routes";
import api from "../constant/api";

// preview-start
const providers = [{ id: "credentials", name: "Email and Password" }];
// preview-end

export default function CredentialsSignInPage() {
  const theme = useTheme();
  const { setUser } = useContext(UserContext);

  const signIn = async (provider, formData) => {
    try {
    const email = formData.get("email");
    const password = formData.get("password");

    const res = await api.post(`/auth/login-admin`, { email, password });
    const { access_token, refresh_token } = res.data;

    localStorage.setItem("token", access_token);
    localStorage.setItem("refreshToken", refresh_token);
    setUser(await getMe());
    } catch (error) {
      console.error("Login failed:", error);
      throw new Error("Login failed. Please check your credentials.");
    }
  };
  return (
    // preview-start
    <AppProvider theme={theme}>
      <SignInPage
        signIn={signIn}
        providers={providers}
        slotProps={{
          emailField: { autoFocus: false },
          form: { noValidate: true },
        }}
      />
    </AppProvider>
    // preview-end
  );
}
