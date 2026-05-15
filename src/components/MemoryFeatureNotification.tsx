import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Brain, Zap } from "lucide-react";

export const MemoryFeatureNotification = () => {
  const { toast } = useToast();

  useEffect(() => {
    // Check if notification has been shown before in this session
    const hasShownNotification = sessionStorage.getItem("memoryNotificationShown");

    if (!hasShownNotification) {
      // Show the notification
      const toastId = toast({
        title: "🧠 Rydpen Now Remembers!",
        description: "Rydpen AI now remembers all your tasks and learning progress. Your grading history and preferences are preserved for your future sessions.",
        duration: 8000, // Show for 8 seconds
        variant: "default",
        className: "border-2 border-blue-500/50 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950",
      });

      // Mark as shown
      sessionStorage.setItem("memoryNotificationShown", "true");
    }
  }, [toast]);

  return null; // This component doesn't render anything visible
};
