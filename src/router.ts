import { createRouter } from "@tanstack/react-router";
import { Route as rootRoute } from "./routes/__root";
import { Route as indexRoute } from "./routes/index";
import { Route as resultsRoute } from "./routes/results";
import { Route as printRoute } from "./routes/print";

const routeTree = rootRoute.addChildren([indexRoute, resultsRoute, printRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
