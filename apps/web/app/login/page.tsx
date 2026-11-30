// Login de dueños de negocio (auth Fase 1): un solo botón,
// "Entrar con Google". Solo Google, nada de magic link.
// El cliente final NO tiene login: entra por su link /confirmar/[id].
// ?next=<ruta> — a dónde volver tras el login (p. ej. /negocio/<slug>).
// ?error=state|google — el callback de la API redirige aquí si falla.
import { Suspense } from "react";
import PageShell from "../../components/landing/PageShell";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <PageShell showNav={false}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </PageShell>
  );
}
