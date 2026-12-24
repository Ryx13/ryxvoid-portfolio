import { Project } from "../types"; export function itemPath(item: Pick<Project, "id"|"title"|"category">): string; export function findByPath(pathname: string, items: Project[]): Project | null;
