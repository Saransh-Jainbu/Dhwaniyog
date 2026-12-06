import axios from "axios";
import { auth } from "./authentication";

// Attach the signed-in user's Firebase ID token to every request axios makes.
axios.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
