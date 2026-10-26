import { describe, expect, test } from "vitest";
import { Course, Preferences } from "../src/course";
import { calculateScore, rankCourses } from "../src/recommendation";

const cpsc110: Course = new Course("CPSC 110", "Computation, Programs, and Programming", 4, 2, true, false);

const math200: Course = new Course("MATH 200", "Calculus III", 5, 5, true, true);

const engl110: Course = new Course("ENGL 110", "Approaches to Literature", 3, 2, false, false);

const cpsc121: Course = new Course("CPSC 121", "Models of Computation", 3, 2, false, false);

describe("Recommendation", () => {
	test("calculates course match score", () => {
		const preferences: Preferences = new Preferences(3, true, true, false);

		expect(calculateScore(cpsc110, preferences)).to.equal(14);
	});

	test("calculates course match score, with 1(lowest possible score) at the end", () => {
		const preferences = new Preferences(1, true, true, true);

		expect(calculateScore(math200, preferences)).to.equal(1);
	});

	test("calculates course match score, with 20(highest score possible) at the end", () => {
		const preferences = new Preferences(3, true, false, false);

		expect(calculateScore(engl110, preferences)).to.equal(20);
	});
});

describe("Rank Courses", () => {
	test("Rank all the courses", () => {
		const preferences = new Preferences(3, true, true, false);

		const allCourses = [cpsc110, math200, engl110];

		expect(rankCourses(allCourses, preferences)).to.deep.equal([
			{ course: engl110, score: 20 },
			{ course: cpsc110, score: 14 },
			{ course: math200, score: 8 },
		]);
	});

	test("returns an empty list when there are no courses", () => {
		const preferences = new Preferences(3, true, true, false);

		expect(rankCourses([], preferences)).to.deep.equal([]);
	});

	test("keeps courses with the same score", () => {
		const preferences = new Preferences(3, true, true, false);

		const allCourses = [cpsc121, engl110];

		expect(rankCourses(allCourses, preferences)).to.deep.equal([
			{ course: cpsc121, score: 20 },
			{ course: engl110, score: 20 },
		]);
	});
});
