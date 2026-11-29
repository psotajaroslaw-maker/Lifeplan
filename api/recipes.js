export default function handler(req, res) {
  return res.status(200).json({
    status: "ok",
    application: "LifePlan 2.0",
    ai: "inactive",
    message: "Modul AI gotowy do konfiguracji"
  });
}
