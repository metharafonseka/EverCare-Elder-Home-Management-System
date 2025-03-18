import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginFamilyPage from './pages/LoginFamilyPage';
import LoginCaregiverPage from './pages/LoginCaregiverPage';
import LoginOwnerPage from './pages/LoginOwnerPage';
import ChooseUserPage from './pages/ChooseUserPage';
import Financial from "../src/pages/financial";
import NonFinancial from "../src/pages/nonFinancial";  
import AdminNonFinancial from "../src/pages/adminViewNonfinancial";
import TotalFinancial from "../src/pages/totalFinancialContribution.jsx";





function App() {
  return (
    <Router>
      <Routes>
        <Route path="/familyLogin" element={<LoginFamilyPage />} />
        <Route path="/caregiverLogin" element={<LoginCaregiverPage />} />
        <Route path="/ownerLogin" element={<LoginOwnerPage />} />


        <Route path="/fin" element={<Financial/>} />
     <Route path="/nonfin" element={<NonFinancial/>} />
     <Route path="/adminNonfin" element={<AdminNonFinancial/>} />
     <Route path="/totalFin" element={<TotalFinancial/>} />

        <Route path="/" element={<ChooseUserPage />} />
      </Routes>
    </Router>
  );
}

export default App;

