import { expect, test } from "vitest";
import { content } from "../src/content/content";

const { profile, experience, projects } = content;

test("profile links are https or mailto", () => {
  expect(profile.links.length).toBeGreaterThan(0);
  for (const [name, url] of profile.links) expect(url, name).toMatch(/^(https:\/\/|mailto:)/);
});

test("every project has what the site renders", () => {
  for (const project of projects) {
    for (const key of ["slug", "name", "description"])
      expect(project[key], `${project.name}: ${key}`).toBeTruthy();
    expect(project.tags.length).toBeGreaterThan(0);
    expect(project.image || project.steps?.length, `${project.name}: picture`).toBeTruthy();
  }
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
});

test("experience dates are valid and in order", () => {
  for (const { company, start, end } of experience) {
    for (const date of [start, end].filter(Boolean))
      expect(date, company).toMatch(/^[A-Z][a-z]{2} \d{4}$/);
    if (end) expect(Date.parse(`1 ${start}`) <= Date.parse(`1 ${end}`), company).toBe(true);
  }
});

test("no phone number is published, and only the public email address", () => {
  const text = JSON.stringify(content);
  expect(text).not.toMatch(/\+?\d[\d ()-]{8,}\d/);
  expect(text.match(/[\w.]+@[\w.]+/g)).toEqual(["bhardhwaj1620@gmail.com"]);
});

test("the scene's lights point at parts that exist", () => {
  expect(content.skills.length % 4).toBe(0);
  for (const { name, layers } of content.services) for (const l of layers) expect([0, 1, 2], name).toContain(l);
  for (const { name, lights } of content.skillGroups) for (const l of lights) expect([0, 1, 2, 3], name).toContain(l);
});
