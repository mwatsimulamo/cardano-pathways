import type { Event, EventRepository } from "../../../content/schemas/content";

export class GitEventRepository implements EventRepository {
  async getUpcoming(): Promise<Event[]> {
    return [];
  }

  async getById(): Promise<Event | null> {
    return null;
  }
}

export const eventRepository: EventRepository = new GitEventRepository();
