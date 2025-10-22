import { Cluster, CreateClusterInput, UUID } from "../../../../packages/types/src/domain.js";
import { ClustersRepo } from "../../data/repositories/clusters.repo.js";
import { EventsRepo } from "../../data/repositories/events.repo.js";

export class ClustersModule {
  constructor(
    private clustersRepo: ClustersRepo,
    private eventsRepo: EventsRepo
  ) {}

  async createCluster(input: CreateClusterInput): Promise<Cluster> {
    const cluster = await this.clustersRepo.create(input);
    
    // Emit event
    await this.eventsRepo.append(input.board_id, "cluster_updated", {
      cluster_id: cluster.id,
      title: cluster.title,
      summary: cluster.summary?.substring(0, 512) // Truncate for event payload
    });

    return cluster;
  }

  async getCluster(id: UUID): Promise<Cluster | null> {
    return this.clustersRepo.getById(id);
  }

  async listClustersByBoard(board_id: UUID): Promise<Cluster[]> {
    return this.clustersRepo.listByBoard(board_id);
  }

  async updateCluster(
    id: UUID,
    patch: { title?: string | null; summary?: string | null }
  ): Promise<Cluster> {
    const cluster = await this.clustersRepo.update(id, patch);
    
    // Emit event
    await this.eventsRepo.append(cluster.board_id, "cluster_updated", {
      cluster_id: cluster.id,
      title: cluster.title,
      summary: cluster.summary?.substring(0, 512) // Truncate for event payload
    });

    return cluster;
  }

  async deleteCluster(id: UUID): Promise<void> {
    return this.clustersRepo.delete(id);
  }

  async bulkCreateClusters(inputs: CreateClusterInput[]): Promise<Cluster[]> {
    const clusters = await this.clustersRepo.bulkCreate(inputs);
    
    // Emit events for each cluster
    for (const cluster of clusters) {
      await this.eventsRepo.append(cluster.board_id, "cluster_updated", {
        cluster_id: cluster.id,
        title: cluster.title,
        summary: cluster.summary?.substring(0, 512) // Truncate for event payload
      });
    }

    return clusters;
  }
}
