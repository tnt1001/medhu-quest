import { notFound } from "next/navigation";
import { chapterById } from "@/content/chess";
import ChessPlayer from "@/components/chess/ChessPlayer";

export default async function ChessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ch = chapterById(Number(id));
  if (!ch) notFound();
  return <ChessPlayer chapter={ch} />;
}
