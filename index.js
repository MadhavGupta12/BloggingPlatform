const express = require("express");
const app = express();

app.use(express.static("public"));
app.use(express.json());

// temporary blog storage
let blogs = [];

// get all blogs
app.get("/api/blogs", (req, res) => {
  res.json(blogs);
});

// add new blog
app.post("/api/blogs", (req, res) => {
  const blog = {
    title: req.body.title,
    content: req.body.content
  };
  blogs.push(blog);
  res.json({ message: "Blog added successfully" });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log("Server running at http://localhost:3000");
});
