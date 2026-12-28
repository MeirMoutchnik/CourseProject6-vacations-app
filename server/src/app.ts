import express from "express";
import vacationRoutes from "./routes/VacationRoutes";
import userRoutes from "./routes/UserRoutes";
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());

app.use("/vacations", vacationRoutes);
app.use("/users", userRoutes);

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});