import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginFamilyPage from './pages/LoginFamilyPage';
import LoginCaregiverPage from './pages/LoginCaregiverPage';
import LoginOwnerPage from './pages/LoginOwnerPage';
import ChooseUserPage from './pages/ChooseUserPage';
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import AddResident from "./pages/Resident/AddResident";
import ResidentList from "./pages/ResidentList";
import ResidentDetails from "./pages/Resident/ResidentDetails";
import VisitRequest from "./pages/visit/VisitRequest";
import AdminVisit from "./pages/visit/AdminVisitView";
import EditResident from "./pages/Resident/EditResident";
import FamilyVisitView from "./pages/visit/FamilyVisitView";
import DeactivatedResidents from "./pages/Resident/DeactivatedResidents.jsx"

import Financial from "../src/pages/financial";
import NonFinancial from "../src/pages/nonFinancial";  
import AdminNonFinancial from "../src/pages/adminViewNonfinancial";
import TotalFinancial from "../src/pages/totalFinancialContribution.jsx";

import MedicalRecordAdd from "./pages/MedicalRecordAdd";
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
import ViewAssignmentTable from './pages/ViewAssignmentTable';

import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './components/AdminDashboard';
import CaregiverProtecedRoute from './components/CaregiverProtectedRoute';
import CaregiverLayout from './components/CaregiverLayout';
import AdminViewNonFinancial from '../src/pages/adminViewNonfinancial';
import FamilyLayout from './components/FamilyLayout.jsx';
import ProtectedRouteFamily from './components/ProtectedRouteFamily';

import { useParams } from 'react-router-dom'; // Add useParams for EditEventPage
import EventCRUD from './pages/EventCRUD'; // Event CRUD page import
import ViewEvents from './pages/ViewEvents.jsx';
import EventReport from './pages/EventReport';

import AssignCaregiverEvent from './pages/AssignCaregiverEvent';
import ManageEventAssignments from './pages/ManageEventAssignments';




function App() {
  return (
    <Router>
      <Routes>
      <Route path="/ChooseUserPage" element={<ChooseUserPage />} />
        <Route path="/familyLogin" element={<LoginFamilyPage />} />
        <Route path="/caregiverLogin" element={<LoginCaregiverPage />} />
        <Route path="/ownerLogin" element={<LoginOwnerPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route path="/addResident" element={<AddResident />} />
        <Route path="/residentList" element={<ResidentList />} />
        <Route path="/resident-details" element={<ResidentDetails />} />
        <Route path="/visit-request" element={<VisitRequest />} />
        <Route path="/adminvisit" element={< AdminVisit />} />
        <Route path="/familyVisit" element={< FamilyVisitView />} />
        <Route path="/deactivated-residents" element={<DeactivatedResidents />} />
        <Route path="/editResident/:residentId" element={<EditResident />} />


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

        <Route path="/EventCRUD" element={<EventCRUD />} />
        <Route path="/ViewEvents" element={<ViewEvents />} />
        <Route path="/EventReport" element={<EventReport />} />

        <Route path="/AssignCaregiverEvent" element={<AssignCaregiverEvent/>} />
        <Route path="/ManageEventAssignments" element={<ManageEventAssignments />} />  
        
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
          
          <Route path="/admin/non-financial-contributions" element={<ProtectedRoute> <AdminViewNonFinancial/></ProtectedRoute>}></Route>
          <Route path="/admin/addResident" element={<ProtectedRoute> <AddResident/></ProtectedRoute>}></Route>
          <Route path="/admin/resident-list" element={<ProtectedRoute> <ResidentList/></ProtectedRoute>}></Route>
          <Route path="/admin/visit-requests" element={<ProtectedRoute> <AdminVisit/></ProtectedRoute>}></Route>
          <Route path="/admin/manage-events" element={<ProtectedRoute> <EventCRUD/></ProtectedRoute>}></Route>
          <Route path="/admin/assignCaregiverEvent" element={<ProtectedRoute> <AssignCaregiverEvent/></ProtectedRoute>}></Route>
          <Route path="/admin/ManageEventAssignments" element={<ProtectedRoute> <ManageEventAssignments/></ProtectedRoute>}></Route>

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

      <Route
        path="/family"
        element={
          <ProtectedRouteFamily>
            <FamilyLayout/>
          </ProtectedRouteFamily>
        }
      >
        <Route path="/family/resident-medical-record" element={<MedicalRecordViewFamily/>} />
        <Route path="/family/resident-medications" element={<MedicationViewFamily />} />
        <Route path="/family/visit-list" element={<FamilyVisitView />} />
        <Route path="/family/request-visit" element={<VisitRequest />} />
        <Route path="/family/profile" element={<ResidentDetails />} />
        <Route path="/family/ViewEvents" element={<ViewEvents />} />

      </Route>

        <Route path="/" element={<ChooseUserPage />} />
      </Routes>
    </Router>
  );
}

export default App;