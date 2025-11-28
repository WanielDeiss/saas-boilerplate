import { Button } from "@/shared/components/ui/button";

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 max-w-2xl py-24 text-center">
      <h1 className="text-4xl font-bold mb-4">404</h1>
      <p className="text-xl text-muted-foreground mb-8">Page not found</p>
      <Button asChild>
        <a href="/">Go to Homepage</a>
      </Button>
    </div>
  );
}
