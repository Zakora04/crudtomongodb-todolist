import express, { Application, Request, Response } from "express";
import mongoose, { model, Schema } from "mongoose";

const app: Application = express();
const port = 4000;

app.use(express.json());

mongoose
  .connect("mongodb://localhost:27017/internsDB")
  .then(() => {
    console.log("Mongodb is Active.");
  })
  .catch((err: any) => {
    console.log("An error occured", err.manage);
  });

interface Todo {
  id: number;
  title: string;
  data: string;
  startDate: string;
  endDate: string;
}

const userSchema = new Schema<Todo>({
  title: { type: String, required: true },
  data: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
});

const Todolist = model<Todo>("myTodo", userSchema);

app.get("/", async (req: Request, res: Response) => {
  res.status(200).json({ message: "API is working successfully" });
});

app.get("/todo", async (req: Request, res: Response) => {
  try {
    const getTodos = await Todolist.find();
    res
      .status(200)
      .json({ message: "All Todos gotten successfully", data: getTodos });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.get("/get-todo/:id", async (req: Request, res: Response) => {
  try {
    // const {id = req.param}
    const getATodo = await Todolist.findById(req.params.id);
    if (!getATodo) {
      return res.status(404).json({ message: "Todo not found" });
    }
    res.status(200).json({ message: "Todo gotten", data: getATodo });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.post("/create-todo", async (req: Request, res: Response) => {
  try {
    const { id, title, data, startDate, endDate } = req.body;

    const checkIfTodoExist = await Todolist.findOne({ id });

    if (checkIfTodoExist) {
      return res.status(400).json({ message: "Todo already exists" });
    }

    const createTodo = await Todolist.create({ title, data, startDate, endDate });
    res
      .status(201)
      .json({
        message: "Todo created successfully",
        todos: { title, data, startDate, endDate },
      });
  } catch {
    const { title, data, startDate, endDate }=req.body
       let theMessage = "Fill all inputs";
       if (!title) theMessage: "Title is required";
       if (!data) theMessage: "Data is required";
       if (!startDate) theMessage: "startDate is required";
       if (!endDate) theMessage: "EndState is required";
    res.status(400).json({ message: theMessage });
  }
});

app.patch("/update-todo/:id", async (req: Request, res: Response) => {
  try {
    const { title, data, startDate, endDate } = req.body as Partial<Todo>;
    const updateTodo = await Todolist.findByIdAndUpdate(
      req.params.id,
      { title, data, startDate, endDate },
      { new: true }
    );

    if (!updateTodo) {
      return res.status(404).json({ message: "Todo not found" });
    }
    res.status(200).json({ message: "Todo update successfully", updateTodo });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});



app.delete("/delete-todo/:id", async (req: Request, res: Response) => {
  try {
    const findToDelete = await Todolist.findByIdAndDelete(req.params.id);

    if (!findToDelete) {
      return res.status(404).json({ message: "Todo not found" });
    }
    res.status(200).json({ message: "Todo deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.delete("/delete-every", async (req: Request, res: Response) => {
  try {
    await Todolist.deleteMany();

    res.status(200).json({ message: "Todolist deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.listen(port, () => {
  console.log(`server is listening to http://localhost:${port}`);
});