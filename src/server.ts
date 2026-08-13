import "dotenv/config";
import express from "express";
import userRouter from "./modules/users/routes/user.route"
import { errorHandler } from "./middlewares/error.middleware";
import { createUserWorker } from "./modules/users/queues/user.queue";

const app = express();

const PORT = 3000;

app.use(express.json());
app.use('/users', userRouter);
app.use(errorHandler)

app.get("/", (_, res) => {
    res.json({
        message: "Hello TypeScript + Express!"
    });
});

const userWorker = createUserWorker();

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

process.on('SIGTERM', () => userWorker.close());
process.on('SIGINT', () => userWorker.close());