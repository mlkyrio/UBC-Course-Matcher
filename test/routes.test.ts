import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, test } from "vitest";
import { Course } from "../src/course";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { saveCoursePlan, startService } from "../src/server/service";

const cpsc110: Course = new Course("CPSC 110", "Computation, Programs, and Programming", 4, 2, true, false);

const math200: Course = new Course("MATH 200", "Calculus III", 5, 5, true, true);

const engl110: Course = new Course("ENGL 110", "Approaches to Literature", 3, 2, false, false);

const cpsc210 = new Course("CPSC 210", "Software Construction", 4, 2, true, false);

//const cpsc121: Course = new Course("CPSC 121", "Models of Computation", 3, 2, false, false);

async function makeSavePath(): Promise<string> {
	const dir = await mkdtemp(join(tmpdir(), "course-matcher-"));
	return join(dir, "courses.json");
}

describe("GET /courses", () => {
	test("returns courses for TERM1", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		const response = await dispatch(routes, service, "GET", "/courses?term=TERM1", undefined);
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({ courses: [], totalWorkload: 0 });
	});

	test("rejects invalid term", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		const response = await dispatch(routes, service, "GET", "/courses?term=TERMx", undefined);
		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "term must be TERM1 or TERM2",
		});
	});

	test("return actual courses", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		service.coursePlan.addCourse(cpsc110, "TERM1");
		const response = await dispatch(routes, service, "GET", "/courses?term=TERM1", undefined);
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({ courses: [cpsc110], totalWorkload: 4 });
	});

	test("calculates total workload for multiple courses", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM1");
		const response = await dispatch(routes, service, "GET", "/courses?term=TERM1", undefined);
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({ courses: [cpsc110, math200], totalWorkload: 9 });
	});
});

describe("POST /courses", () => {
	test("successfully adds a course", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			code: "CPSC110",
			name: "Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "TERM1",
		};

		const response = await dispatch(routes, service, "POST", "/courses?", body);

		expect(response.status).to.equal(201);
		expect(response.body).to.deep.equal({
			message: "Course added successfully",
		});

		const courses = service.coursePlan.getCoursesForTerm("TERM1");

		expect(courses).to.have.length(1);
		expect(courses[0].getCode()).to.equal("CPSC110");
	});

	test("rejects duplicate course codes with 409", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		service.coursePlan.addCourse(cpsc110, "TERM1");

		const body = {
			code: "CPSC 110",
			name: "Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "TERM1",
		};

		const response = await dispatch(routes, service, "POST", "/courses", body);

		expect(response.status).to.equal(409);
		expect(response.body).to.deep.equal({
			error: "Course already exists",
		});
	});

	test("rejects invalid request body with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = [
			{
				code: "CPSC 110",
				name: "Programming",
				workload: 4,
				groupWork: 2,
				hasFinalExam: true,
				mandatoryAttendance: false,
				term: "TERM1",
			},
		];

		const response = await dispatch(routes, service, "POST", "/courses", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid request body",
		});
	});

	test("rejects invalid field types with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			code: "CPSC 110",
			name: "Programming",
			workload: true,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "TERM1",
		};

		const response = await dispatch(routes, service, "POST", "/courses", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid course workload",
		});
	});

	test("rejects invalid term with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			code: "CPSC 110",
			name: "Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "IDK",
		};

		const response = await dispatch(routes, service, "POST", "/courses", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid term",
		});
	});

	test("persists added courses after restarting the service", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			code: "CPSC110",
			name: "Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "TERM1",
		};

		await dispatch(routes, service, "POST", "/courses?", body);

		const service2 = await startService(savePath);
		expect(service2.coursePlan.getCoursesForTerm("TERM1")[0].getCode()).to.equal("CPSC110");
	});

	test("returns 500 when saving fails", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.savePath = dirname(savePath);

		const body = {
			code: "CPSC110",
			name: "Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "TERM1",
		};

		const response = await dispatch(routes, service, "POST", "/courses?", body);

		expect(response.status).to.equal(500);
		expect(response.body).to.deep.equal({
			error: "Failed to save course plan",
		});
	});

	test("rejects workload outside 1-5 with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			code: "CPSC 110",
			name: "Programming",
			workload: 10,
			groupWork: 2,
			hasFinalExam: true,
			mandatoryAttendance: false,
			term: "TERM1",
		};

		const response = await dispatch(routes, service, "POST", "/courses", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid course data",
		});
	});

	test("rejects invalid hasFinalExam with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			code: "CPSC 110",
			name: "Programming",
			workload: 4,
			groupWork: 2,
			hasFinalExam: "yes",
			mandatoryAttendance: false,
			term: "TERM1",
		};

		const response = await dispatch(routes, service, "POST", "/courses", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid hasFinalExam",
		});
	});
});

describe("DELETE /courses/:code", () => {
	test("successfully removes a course", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");

		const response = await dispatch(routes, service, "DELETE", "/courses/CPSC%20110?term=TERM1", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			message: "Course removed successfully",
		});

		expect(service.coursePlan.getCoursesForTerm("TERM1").length).to.equal(0);
	});

	test("rejects invalid term with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");

		const response = await dispatch(routes, service, "DELETE", "/courses/CPSC%20110?term=TERMx", undefined);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "term must be TERM1 or TERM2",
		});
	});

	test("returns 404 when course does not exist", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");

		const response = await dispatch(routes, service, "DELETE", "/courses/CPSC%20121?term=TERM1", undefined);

		expect(response.status).to.equal(404);
		expect(response.body).to.deep.equal({
			error: "Course does not exist",
		});
	});

	test("persists removal after restarting the service", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		await saveCoursePlan(service);

		await dispatch(routes, service, "DELETE", "/courses/CPSC%20110?term=TERM1", undefined);

		const service2 = await startService(savePath);
		expect(service2.coursePlan.getCoursesForTerm("TERM1").length).to.equal(0);
	});

	test("returns 500 when saving fails", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);
		service.coursePlan.addCourse(cpsc110, "TERM1");

		service.savePath = dirname(savePath);

		const response = await dispatch(routes, service, "DELETE", "/courses/CPSC%20110?term=TERM1", undefined);
		expect(response.status).to.equal(500);
		expect(response.body).to.deep.equal({
			error: "Failed to save course plan",
		});
	});
});

describe("POST /recommendations", () => {
	test("returns empty matches when term has no courses", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [],
		});
	});

	test("returns ranked courses based on preferences", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [
				{ course: engl110, score: 20 },
				{ course: cpsc110, score: 19 },
			],
		});
	});

	test("rejects invalid request body with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");

		const body = [
			{
				term: "TERM1",
				preferredWorkload: 3,
				avoidGroupWork: true,
				avoidFinalExam: false,
				avoidMandatoryAttendance: true,
			},
		];

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid request body",
		});
	});

	test("rejects invalid preference types with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: "idk",
		};

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid avoidMandatoryAttendance",
		});
	});

	test("rejects preferredWorkload outside 1-5 with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");

		const body = {
			term: "TERM1",
			preferredWorkload: 10,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid preferences",
		});
	});

	test("rejects invalid term with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");

		const body = {
			term: "TERMx",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid term",
		});
	});

	test("rejects invalid avoidGroupWork with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: "yes",
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid avoidGroupWork",
		});
	});
});

describe("POST /courses/:code/match", () => {
	test("returns match score for an existing course", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");

		const body = {
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/courses/CPSC 110/match", body);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({ score: 19 });
	});

	test("returns 404 when course does not exist", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");

		const body = {
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/courses/MATH 100/match", body);

		expect(response.status).to.equal(404);
		expect(response.body).to.deep.equal({
			error: "Course not found",
		});
	});

	test("rejects invalid preferences with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");

		const body = {
			preferredWorkload: "Hi",
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
		};

		const response = await dispatch(routes, service, "POST", "/courses/CPSC 110/match", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid preferredWorkload",
		});
	});
});

describe("GET /courses/search", () => {
	test("searches matching courses from both terms case-insensitively", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(cpsc210, "TERM2");
		service.coursePlan.addCourse(math200, "TERM1");

		const response = await dispatch(routes, service, "GET", "/courses/search?q=cPsC", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [
				{ course: cpsc110, term: "TERM1" },
				{ course: cpsc210, term: "TERM2" },
			],
		});
	});

	test("searches courses by partial course name", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM2");

		const response = await dispatch(routes, service, "GET", "/courses/search?q=lItErAtUrE", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [{ course: engl110, term: "TERM2" }],
		});
	});

	test("returns empty matches when no courses match", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM2");

		const response = await dispatch(routes, service, "GET", "/courses/search?q=BIOL", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [],
		});
	});

	test("returns all planned courses for an empty search", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM2");

		const response = await dispatch(routes, service, "GET", "/courses/search?q=", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [
				{ course: cpsc110, term: "TERM1" },
				{ course: math200, term: "TERM2" },
			],
		});
	});

	test("rejects missing search query with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const response = await dispatch(routes, service, "GET", "/courses/search", undefined);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid search query",
		});
	});

	test("trims whitespace from the search query", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM2");

		const response = await dispatch(routes, service, "GET", "/courses/search?q=%20cpsc%20", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [{ course: cpsc110, term: "TERM1" }],
		});
	});
});

describe("POST /recommendations/filter", () => {
	test("filters recommendations by minimum score in descending order", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM1");

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
			minScore: 19,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations/filter", body);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [
				{ course: engl110, score: 20 },
				{ course: cpsc110, score: 19 },
			],
		});
	});

	test("returns empty matches when no recommendations meet minimum score", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM1");

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
			minScore: 20,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations/filter", body);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [],
		});
	});

	test("returns all recommendations when minScore is zero", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		service.coursePlan.addCourse(cpsc110, "TERM1");
		service.coursePlan.addCourse(engl110, "TERM1");
		service.coursePlan.addCourse(math200, "TERM1");

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
			minScore: 0,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations/filter", body);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			matches: [
				{ course: engl110, score: 20 },
				{ course: cpsc110, score: 19 },
				{ course: math200, score: 8 },
			],
		});
	});

	test("rejects invalid minScore type with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
			minScore: "high",
		};

		const response = await dispatch(routes, service, "POST", "/recommendations/filter", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid minScore",
		});
	});

	test("rejects negative minScore with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
			minScore: -1,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations/filter", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid minScore value",
		});
	});

	test("rejects minScore greater than 20 with 400", async () => {
		const savePath = await makeSavePath();
		const service = await startService(savePath);

		const body = {
			term: "TERM1",
			preferredWorkload: 3,
			avoidGroupWork: true,
			avoidFinalExam: false,
			avoidMandatoryAttendance: true,
			minScore: 21,
		};

		const response = await dispatch(routes, service, "POST", "/recommendations/filter", body);

		expect(response.status).to.equal(400);
		expect(response.body).to.deep.equal({
			error: "Invalid minScore value",
		});
	});
});
