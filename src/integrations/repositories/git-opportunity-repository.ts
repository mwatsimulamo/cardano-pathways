import type {
  Opportunity,
  OpportunityRepository,
} from "../../../content/schemas/content";

export class GitOpportunityRepository implements OpportunityRepository {
  async getActive(): Promise<Opportunity[]> {
    return [];
  }

  async getById(): Promise<Opportunity | null> {
    return null;
  }
}

export const opportunityRepository: OpportunityRepository =
  new GitOpportunityRepository();
