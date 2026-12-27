import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/cadastro")({
  beforeLoad: ({ location }) => {
    throw redirect({ to: "/register", search: location.search, reloadDocument: false });
  },
});