import {
  defineSchedule,
  registerWorkflows,
  weekly,
} from "@lovable.dev/workflows-sdk";
import { refreshDashboards } from "./refresh-dashboards";

const schedule = defineSchedule({
  id: "refresh-dashboards-weekly",
  workflow: refreshDashboards,
  cadence: weekly({ on: ["mon"], at: [9] }),
  timeZone: "UTC",
  input: {},
  overlapPolicy: "skip",
});
export default registerWorkflows({
  workflows: [refreshDashboards],
  triggers: [schedule],
});
