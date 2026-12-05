import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMining } from "@/hooks/use-mining";
import { useTasks } from "@/hooks/use-tasks";
import { useAds } from "@/hooks/use-ads";
import { TASK_USD, usdToCoins } from "@/lib/mining";
import { haptic, openTelegramLink } from "@/lib/telegram";
import type { GramTask } from "@/lib/tasks";
import { toast } from "sonner";
import { TaskCampaign } from "./TaskCampaign";
export function TaskSection({ coinPrice }: { coinPrice: number | null }) {
  const { state, completeTaskReward } = useMining();
  const { tasks, error, isLoading } = useTasks();
  const reward = usdToCoins(TASK_USD, coinPrice);
  const ads = useAds("tasks");
  return (
    <div className="task-list illustrated-tasks">
      <TaskCampaign />
      <div className="task-row">
        <div>
          <strong>Watch an ad</strong>
          <small>{ads.pending ? "Awaiting provider confirmation" : "Sponsored reward"}</small>
        </div>
        <Button
          variant="secondary"
          className="task-go"
          size="sm"
          disabled={ads.busy}
          onClick={() => ads.showAd().catch((e) => toast.error(e.message))}
        >
          {ads.busy ? "Loading" : "Go"}
        </Button>
      </div>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          reward={reward}
          done={state.completedTasks.includes(task.id)}
          onComplete={() => completeTaskReward(task.id, reward)}
        />
      ))}
      {isLoading && (
        <div role="status" className="task-loading">
          <Loader2 className="animate-spin" /> Loading tasks
        </div>
      )}
      {error && (
        <p role="alert" className="py-6 text-sm text-destructive">
          Could not load community tasks.
        </p>
      )}
      {!isLoading && !error && tasks.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          New community tasks will appear here.
        </p>
      )}
    </div>
  );
}
function TaskRow({
  task,
  reward,
  done,
  onComplete,
}: {
  task: GramTask;
  reward: number;
  done: boolean;
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState<"idle" | "checking" | "ready">("idle");
  useEffect(() => {
    if (phase !== "checking") return;
    const timer = setTimeout(() => setPhase("ready"), 6000);
    return () => clearTimeout(timer);
  }, [phase]);
  return (
    <div className="task-row">
      {task.image_url && <span className="task-art"><img src={task.image_url} alt="" /></span>}
      <div>
        <strong>{task.title}</strong>
        <small>{done ? "Completed" : `+$${TASK_USD} in CEYO`}</small>
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="task-go"
        disabled={done || phase === "checking" || reward <= 0}
        onClick={() => {
          haptic("light");
          if (phase === "ready") onComplete();
          else {
            openTelegramLink(task.url);
            setPhase("checking");
          }
        }}
      >
        {done ? "Done" : phase === "checking" ? "Checking" : phase === "ready" ? "Claim" : "Go"}
      </Button>
    </div>
  );
}
