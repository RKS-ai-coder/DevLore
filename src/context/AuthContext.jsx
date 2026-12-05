import { useState } from "react";
import Storage from "../utils/Storage";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() =>
    Storage.get("currentUser", { session: true })
  );

  const login = (userProfile) => {
    Storage.set("currentUser", userProfile, { session: true });
    setCurrentUser(userProfile);
  };

  const logout = () => {
    Storage.remove("currentUser", { session: true });
    setCurrentUser(null);
  };

  const updateUser = (updatedUser) => {
    Storage.set("currentUser", updatedUser, { session: true });
    setCurrentUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
