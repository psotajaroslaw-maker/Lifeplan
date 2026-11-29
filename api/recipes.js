export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const required = [
  "AI_ENABLED",
  "ALLOWED_USER_ID",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "AI_MONTHLY_BUDGET_PLN",
  "SUPABASE_SECRET_KEY",
  "OPENAI_API_KEY"
];
  ];

  const configured = required.every(
    key => Boolean(process.env[key])
  );

  if (req.method === "GET") {
    return res.status(200).json({
      application: "LifePlan 2.0",
      configured,
      ai: "inactive",
      security: "auth-check"
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  if (!configured) {
    return res.status(503).json({
      error: "Brak konfiguracji serwera"
    });
  }

  const auth = req.headers.authorization || "";

  if (!auth.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Wymagane logowanie"
    });
  }

  try {
    const response = await fetch(
      process.env.SUPABASE_URL + "/auth/v1/user",
      {
        headers: {
          apikey: process.env.SUPABASE_PUBLISHABLE_KEY,
          Authorization: auth
        }
      }
    );

    if (!response.ok) {
      return res.status(401).json({
        error: "Nieprawidlowa sesja"
      });
    }

    const user = await response.json();

    if (user.id !== process.env.ALLOWED_USER_ID) {
      return res.status(403).json({
        error: "Brak dostepu do AI"
      });
    }

    return res.status(200).json({
      status: "ok",
      authorized: true,
      ai: "inactive",
      message: "Dostep zweryfikowany"
    });

  } catch {
    return res.status(503).json({
      error: "Blad weryfikacji"
    });
  }
}
