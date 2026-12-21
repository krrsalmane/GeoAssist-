import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login.jsx';
import ClientDashboard from './pages/client/Dashboard.jsx';
import Sites from './pages/client/Sites.jsx';
import CreateSite from './pages/client/CreateSite.jsx';
import Interventions from './pages/client/Interventions.jsx';
import CreateIntervention from './pages/client/CreateIntervention.jsx';
import TechnicianDashboard from './pages/technician/Dashboard.jsx';
import NearbyInterventions from './pages/technician/NearbyInterventions.jsx';
import MyInterventions from './pages/technician/MyInterventions.jsx';
import InterventionDetails from './components/interventions/InterventionDetails.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />

    <Routes  path="/client" element={
        <ProtectedRoute role="client">
          <ClientDashboard />
        </ProtectedRoute>
      }>
        <Route> </Route>
         <Route> </Route>
          <Route> </Route>
           <Route> </Route>



    </Routes>

    {/* Espace Client */}
    <Route
      path="/client"
      element={
        <ProtectedRoute role="client">
          <ClientDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/client/sites"
      element={
        <ProtectedRoute role="client">
          <Sites />
        </ProtectedRoute>
      }
    />
    <Route
      path="/client/sites/new"
      element={
        <ProtectedRoute role="client">
          <CreateSite />
        </ProtectedRoute>
      }
    />
    <Route
      path="/client/interventions"
      element={
        <ProtectedRoute role="client">
          <Interventions />
        </ProtectedRoute>
      }
    />
    <Route
      path="/client/interventions/new"
      element={
        <ProtectedRoute role="client">
          <CreateIntervention />
        </ProtectedRoute>
      }
    />
    <Route
      path="/client/interventions/:id"
      element={
        <ProtectedRoute role="client">
          <InterventionDetails />
        </ProtectedRoute>
      }
    />

    {/* Espace Technicien */}
    <Route
      path="/technician"
      element={
        <ProtectedRoute role="technicien">
          <TechnicianDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/technician/nearby"
      element={
        <ProtectedRoute role="technicien">
          <NearbyInterventions />
        </ProtectedRoute>
      }
    />
    <Route
      path="/technician/interventions"
      element={
        <ProtectedRoute role="technicien">
          <MyInterventions />
        </ProtectedRoute>
      }
    />
    <Route
      path="/technician/interventions/:id"
      element={
        <ProtectedRoute role="technicien">
          <InterventionDetails />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export default App;
