import { notFound } from "next/navigation";

/** Sends every unknown address to our own "not found" page, in the visitor's language. */
export default function Page() {
  notFound();
}
