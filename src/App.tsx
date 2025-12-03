import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Vault from './pages/Vault';

function AppContent() {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Vault /> : <Login />;
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
