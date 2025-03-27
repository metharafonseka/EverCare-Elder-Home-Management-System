import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginFamilyPage from './pages/LoginFamilyPage';
import LoginCaregiverPage from './pages/LoginCaregiverPage';
import LoginOwnerPage from './pages/LoginOwnerPage';
import ChooseUserPage from './pages/ChooseUserPage';
import Financial from "../src/pages/financial";
import NonFinancial from "../src/pages/nonFinancial";  
import AdminNonFinancial from "../src/pages/adminViewNonfinancial";
import TotalFinancial from "../src/pages/totalFinancialContribution.jsx";
import MedicalRecordAdd from "./Pages/MedicalRecordAdd";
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
import AddCaregiver from './pages/AddCaregiver';
import DeleteCaregiver from './pages/DeleteCaregiver';
import AssignCaregiver from './pages/AssignCaregiver';
import ManageAssignments from './pages/ManageAssignments';
import ViewAssignmentTable from './pages/ViewAssignmentTable'; // Updated import
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './components/AdminDashboard';
import CaregiverProtecedRoute from './components/CaregiverProtectedRoute';
import CaregiverLayout from './components/CaregiverLayout';


function App() {
  return (
    <Router>
      <Routes>
      <Route path="/ChooseUserPage" element={<ChooseUserPage />} />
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
        
        <Route path="/AddCaregiver" element={<AddCaregiver />} />
        <Route path="/DeleteCaregiver" element={<DeleteCaregiver />} />
        <Route path="/AssignCaregiver" element={<AssignCaregiver />} />
        <Route path="/ManageAssignments" element={<ManageAssignments />} />
        <Route path="/ViewAssignmentTable" element={<ViewAssignmentTable />} />
        <Route path="/AdminDashboard" element={<AdminDashboard />} />
        
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin23" element={<ProtectedRoute> <AdminLayout /></ProtectedRoute>}></Route>
          <Route path="/admin/add-caregiver" element={<ProtectedRoute> <AddCaregiver /></ProtectedRoute>}></Route>
          <Route path="/admin/caregiver-list" element={<ProtectedRoute> <DeleteCaregiver/></ProtectedRoute>}></Route>
          <Route path="/admin/assign-caregiver" element={<ProtectedRoute> <AssignCaregiver/></ProtectedRoute>}></Route>
          <Route path="/admin/manage-assignments" element={<ProtectedRoute> <ManageAssignments/></ProtectedRoute>}></Route>
          <Route path="/admin/Dashboard" element={<ProtectedRoute> <AdminDashboard/></ProtectedRoute>}></Route>
          <Route path="/admin/medical-records" element={<ProtectedRoute> <MedicalRecordViewAdmin/></ProtectedRoute>}></Route>
          <Route path="/admin/medical-record-history" element={<ProtectedRoute> <MedicalRecordHistory/></ProtectedRoute>}></Route>
          <Route path="/admin/medications" element={<ProtectedRoute> <MedicationViewAdmin/></ProtectedRoute>}></Route>

          {/* Add more admin routes here */}
        </Route>

          {/* Caregiver Routes */}
      <Route
        path="/caregiver"
        element={
          <CaregiverProtecedRoute>
            <CaregiverLayout />
          </CaregiverProtecedRoute>
        }
      >
        <Route path="/caregiver/assignments" element={<ViewAssignmentTable/>} />
        <Route path="/caregiver/medical-records" element={<MedicalRecordViewCaregiver />} />
        <Route path="/caregiver/medications" element={<MedicationViewCaregiver/>} />
      </Route>

        <Route path="/" element={<ChooseUserPage />} />
      </Routes>
    </Router>
  );
}

export default App;