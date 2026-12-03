import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getSession, ROLE_HOME, type UserRole } from "../../utils/session";

interface RoleRouteProps {
  role: UserRole;
  element: React.ReactElement;
}

/**
 * Protege un grupo de rutas según el rol.
 * - Sin sesión (o sesión expirada): redirige al inicio de sesión.
 * - Con sesión de otro rol: redirige al panel que le corresponde.
 */
export const RoleRoute: React.FC<RoleRouteProps> = ({ role, element }) => {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    return <Navigate to="/home/login" replace state={{ from: location.pathname }} />;
  }

  if (session.role !== role) {
    return <Navigate to={ROLE_HOME[session.role]} replace />;
  }

  return element;
};
