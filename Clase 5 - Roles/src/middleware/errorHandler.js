// ======================================================
// Manejo de errores básico
// Se monta al final (después de las rutas) para capturar
// cualquier error no manejado y devolver una respuesta JSON
// legible en lugar de romper la respuesta con un 500 genérico.
// ======================================================

export const errorHandler = (err, req, res, next) => {
  console.error("❌ Error capturado por el handler:", err);

  const statusCode = err.statusCode || err.status || 500;

  return res.status(statusCode).json({
    status: "error",
    message: err.message || "Error interno del servidor",
    // En desarrollo mostramos el detalle (stack + causes) para poder depurar.
    ...(process.env.NODE_ENV !== "production" && {
      detail: err.detail || err.message,
      stack: err.stack
    })
  });
};
