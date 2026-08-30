import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";

// eslint-disable-next-line react/prop-types
const ProtectedRoutes = ({ children, requireRole }) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if(!user) {
            navigate('/login');
            return;
        }
        // eslint-disable-next-line react/prop-types
        if(!requireRole.includes(user.role)) {
            navigate('/unauthorized');
            return;
        }

    }, [user, navigate, requireRole])

   if(!user) return null;
   // eslint-disable-next-line react/prop-types
   if(!requireRole.includes(user.role)) return null;

   return children;
}



export default ProtectedRoutes;