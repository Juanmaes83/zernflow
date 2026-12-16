/** Restaurant Studio · mensajes de Supabase Auth en español (los que ve el dueño al entrar o registrarse). */
const MAP: Array<[RegExp, string]> = [
  [/invalid login credentials/i, "Correo o contraseña incorrectos."],
  [/email not confirmed/i, "Falta confirmar el correo. Revisa tu bandeja de entrada."],
  [/rate limit/i, "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar."],
  [/user already registered|already been registered/i, "Ese correo ya tiene cuenta. Entra con él."],
  [/password should be at least/i, "La contraseña debe tener al menos 6 caracteres."],
  [/signups not allowed|signup is disabled/i, "El registro está cerrado. Pide una invitación al responsable."],
  [/unable to validate email|invalid email/i, "Ese correo no parece válido."],
  [/network|fetch/i, "Sin conexión. Comprueba internet y vuelve a probar."],
];

export function authErrorEs(message: string | null | undefined): string {
  const m = String(message ?? "");
  for (const [re, es] of MAP) if (re.test(m)) return es;
  return "No se ha podido completar. Inténtalo de nuevo.";
}
