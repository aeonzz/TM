"use client";

import * as React from "react";
import { Button } from "./ui/button";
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
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function Header() {
  const { data, isPending } = authClient.useSession();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleCreateTask(userId: string | undefined) {
    if (!userId || isPending) return;

    setIsLoading(true);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          userId,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to create task");
      }

      toast.success("Task created successfully");
      setIsLoading(false);
      setOpen(false);

      setTitle("");
      setDescription("");
    } catch (error) {
      setIsLoading(false);
      console.error(error);
    }
  }

  return (
    <header className="w-full border-b h-10 flex items-center justify-between px-4">
      <span className="text-sm font-medium">Task Management</span>

      <div className="flex items-center gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="xs" />}>Add Task</DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
              <DialogDescription>
                Add a new task to your task list.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  placeholder="Enter task title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  placeholder="Enter task description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <DialogClose render={<Button variant="outline" size="xs" />}>
                Cancel
              </DialogClose>
              <Button
                disabled={isLoading}
                size="xs"
                onClick={() => {
                  handleCreateTask(data?.user.id);
                }}
              >
                Create Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <UserMenu />
        <ModeToggle />
      </div>
    </header>
  );
}
