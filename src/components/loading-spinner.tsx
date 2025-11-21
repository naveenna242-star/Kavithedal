import { BookLoader } from "./book-loader";

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <BookLoader />
      <p className="text-muted-foreground animate-pulse">Loading...</p>
    </div>
  );
}
