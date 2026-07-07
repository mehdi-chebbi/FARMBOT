import api from "@/constants/api";




// REGISTER
export async function register(email, password) {
  const res = await api.post(`/auth/register`, { email, password });
  console.log(res.data);
  localStorage.setItem('email', email);

  return res.data;
}
export async function registerPhoneNumber(phoneNumber, password) {
  const res = await api.post(`/auth/register-by-phone-number`, { phoneNumber, password });
  console.log(res.data);
  localStorage.setItem('phoneNumber', phoneNumber);

  return res.data;
}
export async function confirmCodeSmS(phoneNumber, code,setUser) {
  const res = await api.post(`/auth/confirm-sms`, { phoneNumber, code });
  localStorage.setItem('token', res.data.access_token);
  setUser(await getMe());
  return res.data;
}
export async function confirmCode(email, code,setUser) {
  const res = await api.post(`/auth/confirm`, { email, code });
  localStorage.setItem('token', res.data.access_token);
  setUser(await getMe());
  return res.data;
}

// LOGIN
export async function login(email, phoneNumber,password, setUser) {
  const res = await api.post(`/auth/login`, { email, password, phoneNumber });
  const { access_token,  refresh_token } = res.data;
  localStorage.setItem("refreshToken", refresh_token);
  localStorage.setItem('token', access_token);
  setUser(await getMe());
  
}
export async function getMe() {
  const token = localStorage.getItem('token');
  const res = await api.get(`/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
}
// LOGOUT
export function logout() {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  window.location.href = '/'; // Redirect to home or login page
}
