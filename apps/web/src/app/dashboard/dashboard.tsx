"use client";

import * as React from "react";
import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

type Task = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
};

export default function Dashboard({
  session,
}: {
  session: typeof authClient.$Infer.Session;
}) {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  async function toggleTask(id: string, current: boolean) {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !current,
        }),
      });

      if (!res.ok) throw new Error("Failed to update task");

      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, completed: !current } : task,
        ),
      );
    } catch (error) {
      console.error(error);
    }
  }

  async function handleEditTask(id: string) {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
        }),
      });
      if (!res.ok) throw new Error("Failed to edit task");

      const updatedTask = await res.json();
      setIsLoading(false);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task)),
      );
      setEditingTaskId(null);
      toast.success("Task edited successfully");
    } catch (error) {
      setIsLoading(false);
      console.error(error);
    }
  }

  async function handleDeleteTask(id: string) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete task");

      setTasks((prev) => prev.filter((task) => task.id !== id));
      toast.success("Task deleted successfully");
    } catch (error) {
      console.error(error);
    }
  }

  React.useEffect(() => {
    async function fetchTasks() {
      try {
        const res = await fetch(`/api/tasks?userId=${session.user.id}`);
        const data = await res.json();
        setTasks(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    if (session?.user?.id) {
      fetchTasks();
    }
  }, [session.user.id]);

  if (loading) {
    return <div className="p-6">Loading tasks...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="p-6 text-muted-foreground">
        No tasks yet. Create your first task 🚀
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4 max-h-[calc(100vh-40px)] overflow-y-auto">
      {tasks.map((task) => (
        <Card key={task.id}>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div className="flex items-start gap-3">
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => toggleTask(task.id, task.completed)}
                className="mt-1"
              />

              <div>
                <CardTitle
                  className={
                    task.completed ? "line-through text-muted-foreground" : ""
                  }
                >
                  {task.title}
                </CardTitle>

                {task.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {task.description}
                  </p>
                )}
              </div>
            </div>

            <CardAction>
              <div className="flex items-center gap-1">
                <Dialog
                  open={editingTaskId === task.id}
                  onOpenChange={(open) => {
                    if (!open) setEditingTaskId(null);
                    else {
                      setEditingTaskId(task.id);
                      setEditTitle(task.title);
                      setEditDescription(task.description || "");
                    }
                  }}
                >
                  <DialogTrigger
                    render={
                      <Button size="icon-xs">
                        <Edit />
                      </Button>
                    }
                  />
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Edit Task</DialogTitle>
                      <DialogDescription>
                        Update the task details below.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Title</label>
                        <Input
                          placeholder="Enter task title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Description
                        </label>
                        <Textarea
                          placeholder="Enter task description"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                        />
                      </div>
                    </div>

                    <DialogFooter>
                      <DialogClose
                        render={
                          <Button variant="outline" size="xs">
                            Cancel
                          </Button>
                        }
                      />
                      <Button size="xs" onClick={() => handleEditTask(task.id)}>
                        Save
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Button
                  size="icon-xs"
                  variant="destructive"
                  onClick={() => handleDeleteTask(task.id)}
                >
                  <Trash />
                </Button>
              </div>
            </CardAction>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
