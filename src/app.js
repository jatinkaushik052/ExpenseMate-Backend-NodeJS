const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const groupRoutes = require("./routes/group.routes");
const invitationRoutes = require("./routes/invitation.routes");
const expenseRoutes = require("./routes/expense.routes");
const balanceRoutes = require("./routes/balance.routes");
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("../swagger-output.json");
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api", invitationRoutes);
app.use("/api", expenseRoutes);
app.use("/api", balanceRoutes);
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerFile)
);
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "ExpenseMate Backend Running 🚀",
    });
});

module.exports = app;