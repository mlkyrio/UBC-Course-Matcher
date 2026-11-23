import { Course, Preferences } from "../course";
import type { PlannedCourse, Term } from "../coursePlan";
import { calculateScore, rankCourses } from "../recommendation";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import type { AppService } from "./service";
import { saveCoursePlan } from "./service";

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/courses", handler: getCourses },
	{
		method: "POST",
		pattern: "/courses",
		handler: addCourseHandler,
	},
	{
		method: "DELETE",
		pattern: "/courses/:code",
		handler: removeCourseHandler,
	},

	{
		method: "POST",
		pattern: "/recommendations",
		handler: getRecommendations,
	},

	{
		method: "POST",
		pattern: "/courses/:code/match",
		handler: getCourseMatch,
	},

	{
		method: "GET",
		pattern: "/courses/search",
		handler: searchCoursesHandler,
	},

	{
		method: "POST",
		pattern: "/recommendations/filter",
		handler: filterRecommendationsHandler,
	},
];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}

export function getCourses(request: HttpRequest, service: AppService): HttpResponse {
	const term = request.query.term;

	if (term !== "TERM1" && term !== "TERM2") {
		return fail(400, "term must be TERM1 or TERM2");
	}

	return respond(200, {
		courses: service.coursePlan.getCoursesForTerm(term),
		totalWorkload: service.coursePlan.getTotalWorkloadForTerm(term),
	});
}

export async function addCourseHandler(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body = request.body;

	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Invalid request body");
	}

	if (!("code" in body) || typeof body.code !== "string") {
		return fail(400, "Invalid course code");
	}

	if (!("name" in body) || typeof body.name !== "string") {
		return fail(400, "Invalid course name");
	}

	if (!("workload" in body) || typeof body.workload !== "number") {
		return fail(400, "Invalid course workload");
	}

	if (!("groupWork" in body) || typeof body.groupWork !== "number") {
		return fail(400, "Invalid course groupWork");
	}

	if (!("hasFinalExam" in body) || typeof body.hasFinalExam !== "boolean") {
		return fail(400, "Invalid hasFinalExam");
	}

	if (!("mandatoryAttendance" in body) || typeof body.mandatoryAttendance !== "boolean") {
		return fail(400, "Invalid mandatoryAttendance");
	}

	if (!("term" in body) || (body.term !== "TERM1" && body.term !== "TERM2")) {
		return fail(400, "Invalid term");
	}

	let nc: Course;

	try {
		nc = new Course(body.code, body.name, body.workload, body.groupWork, body.hasFinalExam, body.mandatoryAttendance);
	} catch {
		return fail(400, "Invalid course data");
	}

	try {
		service.coursePlan.addCourse(nc, body.term);
	} catch {
		return fail(409, "Course already exists");
	}

	try {
		await saveCoursePlan(service);
	} catch {
		return fail(500, "Failed to save course plan");
	}

	return respond(201, {
		message: "Course added successfully",
	});
}

export async function removeCourseHandler(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const code = request.params.code;

	const term = request.query.term;

	if (term !== "TERM1" && term !== "TERM2") {
		return fail(400, "term must be TERM1 or TERM2");
	}

	try {
		service.coursePlan.removeCourse(code, term);
	} catch {
		return fail(404, "Course does not exist");
	}

	try {
		await saveCoursePlan(service);
	} catch {
		return fail(500, "Failed to save course plan");
	}

	return respond(200, {
		message: "Course removed successfully",
	});
}

export function getRecommendations(request: HttpRequest, service: AppService): HttpResponse {
	const body = request.body;

	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Invalid request body");
	}

	if (!("preferredWorkload" in body) || typeof body.preferredWorkload !== "number") {
		return fail(400, "Invalid preferredWorkload");
	}

	if (!("avoidGroupWork" in body) || typeof body.avoidGroupWork !== "boolean") {
		return fail(400, "Invalid avoidGroupWork");
	}

	if (!("avoidFinalExam" in body) || typeof body.avoidFinalExam !== "boolean") {
		return fail(400, "Invalid avoidFinalExam");
	}

	if (!("avoidMandatoryAttendance" in body) || typeof body.avoidMandatoryAttendance !== "boolean") {
		return fail(400, "Invalid avoidMandatoryAttendance");
	}

	if (!("term" in body) || (body.term !== "TERM1" && body.term !== "TERM2")) {
		return fail(400, "Invalid term");
	}

	const ac = service.coursePlan.getCoursesForTerm(body.term);

	let preference: Preferences;
	try {
		preference = new Preferences(
			body.preferredWorkload,
			body.avoidGroupWork,
			body.avoidFinalExam,
			body.avoidMandatoryAttendance,
		);
	} catch {
		return fail(400, "Invalid preferences");
	}

	const rc = rankCourses(ac, preference);

	return respond(200, { matches: rc });
}

export function getCourseMatch(request: HttpRequest, service: AppService): HttpResponse {
	const code = request.params.code;
	const body = request.body;

	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Invalid request body");
	}

	if (!("preferredWorkload" in body) || typeof body.preferredWorkload !== "number") {
		return fail(400, "Invalid preferredWorkload");
	}

	if (!("avoidGroupWork" in body) || typeof body.avoidGroupWork !== "boolean") {
		return fail(400, "Invalid avoidGroupWork");
	}

	if (!("avoidFinalExam" in body) || typeof body.avoidFinalExam !== "boolean") {
		return fail(400, "Invalid avoidFinalExam");
	}

	if (!("avoidMandatoryAttendance" in body) || typeof body.avoidMandatoryAttendance !== "boolean") {
		return fail(400, "Invalid avoidMandatoryAttendance");
	}

	let preference: Preferences;
	try {
		preference = new Preferences(
			body.preferredWorkload,
			body.avoidGroupWork,
			body.avoidFinalExam,
			body.avoidMandatoryAttendance,
		);
	} catch {
		return fail(400, "Invalid preferences");
	}

	for (const n of service.coursePlan.getCoursesForTerm("TERM1")) {
		if (n.getCode() === code) {
			const res2 = calculateScore(n, preference);
			return respond(200, { score: res2 });
		}
	}

	for (const n of service.coursePlan.getCoursesForTerm("TERM2")) {
		if (n.getCode() === code) {
			const res2 = calculateScore(n, preference);
			return respond(200, { score: res2 });
		}
	}

	return fail(404, "Course not found");
}

export function searchCoursesHandler(request: HttpRequest, service: AppService): HttpResponse {
	const q = request.query.q;

	if (typeof q !== "string") {
		return fail(400, "Invalid search query");
	}

	const keyword = q.trim().toLowerCase();

	const matches: PlannedCourse[] = [];

	for (const n of service.coursePlan.getCoursesForTerm("TERM1")) {
		if (n.getCode().toLowerCase().includes(keyword) || n.getName().toLowerCase().includes(keyword)) {
			matches.push({ course: n, term: "TERM1" });
		}
	}

	for (const n of service.coursePlan.getCoursesForTerm("TERM2")) {
		if (n.getCode().toLowerCase().includes(keyword) || n.getName().toLowerCase().includes(keyword)) {
			matches.push({ course: n, term: "TERM2" });
		}
	}

	return respond(200, { matches: matches });
}

export function filterRecommendationsHandler(request: HttpRequest, service: AppService): HttpResponse {
	const body = request.body;

	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Invalid request body");
	}

	if (!("term" in body) || (body.term !== "TERM1" && body.term !== "TERM2")) {
		return fail(400, "Invalid term");
	}

	if (!("preferredWorkload" in body) || typeof body.preferredWorkload !== "number") {
		return fail(400, "Invalid preferredWorkload");
	}

	if (!("avoidGroupWork" in body) || typeof body.avoidGroupWork !== "boolean") {
		return fail(400, "Invalid avoidGroupWork");
	}

	if (!("avoidFinalExam" in body) || typeof body.avoidFinalExam !== "boolean") {
		return fail(400, "Invalid avoidFinalExam");
	}

	if (!("avoidMandatoryAttendance" in body) || typeof body.avoidMandatoryAttendance !== "boolean") {
		return fail(400, "Invalid avoidMandatoryAttendance");
	}

	if (!("minScore" in body) || typeof body.minScore !== "number") {
		return fail(400, "Invalid minScore");
	}

	if (!Number.isFinite(body.minScore) || body.minScore > 20 || body.minScore < 0) {
		return fail(400, "Invalid minScore value");
	}

	const ac = service.coursePlan.getCoursesForTerm(body.term);

	let preference: Preferences;
	try {
		preference = new Preferences(
			body.preferredWorkload,
			body.avoidGroupWork,
			body.avoidFinalExam,
			body.avoidMandatoryAttendance,
		);
	} catch {
		return fail(400, "Invalid preferences");
	}

	const rc = rankCourses(ac, preference);

	const res = [];

	for (const n of rc) {
		if (n.score >= body.minScore) {
			res.push(n);
		}
	}

	return respond(200, { matches: res });
}
