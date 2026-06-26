import { resourceLabels } from "../../../data/resources";
import { ResourceState } from "../../../types/game";

interface ResourcePanelProps {
  resources: ResourceState;
}

export function ResourcePanel({ resources }: ResourcePanelProps) {
  return (
    <section className="panel-section" aria-labelledby="resources-title">
      <h2 id="resources-title">Resources</h2>
      <div className="resource-grid">
        {resourceLabels.map((resource) => (
          <div className="resource-pill" key={resource.key}>
            <span>{resource.label}</span>
            <strong key={`${resource.key}-${Math.floor(resources[resource.key])}`}>
              {Math.floor(resources[resource.key])}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
