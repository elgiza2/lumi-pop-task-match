import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
export function PageHeader({
  title,
  subtitle,
  back = false,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
}) {
  return (
    <header className="experience-header">
      <div className="flex items-center gap-3">
        {back && (
          <Button
            asChild
            variant="secondary"
            size="icon"
            className="rounded-full"
            title="Back to mining"
          >
            <Link to="/">
              <ChevronLeft />
            </Link>
          </Button>
        )}
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="header-subtitle">{subtitle}</p>}
        </div>
      </div>
    </header>
  );
}
