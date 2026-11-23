import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { Course } from "../src/course";
import { writeJsonFile } from "../src/server/persistence";
import { saveCoursePlan, startService } from "../src/server/service";

const cpsc110: Course = new Course("CPSC 110", "Computation, Programs, and Programming", 4, 2, true, false);

const math200: Course = new Course("MATH 200", "Calculus III", 4, 1, true, false);

// Create a separate temporary file for each test
async function makeSavePath(): Promise<string> {
	const dir = await mkdtemp(join(tmpdir(), "course-matcher-"));
	return join(dir, "courses.json");
}

describe("Persistence", () => {
	test("saves and restores courses in both terms", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM2");
		await saveCoursePlan(service);
		const service2 = await startService(savePath);
		expect(service2.coursePlan.getCoursesForTerm("TERM1")).to.deep.equal([cpsc110]);
		expect(service2.coursePlan.getCoursesForTerm("TERM2")).to.deep.equal([math200]);
	});

	test("starts with an empty plan when no save file exists", async () => {
		const savePath = await makeSavePath();

		const service = await startService(savePath);
		expect(service.coursePlan.getCoursesForTerm("TERM1")).to.deep.equal([]);
		expect(service.coursePlan.getCoursesForTerm("TERM2")).to.deep.equal([]);
	});

	test("rejects invalid JSON", async () => {
		const savePath = await makeSavePath();

		await writeFile(savePath, "{ this is not valid JSON");
		await expect(startService(savePath)).rejects.toThrow();
	});

	test("rejects invalid course data", async () => {
		const savePath = await makeSavePath();

		await writeJsonFile(savePath, {
			first: "writing random stuff",
			second: "is really fun",
		});

		await expect(startService(savePath)).rejects.toThrow();
	});

	test("rejects duplicate course codes", async () => {
		const savePath = await makeSavePath();

		const saved1Course = {
			code: "CPSC 110",
			name: "Computation, Programs, and Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
		};

		const saved2Course = {
			code: "CPSC 110",
			name: "Another Course",
			workload: 3,
			groupWork: 1,
			hasFinalExam: false,
			mandatoryAttendance: false,
		};

		await writeJsonFile(savePath, {
			term1: [saved1Course],
			term2: [saved2Course],
		});

		await expect(startService(savePath)).rejects.toThrow();
	});

	test("rejects saved course with invalid workload", async () => {
		const savePath = await makeSavePath();

		await writeJsonFile(savePath, {
			term1: [
				{
					code: "CPSC 110",
					name: "Programming",
					workload: "heavy",
					groupWork: 2,
					hasFinalExam: true,
					mandatoryAttendance: false,
				},
			],
			term2: [],
		});

		await expect(startService(savePath)).rejects.toThrow("Invalid course workload");
	});

	test("rejects unreadable save path", async () => {
		const directory = await mkdtemp(join(tmpdir(), "course-matcher-unreadable-"));

		await expect(startService(directory)).rejects.toThrow("could not read");
	});
});
