import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginFamilyPage from './pages/LoginFamilyPage';
import LoginCaregiverPage from './pages/LoginCaregiverPage';
import LoginOwnerPage from './pages/LoginOwnerPage';
import ChooseUserPage from './pages/ChooseUserPage';
import AddResident from "./pages/Resident/AddResident";
import ResidentList from "./pages/ResidentList";
import ResidentDetails from "./pages/Resident/ResidentDetails";
import VisitRequest from "./pages/visit/VisitRequest";
import AdminVisit from "./pages/visit/AdminVisitView";
import EditResident from "./pages/Resident/EditResident";
import FamilyVisitView from "./pages/visit/FamilyVisitView";
import DeactivatedResidentList from "./pages/Resident/DeactivatedResidentList";

DeactivatedResidentList
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/familyLogin" element={<LoginFamilyPage />} />
        <Route path="/caregiverLogin" element={<LoginCaregiverPage />} />
        <Route path="/ownerLogin" element={<LoginOwnerPage />} />
        <Route path="/addResident" element={<AddResident />} />
        <Route path="/residentList" element={<ResidentList />} />
        <Route path="/resident-details" element={<ResidentDetails />} />
        <Route path="/visit-request" element={<VisitRequest />} />
        <Route path="/adminvisit" element={< AdminVisit />} />
        <Route path="/familyVisit" element={< FamilyVisitView />} />
        <Route path="/deactivated-residents" element={< DeactivatedResidentList />} />
        <Route path="/editResident/:residentId" element={<EditResident />} />
        <Route path="/" element={<ChooseUserPage />} />
      </Routes>
    </Router>
  );
}

export default App;

