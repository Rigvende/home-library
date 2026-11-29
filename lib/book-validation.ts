export type BookDetailsInput = {
  title: string;
  author: string;
  annotation: string | null;
  pageCount: number | null;
  publishedYear: number | null;
  comment: string | null;
};

export type BookFormValidation =
  | { success: true; data: BookDetailsInput }
  | {
      success: false;
      field: keyof BookDetailsInput;
      error: string;
    };

function getText(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

function parseOptionalPositiveInteger(
  value: string,
  field: "pageCount" | "publishedYear",
  currentYear: number,
): number | null | BookFormValidation {
  if (!value) return null;

  const number = Number(value);
  const isPositiveInteger = Number.isSafeInteger(number) && number > 0;
  const isValidYear = field !== "publishedYear" || number <= currentYear;

  if (!isPositiveInteger || !isValidYear) {
    return {
      success: false,
      field,
      error:
        field === "pageCount"
          ? "Page count must be a positive whole number."
          : `Published year must be a whole number from 1 to ${currentYear}.`,
    };
  }

  return number;
}

export function parseBookForm(
  formData: FormData,
  currentYear = new Date().getFullYear(),
): BookFormValidation {
  const title = getText(formData, "title");
  if (!title) {
    return { success: false, field: "title", error: "Title is required." };
  }

  const author = getText(formData, "author");
  if (!author) {
    return { success: false, field: "author", error: "Author is required." };
  }

  const pageCount = parseOptionalPositiveInteger(
    getText(formData, "pageCount"),
    "pageCount",
    currentYear,
  );
  if (typeof pageCount !== "number" && pageCount !== null) return pageCount;

  const publishedYear = parseOptionalPositiveInteger(
    getText(formData, "publishedYear"),
    "publishedYear",
    currentYear,
  );
  if (
    typeof publishedYear !== "number" &&
    publishedYear !== null
  ) {
    return publishedYear;
  }

  return {
    success: true,
    data: {
      title,
      author,
      annotation: getText(formData, "annotation") || null,
      pageCount,
      publishedYear,
      comment: getText(formData, "comment") || null,
    },
  };
}
