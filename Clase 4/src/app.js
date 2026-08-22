import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import passport from "./config/passport.config.js";

import sessionsRouter
  from "./routes/sessions.router.js";



const app = express();

const PORT =
  process.env.PORT || 3000;


// ======================================================
// MIDDLEWARES
// ======================================================

app.use(
  express.json()
);

app.use(
  cookieParser()
);


// ======================================================
// PASSPORT
// ======================================================

app.use(
  passport.initialize()
);


// ======================================================
// ROUTES
// ======================================================

app.use(
  "/api/sessions",
  sessionsRouter
);


// ======================================================
// HEALTH CHECK
// ======================================================

app.get(
  "/",
  (req, res) => {

    res.json({
      status: "success",
      message:
        "API funcionando"
    });

  }
);


// ======================================================
// DATABASE + SERVER
// ======================================================

mongoose
  .connect(
    process.env.MONGO_URL
  )

  .then(() => {

    console.log(
      "MongoDB conectado"
    );


    app.listen(
      PORT,
      () => {

        console.log(
          `Servidor escuchando en puerto ${PORT}`
        );

      }
    );

  })

  .catch((error) => {

    console.error(
      "Error conectando a MongoDB:",
      error
    );

  });