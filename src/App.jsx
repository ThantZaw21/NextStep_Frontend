import { Routes, Route } from "react-router-dom";
import Register from "./features/auth/pages/Register";
import VerifyOtp from "./features/auth/pages/VerifyOtp";
import Login from "./features/auth/pages/Login";
import CompanyRegister from "./features/auth/pages/CompanyRegister";
import HomePage from "./features/home/pages/HomePage";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicLandingPage from "./features/home/pages/PublicLandingPage";
function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLandingPage />} />
      <Route path="/home" element={<ProtectedRoute />}>
        <Route index element={<HomePage />} />
      </Route>
      <Route path="/register" element={<Register />} />
      <Route path="/company/register" element={<CompanyRegister />} />
      <Route path="/verify-email" element={<VerifyOtp />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  );
}

export default App;
