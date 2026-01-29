function addBlog() {
  const title = document.getElementById("title").value;
  const content = document.getElementById("content").value;

  fetch("/api/blogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content })
  })
  .then(() => {
    loadBlogs();
  });
}

function loadBlogs() {
  fetch("/api/blogs")
    .then(res => res.json())
    .then(data => {
      const blogDiv = document.getElementById("blogs");
      blogDiv.innerHTML = "";

      data.forEach(blog => {
        blogDiv.innerHTML += `
          <h4>${blog.title}</h4>
          <p>${blog.content}</p>
          <hr>
        `;
      });
    });
}

loadBlogs();
