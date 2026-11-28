import { eq } from "drizzle-orm";
import { db } from "./index";
import { books } from "./schema";

const catalog = [
  {
    title: "The Hobbit",
    author: "J. R. R. Tolkien",
    coverUrl:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    coverUrl:
      "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "1984",
    author: "George Orwell",
    coverUrl:
      "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Dune",
    author: "Frank Herbert",
    coverUrl:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "The Left Hand of Darkness",
    author: "Ursula K. Le Guin",
    coverUrl:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Kindred",
    author: "Octavia E. Butler",
    coverUrl:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    coverUrl:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Circe",
    author: "Madeline Miller",
    coverUrl:
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=400&q=80",
  },
];

function seed() {
  const existing = db.select().from(books).where(eq(books.isCatalog, true)).all();
  if (existing.length > 0) {
    console.log(`Catalog already seeded (${existing.length} titles).`);
    return;
  }

  for (const book of catalog) {
    db.insert(books)
      .values({
        ...book,
        isCatalog: true,
        status: "unread",
      })
      .run();
  }

  console.log(`Seeded ${catalog.length} catalog books.`);
}

seed();
