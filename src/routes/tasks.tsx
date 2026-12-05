import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/gram/AppScreen";
import { PageHeader } from "@/components/experience/PageHeader";
import { TaskSection } from "@/components/experience/TaskSection";
import { experienceHead } from "@/lib/experience";
import { pricesQuery, usePrices } from "@/lib/gram-price";
export const Route = createFileRoute("/tasks")({
  head: () =>
    experienceHead(
      "Community Tasks",
      "Complete CEYO community tasks and view your confirmed rewards.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(pricesQuery),
  component: TasksPage,
});
function TasksPage() {
  const prices = usePrices(Route.useLoaderData());
  return (
    <AppScreen>
      <PageHeader title="Community tasks" back />
      <TaskSection coinPrice={prices.coin} />
    </AppScreen>
  );
}
