import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginFamilyPage from './pages/LoginFamilyPage';
import LoginCaregiverPage from './pages/LoginCaregiverPage';
import LoginOwnerPage from './pages/LoginOwnerPage';
import ChooseUserPage from './pages/ChooseUserPage';
import Financial from "../src/pages/financial";
import NonFinancial from "../src/pages/nonFinancial";  
import AdminNonFinancial from "../src/pages/adminViewNonfinancial";
import TotalFinancial from "../src/pages/totalFinancialContribution.jsx";
import MedicalRecordAdd from './pages/MedicalRecordAdd.jsx';
import MedicalRecordEdit from "./pages/MedicalRecordEdit";
import MedicationAdd from "./pages/MedicationAdd"
import MedicalRecordViewAdmin from "./pages/MedicalRecordViewAdmin"
import MedicationViewAdmin from "./pages/MedicationViewAdmin"
import MedicalRecordHistory from "./pages/MedicalRecordHistory"
import MedicationEdit from "./pages/MedicationEdit";
import MedicalRecordViewFamily from './pages/MedicalRecordViewFamily';
import MedicationViewFamily from './pages/MedicationViewFamily';
import MedicalRecordViewCaregiver from './pages/MedicalRecordViewCaregiver';
import MedicationViewCaregiver from './pages/MedicationViewCaregiver';
import NonFinancialUpdation from "../src/pages/nonFinancialUpdatation.jsx";
import MainContribution from "../src/pages/contributeMainPage.jsx";  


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
        <Route path="/nonFinUpdate" element={<NonFinancialUpdation/>} />
        <Route path="/nonFinUpdate/:id" element={<NonFinancialUpdation/>} /> {/* Added dynamic route */}
        <Route path="/mainContributionPage" element={<MainContribution/>} />

     <Route path="/medicalRecordAdd" element={<MedicalRecordAdd/>}/>
        <Route path="/medicationAdd" element={<MedicationAdd/>}/>
        <Route path="/medicalRecordViewAdmin" element={<MedicalRecordViewAdmin/>}/>
        <Route path="/medicationViewAdmin" element={<MedicationViewAdmin/>}/>
        <Route path="/medicalRecordEdit/:recordId" element={<MedicalRecordEdit/>}/>
        <Route path="/medicationEdit/:medicationId" element={<MedicationEdit />} />
        <Route path="/medicalRecordHistory" element={<MedicalRecordHistory/>}/>
        <Route path="/medicalRecordViewFamily" element={<MedicalRecordViewFamily/>}/>
        <Route path="/medicationViewFamily" element={<MedicationViewFamily/>}/>
        <Route path="/medicalRecordViewCaregiver" element={<MedicalRecordViewCaregiver/>}/>
        <Route path="/medicationViewCaregiver" element={<MedicationViewCaregiver/>}/>
        

        <Route path="/" element={<ChooseUserPage />} />
      </Routes>
    </Router>
  );
}

export default App;