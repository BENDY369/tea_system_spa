import React from "react";
import { useNavigate } from "react-router-dom";
import { getSession, ROLE_HOME } from "../../utils/session";

// Ruta desconocida: si hay sesión va al panel de su rol; si no, a la página de inicio.
export function RedirectorHome() {
  const navigate = useNavigate();

  React.useEffect(() => {
    const session = getSession();
    navigate(session ? ROLE_HOME[session.role] : "/home", { replace: true });
  }, [navigate]);

  return null;
}
