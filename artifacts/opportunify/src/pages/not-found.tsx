import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex-1 flex items-center justify-center py-24">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
            <SearchX className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-5xl font-black tracking-tight mb-3">
            404
          </h1>
          <h2 className="text-xl font-bold text-muted-foreground mb-6">
            Page not found
          </h2>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            The page you're looking for doesn't exist. Head back home and run your profile to find matched opportunities.
          </p>
          <Button asChild size="lg" className="font-bold">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
