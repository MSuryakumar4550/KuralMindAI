import { createFileRoute } from "@tanstack/react-router";
import { AuthScreen } from "@/components/AuthScreen";
export const Route = createFileRoute("/signin")({ component: () => <AuthScreen mode="signin" /> });
