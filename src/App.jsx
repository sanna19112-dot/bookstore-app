import { useEffect, useMemo, useState } from "react";
import "./App.css";

const DB_URL = import.meta.env.VITE_FIREBASE_DB_URL;

export default function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    author: "",
    year: "",
    isbn: "",
    price: "",
  });

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    loadBooks();
  }, []);

  async function loadBooks() {
    setLoading(true);
    try {
      const res = await fetch(`${DB_URL}/books.json`);
      const data = await res.json();

      if (!data) {
        setBooks([]);
      } else {
        const bookArray = Object.entries(data).map(([id, book]) => ({
          id,
          ...book,
        }));
        setBooks(bookArray);
      }
    } catch (err) {
      setError("Failed to load books");
    }
    setLoading(false);
  }

  async function addBook(e) {
    e.preventDefault();

    try {
      const res = await fetch(`${DB_URL}/books.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();

      setBooks([{ id: result.name, ...form }, ...books]);

      setForm({
        title: "",
        author: "",
        year: "",
        isbn: "",
        price: "",
      });
    } catch (err) {
      setError("Failed to add book");
    }
  }

  async function deleteBook(id) {
    try {
      await fetch(`${DB_URL}/books/${id}.json`, {
        method: "DELETE",
      });

      setBooks(books.filter((book) => book.id !== id));
    } catch (err) {
      setError("Failed to delete book");
    }
  }

  const filteredBooks = useMemo(() => {
    let filtered = books.filter((book) =>
      `${book.title} ${book.author} ${book.year} ${book.isbn} ${book.price}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    filtered.sort((a, b) => {
      if (sortDir === "asc") {
        return a[sortBy] > b[sortBy] ? 1 : -1;
      } else {
        return a[sortBy] < b[sortBy] ? 1 : -1;
      }
    });

    return filtered;
  }, [books, search, sortBy, sortDir]);

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>Bookstore</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={addBook} style={{ marginBottom: "20px" }}>
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <input
          placeholder="Author"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
        />
        <input
          placeholder="Year"
          value={form.year}
          onChange={(e) => setForm({ ...form, year: e.target.value })}
        />
        <input
          placeholder="ISBN"
          value={form.isbn}
          onChange={(e) => setForm({ ...form, isbn: e.target.value })}
        />
        <input
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />
        <button type="submit">Add Book</button>
      </form>

      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select onChange={(e) => setSortBy(e.target.value)}>
          <option value="title">Title</option>
          <option value="author">Author</option>
          <option value="year">Year</option>
          <option value="isbn">ISBN</option>
          <option value="price">Price</option>
        </select>

        <select onChange={(e) => setSortDir(e.target.value)}>
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Year</th>
              <th>ISBN</th>
              <th>Price</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map((book) => (
              <tr key={book.id}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.year}</td>
                <td>{book.isbn}</td>
                <td>{book.price}</td>
                <td>
                  <button onClick={() => deleteBook(book.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}