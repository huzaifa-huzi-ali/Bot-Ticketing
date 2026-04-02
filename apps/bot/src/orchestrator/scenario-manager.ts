import { scenarioCatalog } from "../scenarios/catalog";

export function createScenarioManager() {
  return {
    list() {
      return scenarioCatalog;
    },
    has(id: string) {
      return scenarioCatalog.some((scenario) => scenario.id === id);
    }
  };
}
