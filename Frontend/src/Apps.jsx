import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./Components/ProtectedRoute";  // Default import
import Home from "./Components/Home";
import Dashboard from "./Components/Dashboard";
import AdminDashboard from "./Components/AdminDashboard";
import NewCustomer from "./Pages/NewCustomer";
import Customers from "./Pages/Customers";
import SolvedRepairs from "./Pages/SolvedRepairs";
import UnsolvedRepairs from "./Pages/UnsolvedRepairs";
import TakenRepairs from "./Pages/TakenRepairs";
import TechnicianPerformance from "./Pages/TechnicianPerformance";
import AllCustomers from "./Pages/AllCustomers";
import ServiceBudget from "./Pages/ServiceBudget";
import ItemCost from "./Pages/ItemCost";
import ItemProfit from "./Pages/ItemProfit";
import SignIn from "./Components/SignIn";
import SignUp from "./Components/SignUp";
import Messages from "./Components/messages";
import InventoryPage from "./Pages/InventoryPage";
import ExpensesPage from "./Pages/ExpensesPage";
import NetIncomePage from "./Pages/NetIncomePage";
import Invoice from"./Pages/Invoice";
import UserManagement from "./Pages/UserManagement";
import Profile from "./Pages/Profile";
import StudentRegistration from "./Pages/StudentRegistration";
import StudentsList from './pages/StudentsList';
import Examinations from "./Pages/Examinations";
import TrainingFinance from './Pages/TrainingFinance';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signIn" element={<SignIn />} />
        <Route path="/signUp" element={<SignUp />} />
        
        {/* SuperAdmin Only Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/allCustomers" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <AllCustomers />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/technicianPerformance" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <TechnicianPerformance />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/user-management" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <UserManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/serviceBudget" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <ServiceBudget />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/itemCost" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <ItemCost />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/itemProfit" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <ItemProfit />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/expensesPage" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <ExpensesPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/training-register" 
          element={<StudentRegistration />
          } 
        />
        <Route 
          path="/netIncomePage" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <NetIncomePage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/training-students" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <StudentsList />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/examinations" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <Examinations />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/training-finance" 
          element={
            <ProtectedRoute requiredRole="superadmin">
              <TrainingFinance />
            </ProtectedRoute>
          } 
        />
        
        {/* Admin Only Routes (Admin and Superadmin can access) */}
        <Route 
          path="/adminDashboard" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Routes for Both Admin and SuperAdmin */}
        <Route 
          path="/newCustomer" 
          element={
            <ProtectedRoute requiredRole="admin">
              <NewCustomer />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/invoice" 
          element={
            <ProtectedRoute requiredRole="admin">
              <Invoice />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/customers" 
          element={
            <ProtectedRoute requiredRole="admin">
              <Customers />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/solvedRepairs" 
          element={
            <ProtectedRoute requiredRole="admin">
              <SolvedRepairs />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/unsolvedRepairs" 
          element={
            <ProtectedRoute requiredRole="admin">
              <UnsolvedRepairs />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/takenRepairs" 
          element={
            <ProtectedRoute requiredRole="admin">
              <TakenRepairs />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/inventoryPage" 
          element={
            <ProtectedRoute requiredRole="admin">
              <InventoryPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/messages" 
          element={
            <ProtectedRoute requiredRole="admin">
              <Messages />
            </ProtectedRoute>
          } 
        />
        
        {/* Add a 404 route */}
        <Route 
          path="*" 
          element={
            <div className="flex items-center justify-center min-h-screen">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-800">404</h1>
                <p className="mt-2 text-gray-600">Page not found</p>
              </div>
            </div>
          } 
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;