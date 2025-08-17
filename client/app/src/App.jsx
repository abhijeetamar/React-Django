import { useEffect, useState } from "react";
import "./App.css";
import Signup from "./components/Signup";
import Login from "./components/Login";


function App() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [releaseyear, setReleaseYear] = useState(0);
  const [newTitle, setNewTitle] = useState({}); // store new titles by book id

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/books/");
      const data = await response.json();
      setBooks(data);
    } catch (err) {
      console.log(err);
    }
  };

  const addBook = async () => {
    const bookData = {
      title,
      release_year: releaseyear,
    };
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/books/create/",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify(bookData),
        }
      );

      const data = await response.json();
      setBooks((prev) => [...prev, data]);
    } catch (err) {
      console.log(err);
    }
  };

  const updateBook = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${id}/`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          title: newTitle[id],
        }),
      });

      if (response.ok) {
        fetchBooks(); // refresh list
      }
    } catch (err) {
      console.log(err);
    }
  };

  const deleteBook = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${id}/`, {
        method: "DELETE",
      });

      if (response.ok) {
        setBooks((prev) => prev.filter((book) => book.id !== id));
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <div>
        <h1>Book Website</h1>
        <input
          type="text"
          placeholder="Book Title"
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="number"
          placeholder="Release Year"
          onChange={(e) => setReleaseYear(e.target.value)}
        />
        <button onClick={addBook}>Add Book</button>
      </div>

      <div>
        <h2>Books List</h2>
        <ul>
          {books.map((book) => (
            <li key={book.id}>
              {book.title} ({book.release_year})
              <input
                type="text"
                placeholder="New Title..."
                onChange={(e) =>
                  setNewTitle((prev) => ({ ...prev, [book.id]: e.target.value }))
                }
              />
              <button onClick={() => updateBook(book.id)}>Update</button>
              <button onClick={() => deleteBook(book.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default App;
