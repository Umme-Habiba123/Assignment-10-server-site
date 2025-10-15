const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

console.log(process.env.DB_PASS);
console.log(process.env.DB_USER);

// Freelance Task Marketplace
// pass- 4jRi17YBYyM83r6I
// user- freelance_marketplace

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.jbcozto.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// const uri = `mongodb+srv://${process.env.DB_USER}:{process.env.DB_PASS}@cluster0.jbcozto.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const tasksCollection = client.db("taskDB").collection("tasks");

    app.get("/tasks", async (req, res) => {
      const result = await tasksCollection.find().toArray();
      res.send(result);
    });

    app.get("/tasks/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await tasksCollection.findOne(query);
      res.send(result);
    });

    // features task------
    app.get("/featured-tasks", async (req, res) => {
      const result = await tasksCollection
        .find()
        .sort({ deadline: 1 })
        .limit(6)
        .toArray();
      res.send(result)
    });

    app.post("/tasks", async (req, res) => {
      const addTask = req.body;
      const result = await tasksCollection.insertOne(addTask);
      res.send(result);
    });

    // update----
    app.put("/tasks/:id", async (req, res) => {
      const id = req.params.id;
      console.log(id);
      const filter = { _id: new ObjectId(id) }
      const options = { upsert: true };
      const updatedTask = req.body;
      const updatedDoc = {
        $set: updatedTask,
      };
      console.log(updatedDoc);
      const result = await tasksCollection.updateOne(
        filter,
        updatedDoc,
        options
      )

      res.send(result);
    });

    // addd--------
    app.patch('/tasks/bid/:id',async(req, res)=>{
      const {id}=req.params
      console.log(id)
        const result = await tasksCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $inc: { bid: 1 } },
      { returnDocument: "after" }
    )
    res.send(result.value);

    })
   

    app.delete("/tasks/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await tasksCollection.deleteOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful  connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Freelanc MarketPlace runningggggggg...");
});

app.listen(port, () => {
  console.log(`Fleelancing is running port ${port}`);
});
