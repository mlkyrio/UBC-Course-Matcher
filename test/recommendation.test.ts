import { describe, expect, test } from "vitest";
import type { Course } from "../src/course";
import { makePreferences } from "../src/course";
import type { CoursePlan } from "../src/courseplan";
import { makeCoursePlan } from "../src/courseplan";
import { calculateScore, rankCourses } from "../src/recommendation";

const cpsc110: Course = {
	code: "CPSC 110",
	name: "Computation, Programs, and Programming",
	workload: 4,
	groupWork: 2,
	hasFinalExam: true,
	mandatoryAttendance: false,
};

const math200: Course = {
	code: "MATH 200",
	name: "Calculus III",
	workload: 5,
	groupWork: 5,
	hasFinalExam: true,
	mandatoryAttendance: true,
};

const engl110: Course = {
	code: "ENGL 110",
	name: "Approaches to Literature",
	workload: 3,
	groupWork: 2,
	hasFinalExam: false,
	mandatoryAttendance: false,
};

const cpsc121: Course = {
	code: "CPSC 121",
	name: "Models of Computation",
	workload: 3,
	groupWork: 2,
	hasFinalExam: false,
	mandatoryAttendance: false,
};

describe("Recommendation", () => {
	test("calculates course match score", () => {
		const result = makePreferences(3, true, true, false);

		if (!result.ok) {
			throw new Error("Expected makePreferences to succeed");
		}

		const preferences = result.value;

		expect(calculateScore(cpsc110, preferences)).to.equal(14);
	});

	test("calculates course match score, with 1(lowest possible score) at the end", () => {
		const result = makePreferences(1, true, true, true);

		if (!result.ok) {
			throw new Error("Expected makePreferences to succeed");
		}

		const preferences = result.value;

		expect(calculateScore(math200, preferences)).to.equal(1);
	});

	test("calculates course match score, with 20(highest score possible) at the end", () => {
		const result = makePreferences(3, true, false, false);

		if (!result.ok) {
			throw new Error("Expected makePreferences to succeed");
		}

		const preferences = result.value;

		expect(calculateScore(engl110, preferences)).to.equal(20);
	});
});

describe("Rank Courses", () => {
	test("Rank all the courses", () => {
		const result = makePreferences(3, true, true, false);

		if (!result.ok) {
			throw new Error("Expected makePreferences to succeed");
		}

		const preferences = result.value;
		const allCourses = [cpsc110, math200, engl110];

		expect(rankCourses(allCourses, preferences)).to.deep.equal([
			{ course: engl110, score: 20 },
			{ course: cpsc110, score: 14 },
			{ course: math200, score: 8 },
		]);
	});

	test("returns an empty list when there are no courses", () => {
		const result = makePreferences(3, true, true, false);

		if (!result.ok) {
			throw new Error("Expected makePreferences to succeed");
		}

		expect(rankCourses([], result.value)).to.deep.equal([]);
	});

	test("keeps courses with the same score", () => {
		const result = makePreferences(3, true, true, false);

		if (!result.ok) {
			throw new Error("Expected makePreferences to succeed");
		}

		const preferences = result.value;

		const allCourses = [cpsc121, engl110];

		expect(rankCourses(allCourses, preferences)).to.deep.equal([
			{ course: cpsc121, score: 20 },
			{ course: engl110, score: 20 },
		]);
	});
});
